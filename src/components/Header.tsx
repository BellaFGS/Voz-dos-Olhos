import { ArrowLeft, Settings } from 'lucide-react';

interface HeaderProps {
  title: string;
  onBack: () => void;
  onSettings?: () => void;
}

export function Header({ title, onBack, onSettings }: HeaderProps) {
  return (
    <header className="page-header">
      <button className="icon-button" onClick={onBack} aria-label="Voltar"><ArrowLeft /></button>
      <h1>{title}</h1>
      {onSettings ? <button className="icon-button" onClick={onSettings} aria-label="Configurações"><Settings /></button> : <span className="header-spacer" />}
    </header>
  );
}