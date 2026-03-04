import { ChatSession, Persona } from "../types";
import { Plus, MessageSquare, Trash2, X } from "lucide-react";
import { format } from "date-fns";

interface SidebarProps {
  persona: Persona;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  persona,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  isOpen,
  onClose
}: SidebarProps) {

  const handleNewChat = () => {
    onNewChat();
    onClose();
  };

  const handleSelectChat = (id: string) => {
    onSelectSession(id);
    onClose();
  };

  return (
    <>
      {/* Mobile Overlay */}

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}

      <aside
        className={`
        fixed inset-y-0 left-0 z-30 w-72
        bg-zinc-50 dark:bg-zinc-950
        border-r border-zinc-200 dark:border-zinc-800
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:block
      `}
      >
        <div className="flex flex-col h-full p-4">

          {/* Logo */}

          <div className="flex items-center justify-between mb-6">

            <div className="flex items-center gap-2">

              <img
                src={persona.avatar}
                alt="Logo"
                className="w-6 h-6"
              />

              <h2 className="text-lg font-bold tracking-tight">
                Zelquent AI
              </h2>

            </div>

            <button
              onClick={onClose}
              className="lg:hidden p-1 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded"
            >
              <X className="w-5 h-5" />
            </button>

          </div>

          {/* New Chat */}

          <button
            onClick={handleNewChat}
            className="flex items-center gap-2 w-full p-3 mb-6
            bg-white dark:bg-zinc-900
            border border-zinc-200 dark:border-zinc-800
            rounded-xl hover:border-zinc-400 dark:hover:border-zinc-600
            transition-all shadow-sm group"
          >

            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />

            <span className="text-sm font-medium">
              New Chat
            </span>

          </button>

          {/* Chat History */}

          <div className="flex-1 overflow-y-auto space-y-1 -mx-2 px-2">

            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 px-2">
              History
            </p>

            {sessions.length === 0 ? (

              <p className="text-xs text-zinc-500 px-2 italic">
                No chats yet
              </p>

            ) : (

              sessions.map(session => (

                <div
                  key={session.id}
                  onClick={() => handleSelectChat(session.id)}
                  className={`group flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors
                  ${
                    currentSessionId === session.id
                      ? "bg-zinc-200 dark:bg-zinc-800"
                      : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  }`}
                >

                  <div className="flex items-center gap-3 overflow-hidden">

                    <MessageSquare className="w-4 h-4 shrink-0 text-zinc-400" />

                    <div className="overflow-hidden">

                      <p className="text-sm truncate font-medium">
                        {session.title}
                      </p>

                      <p className="text-[10px] text-zinc-500">
                        {format(session.updatedAt, "MMM d, HH:mm")}
                      </p>

                    </div>

                  </div>

                  {/* Delete */}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="p-1 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
                  >

                    <Trash2 className="w-3.5 h-3.5" />

                  </button>

                </div>

              ))

            )}

          </div>

          {/* User Info */}

          <div className="mt-auto pt-4 border-t border-zinc-200 dark:border-zinc-800">

            <div className="flex items-center gap-3 p-2">

              <div className="w-8 h-8 rounded-full bg-zinc-900 dark:bg-white flex items-center justify-center text-white dark:text-zinc-900 font-bold text-xs">
                AK
              </div>

              <div>

                <p className="text-xs font-bold">
                  User Account
                </p>

                <p className="text-[10px] text-zinc-500">
                  Free Tier
                </p>

              </div>

            </div>

          </div>

        </div>

      </aside>
    </>
  );
}