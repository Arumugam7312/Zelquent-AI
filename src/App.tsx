import { useState, useRef, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ChatBubble from "./components/ChatBubble";
import ChatInput from "./components/ChatInput";
import TypingIndicator from "./components/TypingIndicator";
import SettingsModal from "./components/SettingsModal";
import { useChat } from "./hooks/useChat";
import { motion, AnimatePresence } from "motion/react";

export default function App() {

  const {
    sessions,
    currentSession,
    currentSessionId,
    setCurrentSessionId,
    persona,
    setPersona,
    isLoading,
    activeProvider,
    sendMessage,
    createNewChat,
    deleteSession,
  } = useChat();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // ⭐ Reply Feature
  const [replyText, setReplyText] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // =========================
  // AUTO SCROLL
  // =========================

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentSession?.messages, isLoading]);

  // =========================
  // SEND MESSAGE WITH REPLY
  // =========================

  const handleSendMessage = (content: string, image?: string) => {

    const finalMessage = replyText
      ? `Reply to: "${replyText}"\n\n${content}`
      : content;

    sendMessage(finalMessage, image);

    setReplyText(null);
  };

  // =========================
  // UI
  // =========================

  return (
    <div className="flex h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans overflow-hidden">

      {/* SIDEBAR */}

      <Sidebar
        persona={persona}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={setCurrentSessionId}
        onNewChat={createNewChat}
        onDeleteSession={deleteSession}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* MAIN */}

      <main className="flex-1 flex flex-col min-w-0 relative">

        {/* HEADER */}

        <Header
          persona={persona}
          activeProvider={activeProvider}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {/* CHAT AREA */}

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-8 scroll-smooth">

          <div className="max-w-4xl mx-auto">

            {/* EMPTY CHAT */}

            {(!currentSession || currentSession.messages.length === 0) ? (

              <div className="h-full flex flex-col items-center justify-center text-center py-56">

                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-20 h-20 bg-white dark:bg-zinc-900 rounded-3xl flex items-center justify-center mb-6 shadow-xl border border-zinc-100 dark:border-zinc-800"
                >
                  <img
                    src={persona.avatar}
                    alt="Zelquent AI"
                    className="w-12 h-12"
                  />
                </motion.div>

                <h2 className="text-3xl font-bold tracking-tight mb-2">
                  How can I help you today?
                </h2>

                <p className="text-zinc-500 max-w-md">
                  I'm {persona.name}, your advanced AI assistant.
                  I can help with coding, websites, AI tools,
                  image generation, and more.
                </p>

              </div>

            ) : (

              <AnimatePresence initial={false}>

                {currentSession.messages.map((message) => (
                  <ChatBubble
                    key={message.id}
                    message={message}
                    persona={persona}
                    onReply={(text: string) => setReplyText(text)}
                  />
                ))}

              </AnimatePresence>

            )}

            {/* TYPING INDICATOR */}

            {isLoading && (

              <div className="flex gap-3 mb-6">

                <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center shrink-0">
                  <img
                    src={persona.avatar}
                    alt="AI"
                    className="w-full h-full rounded-full"
                  />
                </div>

                <TypingIndicator />

              </div>

            )}

            <div ref={messagesEndRef} />

          </div>

        </div>

        {/* CHAT INPUT */}

        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          replyText={replyText}
          clearReply={() => setReplyText(null)}
        />

      </main>

      {/* SETTINGS */}

      <SettingsModal
        persona={persona}
        onUpdatePersona={setPersona}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

    </div>
  );
}