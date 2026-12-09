import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

interface GameLoadingStateProps {
  title?: string;
  subtitle?: string;
}

export const GameLoadingState: React.FC<GameLoadingStateProps> = ({
  title = 'Generando ronda inédita con IA...',
  subtitle = 'Verificando preguntas no repetidas para tu perfil académico IB',
}) => {
  return (
    <div className="p-10 md:p-14 flex flex-col items-center justify-center text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-[#EEF6EA] border border-[#DCE8D8] flex items-center justify-center text-[#063D35] relative">
        <Loader2 className="w-7 h-7 animate-spin" />
        <Sparkles className="w-3.5 h-3.5 text-[#063D35] absolute -top-1 -right-1" />
      </div>
      <div className="space-y-1 max-w-sm">
        <h3 className="text-base font-extrabold text-[#063D35]">{title}</h3>
        <p className="text-xs text-[#75817A] leading-relaxed">{subtitle}</p>
      </div>
    </div>
  );
};
