import { Delete, Check, Space } from 'lucide-react';

interface Props {
  onCharacter: (character: string) => void;
  onBackspace: () => void;
  onSpace: () => void;
  onFinish: () => void;
  focusedTargetId?: string | null;
  gazeProgress?: number;
}

const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export function Keyboard({ onCharacter, onBackspace, onSpace, onFinish, focusedTargetId, gazeProgress = 0 }: Props) {
  return (
    <div className="keyboard-area">
      <div className="keyboard">
        {rows.map((row) => (
          <div className="keyboard-row" key={row}>
            {[...row].map((letter) => {
              const targetId = `letter-${letter}`;
              return (
                <button key={letter} data-gaze-selectable="true" data-gaze-id={targetId} className={`key ${focusedTargetId === targetId ? 'is-gaze-focused' : ''}`} onClick={() => onCharacter(letter.toLocaleLowerCase('pt-BR'))}>
                  {letter}
                  {focusedTargetId === targetId && <span className="gaze-progress" style={{ width: `${gazeProgress}%` }} />}
                </button>
              );
            })}
          </div>
        ))}
        <div className="keyboard-row keyboard-row--actions">
          <button data-gaze-selectable="true" data-gaze-id="backspace" className={`key key--utility ${focusedTargetId === 'backspace' ? 'is-gaze-focused' : ''}`} onClick={onBackspace} aria-label="Apagar"><Delete />{focusedTargetId === 'backspace' && <span className="gaze-progress" style={{ width: `${gazeProgress}%` }} />}</button>
          <button data-gaze-selectable="true" data-gaze-id="space" className={`key key--space ${focusedTargetId === 'space' ? 'is-gaze-focused' : ''}`} onClick={onSpace}><Space /> Espaço{focusedTargetId === 'space' && <span className="gaze-progress" style={{ width: `${gazeProgress}%` }} />}</button>
          <button data-gaze-selectable="true" data-gaze-id="finish" className={`key key--finish ${focusedTargetId === 'finish' ? 'is-gaze-focused' : ''}`} onClick={onFinish}><Check /> Finalizar{focusedTargetId === 'finish' && <span className="gaze-progress" style={{ width: `${gazeProgress}%` }} />}</button>
        </div>
      </div>
    </div>
  );
}