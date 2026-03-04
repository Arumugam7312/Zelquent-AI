import { Persona } from '../types';
import { Settings, Menu } from 'lucide-react';

interface HeaderProps {
  persona: Persona;
  activeProvider: 'OpenRouter' | 'Gemini';
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
}

export default function Header({ persona, activeProvider, onToggleSidebar, onOpenSettings }: HeaderProps) {
  return (
    <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-3 sm:px-4 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-10">
      <div className="flex items-center gap-2 sm:gap-3 overflow-hidden">
        <button 
          onClick={onToggleSidebar}
          className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg lg:hidden flex-shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 overflow-hidden">
          <img src="https://img.icons8.com/fluency/96/z.png" alt={persona.name} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-zinc-100 flex-shrink-0" />
          <div className="overflow-hidden">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="text-sm font-semibold truncate">{persona.name}</h1>
              <span className={`text-[7px] sm:text-[8px] px-1 sm:px-1.5 py-0.5 rounded-full font-bold uppercase tracking-tighter flex-shrink-0 ${
                activeProvider === 'Gemini' 
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                  : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
              }`}>
                {activeProvider}
              </span>
            </div>
            <p className="text-[9px] sm:text-[10px] text-zinc-500 uppercase tracking-wider truncate">{persona.tone} mode</p>
          </div>
        </div>
      </div>
      
      <button 
        onClick={onOpenSettings}
        className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
      >
        <Settings className="w-5 h-5 text-zinc-500" />
      </button>
    </header>
  );
}
