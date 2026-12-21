import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export interface GazePoint {
  x: number;
  y: number;
  confidence: number;
  blink: boolean;
}

export interface GazeProvider {
  start(onPoint: (point: GazePoint) => void, preview?: HTMLVideoElement): Promise<void>;
  stop(): void;
}

export interface EyeFeatures {
  x: number;
  y: number;
  blink?: boolean;
}

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

/** Webcam + Face Landmarker. The output is an estimate, not clinical eye tracking. */
export class MediaPipeGazeProvider implements GazeProvider {
  private stream?: MediaStream;
  private video?: HTMLVideoElement;
  private landmarker?: FaceLandmarker;
  private frameId?: number;
  private lastVideoTime = -1;

  async start(onPoint: (point: GazePoint) => void, preview?: HTMLVideoElement): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Este navegador não disponibiliza acesso à câmera.');
    }

    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
    });

    const video = preview ?? document.createElement('video');
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    video.srcObject = this.stream;
    await video.play();
    this.video = video;

    const vision = await FilesetResolver.forVisionTasks(WASM_URL);
    this.landmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFaceBlendshapes: false,
      outputFacialTransformationMatrixes: false,
    }).catch(async () => FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
      runningMode: 'VIDEO',
      numFaces: 1,
    }));

    const detect = () => {
      if (!this.video || !this.landmarker) return;
      if (this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && this.video.currentTime !== this.lastVideoTime) {
        this.lastVideoTime = this.video.currentTime;
        const result = this.landmarker.detectForVideo(this.video, performance.now());
        const landmarks = result.faceLandmarks[0];
        if (landmarks) {
          const features = extractEyeFeatures(landmarks);
          if (features) onPoint({ x: features.x, y: features.y, confidence: 1, blink: features.blink });
        }
      }
      this.frameId = requestAnimationFrame(detect);
    };
    detect();
  }

  stop(): void {
    if (this.frameId !== undefined) cancelAnimationFrame(this.frameId);
    this.landmarker?.close();
    this.landmarker = undefined;
    this.video?.pause();
    this.video = undefined;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = undefined;
  }
}

/** Normalize iris position between the eye corners, reducing head-size variation. */
export function extractEyeFeatures(points: Array<{ x: number; y: number }>): EyeFeatures | null {
  const get = (index: number) => points[index];
  const leftOuter = get(33), leftInner = get(133), leftIris = get(468);
  const rightOuter = get(362), rightInner = get(263), rightIris = get(473);
  if (!leftOuter || !leftInner || !leftIris || !rightOuter || !rightInner || !rightIris
    || !get(159) || !get(145) || !get(386) || !get(374)) return null;

  const leftWidth = Math.abs(leftInner.x - leftOuter.x);
  const rightWidth = Math.abs(rightInner.x - rightOuter.x);
  if (leftWidth < 0.001 || rightWidth < 0.001) return null;

  const leftX = (leftIris.x - Math.min(leftOuter.x, leftInner.x)) / leftWidth;
  const rightX = (rightIris.x - Math.min(rightOuter.x, rightInner.x)) / rightWidth;
  const leftY = (leftIris.y - (leftOuter.y + leftInner.y) / 2) / leftWidth;
  const rightY = (rightIris.y - (rightOuter.y + rightInner.y) / 2) / rightWidth;

  // Distância entre as pálpebras, normalizada pela largura do olho.
  // O limiar é intencionalmente conservador e pode precisar de ajuste por pessoa/câmera.
  const leftOpen = Math.abs(get(159).y - get(145).y) / leftWidth;
  const rightOpen = Math.abs(get(386).y - get(374).y) / rightWidth;
  const blink = (leftOpen + rightOpen) / 2 < 0.115;

  return { x: (leftX + rightX) / 2, y: (leftY + rightY) / 2, blink };
}

export function fitCalibration(samples: Array<{ eye: EyeFeatures; target: { x: number; y: number } }>) {
  if (samples.length < 3) throw new Error('São necessários pelo menos três pontos de calibração.');
  const solve = (values: number[]) => {
    const matrix = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    samples.forEach((sample, index) => {
      const row = [sample.eye.x, sample.eye.y, 1];
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) matrix[i][j] += row[i] * row[j];
        matrix[i][3] += row[i] * values[index];
      }
    });
    for (let i = 0; i < 3; i++) {
      let pivot = i;
      for (let j = i + 1; j < 3; j++) if (Math.abs(matrix[j][i]) > Math.abs(matrix[pivot][i])) pivot = j;
      [matrix[i], matrix[pivot]] = [matrix[pivot], matrix[i]];
      const divisor = matrix[i][i];
      if (Math.abs(divisor) < 1e-8) throw new Error('Calibração instável. Tente novamente olhando para cada ponto.');
      for (let k = i; k < 4; k++) matrix[i][k] /= divisor;
      for (let j = 0; j < 3; j++) if (j !== i) {
        const factor = matrix[j][i];
        for (let k = i; k < 4; k++) matrix[j][k] -= factor * matrix[i][k];
      }
    }
    return matrix.map((row) => row[3]);
  };
  return { x: solve(samples.map((sample) => sample.target.x)), y: solve(samples.map((sample) => sample.target.y)) };
}

export function projectGaze(eye: EyeFeatures, calibration: { x: number[]; y: number[] }) {
  const vector = [eye.x, eye.y, 1];
  const calculate = (coefficients: number[]) => Math.max(0, Math.min(1, vector.reduce((sum, value, index) => sum + value * coefficients[index], 0)));
  return { x: calculate(calibration.x), y: calculate(calibration.y) };
}


export interface GazeCalibration {
  x: number[];
  y: number[];
}

const CALIBRATION_STORAGE_KEY = 'voz-dos-olhos:gaze-calibration:v3';

export function saveGazeCalibration(calibration: GazeCalibration): void {
  localStorage.setItem(CALIBRATION_STORAGE_KEY, JSON.stringify(calibration));
}

export function loadGazeCalibration(): GazeCalibration | null {
  try {
    const raw = localStorage.getItem(CALIBRATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GazeCalibration;
    if (!Array.isArray(parsed.x) || !Array.isArray(parsed.y) || parsed.x.length !== 3 || parsed.y.length !== 3) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearGazeCalibration(): void {
  localStorage.removeItem(CALIBRATION_STORAGE_KEY);
}


/**
 * Suavizador adaptativo para reduzir tremores sem deixar o cursor excessivamente lento.
 * Combina mediana curta (remove picos) e EMA adaptativa (responde mais rápido a movimentos amplos).
 */
export class GazeSmoother {
  private history: Array<{ x: number; y: number }> = [];
  private filtered: { x: number; y: number } | null = null;

  reset(): void {
    this.history = [];
    this.filtered = null;
  }

  filter(point: { x: number; y: number }): { x: number; y: number } {
    this.history.push(point);
    if (this.history.length > 5) this.history.shift();

    const median = (values: number[]) => {
      const sorted = [...values].sort((a, b) => a - b);
      return sorted[Math.floor(sorted.length / 2)];
    };
    const stable = {
      x: median(this.history.map((item) => item.x)),
      y: median(this.history.map((item) => item.y)),
    };

    if (!this.filtered) {
      this.filtered = stable;
      return stable;
    }

    const distance = Math.hypot(stable.x - this.filtered.x, stable.y - this.filtered.y);
    // Resposta lenta para tremores pequenos e mais rápida para mudanças intencionais.
    const alpha = distance > 0.12 ? 0.62 : distance > 0.055 ? 0.38 : 0.20;
    this.filtered = {
      x: this.filtered.x + alpha * (stable.x - this.filtered.x),
      y: this.filtered.y + alpha * (stable.y - this.filtered.y),
    };
    return this.filtered;
  }
}
