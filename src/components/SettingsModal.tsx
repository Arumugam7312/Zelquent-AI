import { useEffect, useRef } from "react";
import { Persona } from "../types";
import { X } from "lucide-react";

interface SettingsModalProps {
  persona: Persona;
  onUpdatePersona: (persona: Persona) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({
  persona,
  onUpdatePersona,
  isOpen,
  onClose,
}: SettingsModalProps) {

  const modalRef = useRef<HTMLDivElement | null>(null);

  // =========================
  // CLOSE ON ESC
  // =========================

  useEffect(() => {

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEsc);

    return () => window.removeEventListener("keydown", handleEsc);

  }, [onClose]);

  // =========================
  // CLOSE ON OUTSIDE CLICK
  // =========================

  const handleOutsideClick = (e: React.MouseEvent) => {

    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }

  };

  if (!isOpen) return null;

  return (

    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={handleOutsideClick}
    >

      <div
        ref={modalRef}
        className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
      >

        {/* HEADER */}

        <div className="flex items-center justify-between p-4 border-b border-zinc-100 dark:border-zinc-800">

          <h3 className="text-lg font-bold">
            Persona Settings
          </h3>

          <button
            onClick={onClose}
            aria-label="Close settings"
            className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>

        </div>

        {/* CONTENT */}

        <div className="p-6 space-y-6">

          {/* AI NAME */}

          <div>

            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              AI Name
            </label>

            <input
              type="text"
              value={persona.name}
              onChange={(e) =>
                onUpdatePersona({ ...persona, name: e.target.value })
              }
              className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
            />

          </div>

          {/* TONE SELECT */}

          <div>

            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Tone
            </label>

            <div className="grid grid-cols-3 gap-2">

              {(["professional", "friendly", "creative"] as const).map((tone) => (

                <button
                  key={tone}
                  onClick={() => onUpdatePersona({ ...persona, tone })}
                  className={`p-2 text-xs rounded-lg border transition-all ${
                    persona.tone === tone
                      ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900"
                      : "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  }`}
                >
                  {tone.charAt(0).toUpperCase() + tone.slice(1)}
                </button>

              ))}

            </div>

          </div>

          {/* AVATAR */}

          <div>

            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Avatar Seed
            </label>

            <div className="flex gap-3 items-center">

              <img
                src={persona.avatar}
                alt="Avatar"
                className="w-12 h-12 rounded-full bg-zinc-100 object-cover"
              />

              <input
                type="text"
                placeholder="Change seed..."
                onChange={(e) =>
                  onUpdatePersona({
                    ...persona,
                    avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${
                      e.target.value || "Zelquent"
                    }`,
                  })
                }
                className="flex-1 p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none"
              />

            </div>

          </div>

        </div>

        {/* FOOTER */}

        <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end">

          <button
            onClick={onClose}
            className="px-6 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-bold hover:scale-105 transition-transform"
          >
            Save Changes
          </button>

        </div>

      </div>

    </div>

  );

}