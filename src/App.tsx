import { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ChatBubble from './components/ChatBubble';
import ChatInput from './components/ChatInput';
import TypingIndicator from './components/TypingIndicator';
import SettingsModal from './components/SettingsModal';
import { useChat } from './hooks/useChat';
import { motion, AnimatePresence } from 'motion/react';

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
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentSession?.messages, isLoading]);

  return (
    <div className="flex h-screen h-[100dvh] bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans overflow-hidden">
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={setCurrentSessionId}
        onNewChat={createNewChat}
        onDeleteSession={deleteSession}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col min-w-0 relative">
        <Header
          persona={persona}
          activeProvider={activeProvider}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-8 scroll-smooth">
          <div className="max-w-4xl mx-auto">
            {/* API Key Warning */}
            {!isLoading && sessions.length > 0 && currentSession?.messages.length === 0 && (
              <div className="mb-8 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl text-amber-800 dark:text-amber-200 text-sm flex items-start gap-3">
                <div className="p-1 bg-amber-200 dark:bg-amber-800 rounded-full mt-0.5">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"></path></svg>
                </div>
                <div>
                  <p className="font-bold mb-1">API Keys Required</p>
                  <p className="opacity-80">To use the AI features, please add your <strong>OPENROUTER_API_KEY</strong> to the Secrets panel in AI Studio.</p>
                </div>
              </div>
            )}
            {currentSession?.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-20">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-20 h-20 bg-white dark:bg-zinc-900 rounded-3xl flex items-center justify-center mb-6 shadow-xl border border-zinc-100 dark:border-zinc-800"
                >
                  <img src="https://img.icons8.com/fluency/96/z.png" alt="Zelquent AI" className="w-12 h-12" />
                </motion.div>
                <h2 className="text-3xl font-bold tracking-tight mb-2">How can I help you today?</h2>
                <p className="text-zinc-500 max-w-md">
                  I'm {persona.name}, your advanced AI assistant. I can help with code, websites, images, and more.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-12 w-full max-w-2xl">
                  {[
                    "Build a portfolio website",
                    "Generate image of a futuristic city",
                    "Write a Python sorting algorithm",
                    "Explain quantum physics simply"
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => sendMessage(suggestion)}
                      className="p-4 text-left text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl hover:border-zinc-400 dark:hover:border-zinc-600 transition-all"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {currentSession?.messages.map((message) => (
                  <ChatBubble key={message.id} message={message} persona={persona} />
                ))}
              </AnimatePresence>
            )}
            
            {isLoading && (
              <div className="flex gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center flex-shrink-0">
                  <img src={persona.avatar} alt="AI" className="w-full h-full rounded-full" />
                </div>
                <TypingIndicator />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <ChatInput onSendMessage={sendMessage} isLoading={isLoading} />
      </main>

      <SettingsModal
        persona={persona}
        onUpdatePersona={setPersona}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
