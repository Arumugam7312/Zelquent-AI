import { Persona, AIProvider } from "../types";
import { Settings, Menu } from "lucide-react";

interface HeaderProps {
  persona: Persona;
  activeProvider: AIProvider;
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
}

export default function Header({
  persona,
  activeProvider,
  onToggleSidebar,
  onOpenSettings,
}: HeaderProps) {

  return (
    <header className="h-16 flex items-center justify-between px-3 sm:px-4 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-10">

      {/* LEFT SIDE */}

      <div className="flex items-center gap-2 sm:gap-3 overflow-hidden">

        {/* Sidebar Toggle */}

        <button
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 lg:hidden shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* AI Info */}

        <div className="flex items-center gap-2 overflow-hidden">

          {/* Avatar */}

          <img
            src={persona.avatar}
            alt={persona.name}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-zinc-100 shrink-0 object-cover"
          />

          {/* Name + Mode */}

          <div className="overflow-hidden">

            <div className="flex items-center gap-2">

              <h1 className="text-sm font-semibold truncate">
                {persona.name}
              </h1>

              <span className="text-[8px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-tight bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                {activeProvider}
              </span>

            </div>

            <p className="text-[10px] text-zinc-500 uppercase tracking-wider truncate">
              {persona.tone} mode
            </p>

          </div>

        </div>

      </div>

      {/* RIGHT SIDE */}

      <button
        onClick={onOpenSettings}
        aria-label="Open settings"
        className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
      >
        <Settings className="w-5 h-5 text-zinc-500" />
      </button>

    </header>
  );
}