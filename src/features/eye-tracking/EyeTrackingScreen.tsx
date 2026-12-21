import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, CheckCircle2, Crosshair, RotateCcw } from 'lucide-react';
import { Header } from '../../components/Header';
import { AppButton } from '../../components/AppButton';
import { MediaPipeGazeProvider, type EyeFeatures, fitCalibration, projectGaze, saveGazeCalibration } from '../../services/gaze/gazeService';

type Sample = { eye: EyeFeatures; target: { x: number; y: number } };
const TARGETS = [
  { x: 0.12, y: 0.14 }, { x: 0.88, y: 0.14 }, { x: 0.5, y: 0.5 },
  { x: 0.12, y: 0.86 }, { x: 0.88, y: 0.86 },
];

interface Props { onBack: () => void }

export function EyeTrackingScreen({ onBack }: Props) {
  const provider = useRef(new MediaPipeGazeProvider());
  const latest = useRef<EyeFeatures | null>(null);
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
    setTargetIndex(0);
    setCalibration(null);
    calibrationRef.current = null;
    setCalibrating(true);
    setStatus('Olhe para o ponto destacado e pressione Registrar ponto.');
  };

  const recordTarget = () => {
    if (!latest.current) {
      setError('Ainda não detectei seus olhos. Ajuste a posição e tente novamente.');
      return;
    }
    const next = [...samples, { eye: latest.current, target: TARGETS[targetIndex] }];
    setSamples(next);
    if (targetIndex < TARGETS.length - 1) {
      setTargetIndex(targetIndex + 1);
      setStatus(`Ponto ${next.length} registrado. Olhe para o próximo ponto.`);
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
          <h2>{calibrating ? `Calibração ${targetIndex + 1} de ${TARGETS.length}` : calibration ? 'Teste de posição estimada' : 'Preparar calibração'}</h2>
          <p>{calibrating ? 'Mantenha a cabeça confortável, olhe para o círculo e registre o ponto.' : 'Mantenha o rosto centralizado, com iluminação uniforme e a câmera na altura dos olhos.'}</p>
          <div className="calibration-board">
            {calibrating && <span className="calibration-target" style={{ left: `${TARGETS[targetIndex].x * 100}%`, top: `${TARGETS[targetIndex].y * 100}%` }} />}
            {calibration && <span className="gaze-cursor" style={{ left: `${position.x}%`, top: `${position.y}%` }} />}
            {!calibrating && !calibration && <span className="board-hint">A área de teste aparecerá após a calibração.</span>}
          </div>
          {calibrating && <AppButton onClick={recordTarget} disabled={!cameraOn}>Registrar ponto ({samples.length}/{TARGETS.length})</AppButton>}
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
        <p><strong>Importante:</strong> esta etapa estima a direção do olhar. A calibração salva será utilizada no teclado. A estimativa continua experimental e não substitui um dispositivo dedicado de rastreamento ocular.</p>
      </section>

    </main>
  );
}
