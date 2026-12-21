import { Delete, Check, Space } from 'lucide-react';

interface Props {
  onCharacter: (character: string) => void;
  onBackspace: () => void;
  onSpace: () => void;
  onFinish: () => void;
}

const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export function Keyboard({ onCharacter, onBackspace, onSpace, onFinish }: Props) {
  return (
    <div className="keyboard-area">
      <div className="keyboard">
        {rows.map((row) => (
          <div className="keyboard-row" key={row}>
            {[...row].map((letter) => (
              <button key={letter} className="key" onClick={() => onCharacter(letter.toLocaleLowerCase('pt-BR'))}>{letter}</button>
            ))}
          </div>
        ))}
        <div className="keyboard-row keyboard-row--actions">
          <button className="key key--utility" onClick={onBackspace} aria-label="Apagar"><Delete /></button>
          <button className="key key--space" onClick={onSpace}><Space /> Espaço</button>
          <button className="key key--finish" onClick={onFinish}><Check /> Finalizar</button>
        </div>
      </div>
    </div>
  );
}