import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, CameraOff, Crosshair } from 'lucide-react';
import { Header } from '../../components/Header';
import { AppButton } from '../../components/AppButton';
import { Keyboard } from './Keyboard';
import { speak } from '../../services/speech/speechService';
import { GazeSmoother, loadGazeCalibration, MediaPipeGazeProvider, projectGaze } from '../../services/gaze/gazeService';
import type { AppSettings } from '../../types';
import { getWordSuggestions, normalizeText } from '../../utils/text';

interface Props {
  settings: AppSettings;
  onBack: () => void;
}

const dictionary = ['quero', 'água', 'comida', 'dormir', 'conversar', 'ajuda', 'dor', 'banheiro', 'obrigada', 'sim', 'não'];

export function WriteScreen({ settings, onBack }: Props) {
  const [text, setText] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [gazeStatus, setGazeStatus] = useState('Detecção ocular desligada.');
  const [gazeError, setGazeError] = useState('');
  const [focusedTargetId, setFocusedTargetId] = useState<string | null>(null);
  const [gazeProgress, setGazeProgress] = useState(0);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const keyboardRef = useRef<HTMLDivElement>(null);
  const providerRef = useRef(new MediaPipeGazeProvider());
  const smootherRef = useRef(new GazeSmoother());
  const activeTargetElementRef = useRef<HTMLElement | null>(null);
  const activeTargetRef = useRef<string | null>(null);
  const targetStartedAtRef = useRef(0);
  const activatedTargetRef = useRef<string | null>(null);
  const latestTextRef = useRef(text);
  const suggestions = useMemo(() => getWordSuggestions(text, dictionary), [text]);

  useEffect(() => { latestTextRef.current = text; }, [text]);
  useEffect(() => () => providerRef.current.stop(), []);

  const finish = () => {
    const message = normalizeText(latestTextRef.current);
    if (!message) return;
    speak(message, { rate: settings.speechRate, volume: settings.speechVolume });
    setText('');
  };

  const applySuggestion = (word: string) => {
    setText((current) => {
      const parts = current.split(/\\s+/);
      parts[parts.length - 1] = word;
      return `${parts.join(' ')} `;
    });
  };

  const stopGaze = () => {
    providerRef.current.stop();
    setCameraOn(false);
    setGazeStatus('Detecção ocular desligada.');
    setFocusedTargetId(null);
    setGazeProgress(0);
    setCursor(null);
    activeTargetRef.current = null;
    activeTargetElementRef.current = null;
    activatedTargetRef.current = null;
    smootherRef.current.reset();
  };

  const startGaze = async () => {
    setGazeError('');
    const calibration = loadGazeCalibration();
    if (!calibration) {
      setGazeError('Ainda não existe uma calibração salva. Volte à tela inicial, abra “Testar detecção ocular” e faça a calibração.');
      return;
    }
    if (!videoRef.current) return;

    try {
      setGazeStatus('Iniciando câmera e detecção...');
      smootherRef.current.reset();
      await providerRef.current.start((point) => {
        const filtered = smootherRef.current.filter({ x: point.x, y: point.y });
        const projected = projectGaze(filtered, calibration);
        const keyboardBounds = keyboardRef.current?.getBoundingClientRect();
        if (!keyboardBounds) return;

        // A calibração é feita em uma área retangular. O resultado é projetado
        // sobre a região do teclado, mantendo o mapeamento consistente.
        const screenX = keyboardBounds.left + projected.x * keyboardBounds.width;
        const screenY = keyboardBounds.top + projected.y * keyboardBounds.height;
        setCursor({ x: screenX, y: screenY });
        const element = document.elementFromPoint(screenX, screenY);
        let target = element?.closest<HTMLElement>('[data-gaze-selectable="true"]') ?? null;

        // Histerese espacial: não troca de tecla por oscilações mínimas na borda.
        const previous = activeTargetElementRef.current;
        if (previous && previous.isConnected && target !== previous) {
          const rect = previous.getBoundingClientRect();
          const margin = 14;
          const remainsNearPrevious = screenX >= rect.left - margin && screenX <= rect.right + margin
            && screenY >= rect.top - margin && screenY <= rect.bottom + margin;
          if (remainsNearPrevious) target = previous;
        }
        const targetId = target?.dataset.gazeId ?? null;

        if (!target || !targetId) {
          activeTargetRef.current = null;
          activeTargetElementRef.current = null;
          activatedTargetRef.current = null;
          targetStartedAtRef.current = 0;
          setFocusedTargetId(null);
          setGazeProgress(0);
          return;
        }

        if (activeTargetRef.current !== targetId) {
          activeTargetRef.current = targetId;
          activeTargetElementRef.current = target;
          activatedTargetRef.current = null;
          targetStartedAtRef.current = performance.now();
        }

        const elapsed = performance.now() - targetStartedAtRef.current;
        const progress = Math.min(100, (elapsed / settings.dwellTimeMs) * 100);
        setFocusedTargetId(targetId);
        setGazeProgress(progress);

        if (progress >= 100 && activatedTargetRef.current !== targetId) {
          activatedTargetRef.current = targetId;
          target.click();
          setGazeStatus('Tecla selecionada. Mantenha o olhar em outra tecla para continuar.');
        }
      }, videoRef.current);
      setCameraOn(true);
      setGazeStatus('Câmera ativa com estabilização. Olhe para uma tecla e mantenha o foco até a barra completar.');
    } catch (cause) {
      providerRef.current.stop();
      setCameraOn(false);
      setGazeError(cause instanceof Error ? cause.message : 'Não foi possível iniciar a detecção ocular.');
      setGazeStatus('Detecção indisponível.');
    }
  };

  return (
    <main className={`app-screen font-${settings.fontScale} write-screen`}>
      <Header title="Escrever" onBack={() => { stopGaze(); onBack(); }} />

      <section className="gaze-toolbar" aria-label="Controle da detecção ocular">
        <div className="gaze-toolbar-copy">
          <strong>{cameraOn ? 'Detecção ocular ativa' : 'Controle por olhar'}</strong>
          <span>{gazeStatus}</span>
        </div>
        {!cameraOn ? (
          <AppButton onClick={startGaze}><Camera size={19} /> Ativar olhar</AppButton>
        ) : (
          <AppButton variant="neutral" onClick={stopGaze}><CameraOff size={19} /> Desativar</AppButton>
        )}
      </section>
      {gazeError && <p className="gaze-error" role="alert">{gazeError}</p>}
      <video ref={videoRef} className={`gaze-video-preview ${cameraOn ? 'is-visible' : ''}`} autoPlay muted playsInline aria-label="Pré-visualização da câmera" />

      <section className="composer" aria-live="polite">
        <p className="field-label">Sua mensagem</p>
        <div className="message-preview">{text || 'Sua mensagem aparecerá aqui...'}</div>
      </section>
      <div className="suggestions" aria-label="Sugestões de palavras">
        {suggestions.map((word) => <button key={word} onClick={() => applySuggestion(word)}>{word}</button>)}
      </div>
      <div ref={keyboardRef} className="keyboard-gaze-region">
        <Keyboard
          onCharacter={(character) => setText((current) => current + character)}
          onBackspace={() => setText((current) => current.slice(0, -1))}
          onSpace={() => setText((current) => current + ' ')}
          onFinish={finish}
          focusedTargetId={cameraOn ? focusedTargetId : null}
          gazeProgress={gazeProgress}
        />
      </div>
      <div className="screen-footer">
        <AppButton variant="neutral" onClick={() => setText('')}>Limpar texto</AppButton>
      </div>
      {cameraOn && cursor && <span className="write-gaze-cursor" style={{ left: cursor.x, top: cursor.y }} aria-hidden="true"><Crosshair size={28} /></span>}
      {cameraOn && <p className="dwell-hint">O cursor usa filtragem para reduzir tremores e uma margem de tolerância nas bordas. Mantenha o olhar sobre uma tecla até a barra azul completar. Para selecionar outra, mova o olhar para fora da tecla atual e depois para a próxima.</p>}
    </main>
  );
}
