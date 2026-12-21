import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, CheckCircle2, Crosshair, RotateCcw } from 'lucide-react';
import { Header } from '../../components/Header';
import { AppButton } from '../../components/AppButton';
import { MediaPipeGazeProvider, type EyeFeatures, fitCalibration, projectGaze, saveGazeCalibration } from '../../services/gaze/gazeService';

type Sample = { eye: EyeFeatures; target: { x: number; y: number } };
// Os alvos são relativos à área física ocupada pelo teclado, não à tela inteira.
const TARGETS = [
  { x: 0.08, y: 0.10 }, { x: 0.50, y: 0.10 }, { x: 0.92, y: 0.10 },
  { x: 0.08, y: 0.50 }, { x: 0.50, y: 0.50 }, { x: 0.92, y: 0.50 },
  { x: 0.08, y: 0.90 }, { x: 0.50, y: 0.90 }, { x: 0.92, y: 0.90 },
];

interface Props { onBack: () => void }

export function EyeTrackingScreen({ onBack }: Props) {
  const provider = useRef(new MediaPipeGazeProvider());
  const latest = useRef<EyeFeatures | null>(null);
  const featureHistory = useRef<EyeFeatures[]>([]);
  const [cameraOn, setCameraOn] = useState(false);
  const [status, setStatus] = useState('A câmera ainda não foi iniciada.');
  const [error, setError] = useState('');
  const [calibrating, setCalibrating] = useState(false);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [targetIndex, setTargetIndex] = useState(0);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [calibration, setCalibration] = useState<{ x: number[]; y: number[] } | null>(null);
  const calibrationRef = useRef<{ x: number[]; y: number[] } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => () => provider.current.stop(), []);

  const startCamera = async () => {
    setError('');
    setStatus('Solicitando acesso à câmera...');
    try {
      if (!videoRef.current) throw new Error('Não foi possível preparar a pré-visualização da câmera.');
      await provider.current.start((point) => {
        latest.current = { x: point.x, y: point.y };
        featureHistory.current.push(latest.current);
        if (featureHistory.current.length > 45) featureHistory.current.shift();
        if (calibrationRef.current) {
          const projected = projectGaze(latest.current, calibrationRef.current);
          setPosition({ x: projected.x * 100, y: projected.y * 100 });
        }
      }, videoRef.current);
      // The provider owns the stream. A second stream is not opened for preview.
      setCameraOn(true);
      setStatus('Rosto detectado quando os olhos aparecerem no enquadramento.');
      setError('');
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível iniciar a câmera.';
      setError(message);
      setStatus('Não foi possível iniciar a detecção.');
      provider.current.stop();
    }
  };

  const stopCamera = () => {
    provider.current.stop();
    setCameraOn(false);
    setCalibrating(false);
    setCalibration(null);
    calibrationRef.current = null;
    setStatus('Câmera desligada.');
  };

  const beginCalibration = () => {
    setSamples([]);
    featureHistory.current = [];
    setTargetIndex(0);
    setCalibration(null);
    calibrationRef.current = null;
    setCalibrating(true);
    setStatus('Olhe para o alvo destacado, aguarde a leitura estabilizar e capture o ponto.');
  };

  const recordTarget = () => {
    const recent = featureHistory.current.slice(-24);
    if (recent.length < 8) {
      setError('Ainda não há amostras suficientes. Mantenha o rosto visível e aguarde a detecção estabilizar.');
      return;
    }
    const median = (values: number[]) => {
      const sorted = [...values].sort((a, b) => a - b);
      return sorted[Math.floor(sorted.length / 2)];
    };
    // A mediana das últimas leituras reduz o efeito de piscadas e picos isolados.
    const stableEye = {
      x: median(recent.map((item) => item.x)),
      y: median(recent.map((item) => item.y)),
    };
    const next = [...samples, { eye: stableEye, target: TARGETS[targetIndex] }];
    setSamples(next);
    if (targetIndex < TARGETS.length - 1) {
      setTargetIndex(targetIndex + 1);
      featureHistory.current = [];
      setStatus(`Ponto ${next.length} registrado. Olhe para o próximo alvo e aguarde a leitura estabilizar.`);
      return;
    }
    try {
      const fitted = fitCalibration(next);
      calibrationRef.current = fitted;
      saveGazeCalibration(fitted);
      setCalibration(fitted);
      setCalibrating(false);
      setStatus('Calibração concluída e salva. Ela será usada também no teclado de escrita.');
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível concluir a calibração.');
      setSamples([]);
      setTargetIndex(0);
    }
  };

  return (
    <main className="app-screen eye-screen">
      <Header title="Teste de olhar" onBack={onBack} />
      <p className="helper-text">Protótipo experimental. A imagem é processada localmente no navegador e não é gravada.</p>
      <section className="eye-panel">
        <div className="eye-camera-status">
          <span className={`status-dot ${cameraOn ? 'is-on' : ''}`} />
          <strong>{cameraOn ? 'Câmera ativa' : 'Câmera desligada'}</strong>
        </div>
        <p>{status}</p>
        <div className="eye-actions">
          {!cameraOn ? <AppButton onClick={startCamera}><Camera size={20} /> Iniciar câmera</AppButton> : <AppButton variant="neutral" onClick={stopCamera}><CameraOff size={20} /> Desligar câmera</AppButton>}
          {cameraOn && <AppButton variant="secondary" onClick={beginCalibration}><Crosshair size={20} /> Calibrar olhar</AppButton>}
        </div>
        {error && <p className="eye-error" role="alert">{error}</p>}
      </section>
      <div className={`eye-video-wrap ${cameraOn ? 'is-visible' : 'is-hidden'}`}><video ref={videoRef} className="eye-video" autoPlay muted playsInline aria-label="Pré-visualização da câmera" /></div>
      {cameraOn && (
        <section className="eye-calibration">
          <h2>{calibrating ? `Calibração da área de digitação: ${targetIndex + 1} de ${TARGETS.length}` : calibration ? 'Teste de posição estimada na área do teclado' : 'Preparar calibração'}</h2>
          <p>{calibrating ? 'Os alvos aparecem na região onde o teclado será exibido. Olhe para o centro do círculo, sem mover a cabeça, aguarde a leitura estabilizar e capture o ponto.' : 'Mantenha o rosto centralizado, com iluminação uniforme e a câmera na altura dos olhos. A calibração será aplicada à região do teclado, não à tela inteira.'}</p>
          <div className={`calibration-board calibration-board--keyboard ${calibrating || calibration ? 'is-active' : ''}`}>
            {calibrating && <span className="calibration-target" style={{ left: `${TARGETS[targetIndex].x * 100}%`, top: `${TARGETS[targetIndex].y * 100}%` }} />}
            {calibration && <span className="gaze-cursor" style={{ left: `${position.x}%`, top: `${position.y}%` }} />}
            {!calibrating && !calibration && <span className="board-hint">A região de calibração será posicionada sobre a área equivalente ao teclado.</span>}
          </div>
          {calibrating && <AppButton onClick={recordTarget} disabled={!cameraOn}>Capturar ponto ({samples.length}/{TARGETS.length})</AppButton>}
          {calibration && <div className="calibration-complete"><CheckCircle2 /> Calibração concluída <button onClick={beginCalibration}><RotateCcw size={16} /> Refazer</button></div>}
        </section>
      )}
      <section className="eye-notes">
        <h2>Como testar</h2>
        <ol>
          <li>Posicione o notebook em uma superfície estável, com a câmera na altura dos olhos.</li>
          <li>Fique de frente para a câmera, com o rosto bem iluminado e sem luz forte atrás.</li>
          <li>Inicie a câmera e permita o acesso quando o navegador perguntar.</li>
          <li>Faça a calibração olhando para cada círculo e pressionando o botão de registro.</li>
        </ol>
        <p><strong>Importante:</strong> os nove alvos são coletados dentro de uma região com largura e altura alinhadas à área do teclado na tela de escrita. O sistema converte o olhar para coordenadas relativas a essa região. A estimativa continua experimental e não equivale a um rastreador ocular dedicado.</p>
      </section>

    </main>
  );
}
