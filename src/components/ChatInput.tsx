import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles } from 'lucide-react';
import ImageUpload from './ImageUpload';

interface ChatInputProps {
  onSendMessage: (content: string, image?: string) => void;
  isLoading: boolean;
}

export default function ChatInput({ onSendMessage, isLoading }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((input.trim() || image) && !isLoading) {
      onSendMessage(input, image || undefined);
      setInput('');
      setImage(null);
    }
  };

  const handleGenerateImage = () => {
    if (input.trim() && !isLoading) {
      const prompt = input.toLowerCase().startsWith('generate image') 
        ? input 
        : `Generate image of ${input}`;
      onSendMessage(prompt);
      setInput('');
    } else if (!input.trim()) {
      setInput('Generate image of ');
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="p-2 sm:p-4 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
      <div className="max-w-4xl mx-auto relative">
        <div className="flex items-end gap-1 sm:gap-2 bg-zinc-50 dark:bg-zinc-800 rounded-2xl p-1.5 sm:p-2 border border-zinc-200 dark:border-zinc-700 focus-within:border-zinc-400 dark:focus-within:border-zinc-500 transition-colors">
          <ImageUpload
            selectedImage={image}
            onImageSelect={setImage}
            onClear={() => setImage(null)}
          />
          
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything..."
            className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-2 px-1 text-sm max-h-[200px] min-h-[40px]"
            rows={1}
          />

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              onClick={handleGenerateImage}
              disabled={isLoading}
              title="Generate Image"
              className="p-1.5 sm:p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-all"
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              onClick={() => handleSubmit()}
              disabled={(!input.trim() && !image) || isLoading}
              className="p-1.5 sm:p-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-all"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
              ) : (
                <Send className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
          </div>
        </div>
        <p className="text-[9px] sm:text-[10px] text-center text-zinc-400 mt-1.5 sm:mt-2">
          Zelquent AI can make mistakes. Check important info.
        </p>
      </div>
    </div>
  );
}
