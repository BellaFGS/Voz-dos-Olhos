import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, CameraOff } from 'lucide-react';
import { Header } from '../../components/Header';
import { AppButton } from '../../components/AppButton';
import { Keyboard } from './Keyboard';
import { speak } from '../../services/speech/speechService';
import { MediaPipeGazeProvider } from '../../services/gaze/gazeService';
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
  const [controlDirection, setControlDirection] = useState('Centralizando o olhar...');
  const [blinkHint, setBlinkHint] = useState('Dois piscamentos selecionam a tecla destacada.');

  const videoRef = useRef<HTMLVideoElement>(null);
  const keyboardRef = useRef<HTMLDivElement>(null);
  const providerRef = useRef(new MediaPipeGazeProvider());
  const neutralSamplesRef = useRef<Array<{ x: number; y: number }>>([]);
  const neutralRef = useRef<{ x: number; y: number } | null>(null);
  const neutralStartedAtRef = useRef(0);
  const directionLatchedRef = useRef(false);
  const blinkWasClosedRef = useRef(false);
  const firstBlinkAtRef = useRef(0);
  const lastBlinkAtRef = useRef(0);
  const blinkCooldownRef = useRef(0);
  const focusedElementRef = useRef<HTMLElement | null>(null);
  const lastMoveAtRef = useRef(0);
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
    setControlDirection('Controle desligado.');
    setBlinkHint('Dois piscamentos selecionam a tecla destacada.');
    neutralRef.current = null;
    neutralSamplesRef.current = [];
    directionLatchedRef.current = false;
    blinkWasClosedRef.current = false;
    firstBlinkAtRef.current = 0;
    focusedElementRef.current = null;
  };

  const moveFocus = (direction: 'left' | 'right' | 'up' | 'down') => {
    const targets = Array.from(
      keyboardRef.current?.querySelectorAll<HTMLElement>('[data-gaze-selectable="true"]') ?? [],
    );
    if (!targets.length) return;

    const current = focusedElementRef.current;
    if (!current || !current.isConnected) {
      focusedElementRef.current = targets[0];
      setFocusedTargetId(targets[0].dataset.gazeId ?? null);
      return;
    }

    const currentRect = current.getBoundingClientRect();
    const cx = currentRect.left + currentRect.width / 2;
    const cy = currentRect.top + currentRect.height / 2;
    const candidates = targets
      .filter((item) => item !== current)
      .map((item) => {
        const rect = item.getBoundingClientRect();
        const dx = rect.left + rect.width / 2 - cx;
        const dy = rect.top + rect.height / 2 - cy;
        const primary = direction === 'left' ? -dx : direction === 'right' ? dx
          : direction === 'up' ? -dy : dy;
        const secondary = direction === 'left' || direction === 'right' ? Math.abs(dy) : Math.abs(dx);
        return { item, primary, secondary };
      })
      .filter((item) => item.primary > 5)
      .sort((a, b) => (a.secondary * 2 + a.primary * 0.15) - (b.secondary * 2 + b.primary * 0.15));

    if (candidates[0]) {
      focusedElementRef.current = candidates[0].item;
      setFocusedTargetId(candidates[0].item.dataset.gazeId ?? null);
    }
  };

  const startGaze = async () => {
    setGazeError('');
    if (!videoRef.current) return;

    try {
      setGazeStatus('Iniciando câmera e identificando sua posição neutra...');
      neutralRef.current = null;
      neutralSamplesRef.current = [];
      neutralStartedAtRef.current = performance.now();
      directionLatchedRef.current = false;
      blinkWasClosedRef.current = false;
      firstBlinkAtRef.current = 0;
      focusedElementRef.current = keyboardRef.current?.querySelector<HTMLElement>('[data-gaze-selectable="true"]') ?? null;
      setFocusedTargetId(focusedElementRef.current?.dataset.gazeId ?? null);
      setControlDirection('Centralizando o olhar...');
      await providerRef.current.start((point) => {
        const now = performance.now();

        // A posição neutra é estimada automaticamente nos primeiros 1,8 s,
        // enquanto a pessoa olha para o centro sem tentar navegar.
        if (!neutralRef.current) {
          neutralSamplesRef.current.push({ x: point.x, y: point.y });
          if (now - neutralStartedAtRef.current >= 1800 && neutralSamplesRef.current.length >= 12) {
            const median = (values: number[]) => {
              const sorted = [...values].sort((a, b) => a - b);
              return sorted[Math.floor(sorted.length / 2)];
            };
            neutralRef.current = {
              x: median(neutralSamplesRef.current.map((sample) => sample.x)),
              y: median(neutralSamplesRef.current.map((sample) => sample.y)),
            };
            setGazeStatus('Controle pronto. Desvie o olhar em uma direção e volte ao centro para outro movimento.');
            setControlDirection('Centro');
          }
          return;
        }

        const dx = point.x - neutralRef.current.x;
        const dy = point.y - neutralRef.current.y;
        const threshold = 0.075;
        let direction: 'left' | 'right' | 'up' | 'down' | null = null;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > threshold) {
          // A imagem da webcam é espelhada na prévia, por isso a direção horizontal é invertida.
          direction = dx > 0 ? 'left' : 'right';
        } else if (Math.abs(dy) > threshold) {
          direction = dy > 0 ? 'down' : 'up';
        }

        if (!direction) {
          directionLatchedRef.current = false;
          setControlDirection('Centro');
        } else {
          setControlDirection(direction === 'left' ? 'Esquerda' : direction === 'right' ? 'Direita' : direction === 'up' ? 'Cima' : 'Baixo');
          if (!directionLatchedRef.current && now - lastMoveAtRef.current > 260) {
            directionLatchedRef.current = true;
            lastMoveAtRef.current = now;
            moveFocus(direction);
          }
        }

        // Conta apenas a transição de olho aberto para fechado. Um piscar isolado
        // nunca seleciona; dois eventos dentro de 850 ms confirmam a tecla.
        if (point.blink && !blinkWasClosedRef.current) {
          blinkWasClosedRef.current = true;
          if (now - blinkCooldownRef.current > 250) {
            if (firstBlinkAtRef.current && now - firstBlinkAtRef.current <= 850) {
              const selected = focusedElementRef.current;
              if (selected?.isConnected) {
                selected.click();
                setBlinkHint('Tecla selecionada.');
                blinkCooldownRef.current = now + 900;
              }
              firstBlinkAtRef.current = 0;
            } else {
              firstBlinkAtRef.current = now;
              setBlinkHint('Primeiro piscar detectado. Pisque novamente para selecionar.');
            }
          }
        } else if (!point.blink && blinkWasClosedRef.current) {
          blinkWasClosedRef.current = false;
        }

        if (firstBlinkAtRef.current && now - firstBlinkAtRef.current > 850) {
          firstBlinkAtRef.current = 0;
          setBlinkHint('Tempo do duplo piscar expirou. Tente novamente.');
        }
      }, videoRef.current);
      setCameraOn(true);
      setGazeStatus('Câmera ativa. Olhe para o centro por alguns instantes para iniciar o controle.');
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
      {cameraOn && <div className="gaze-control-status" aria-live="polite">
        <strong>Direção reconhecida: {controlDirection}</strong>
        <span>{blinkHint}</span>
        <small>Desvie o olhar para mover uma tecla. Volte ao centro antes de comandar novamente. Dois piscamentos selecionam.</small>
      </div>}
    </main>
  );
}
