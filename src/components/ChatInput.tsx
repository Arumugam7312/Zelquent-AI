import React, { useState, useRef, useEffect } from "react";
import { Send, Loader2, Sparkles, X } from "lucide-react";
import ImageUpload from "./ImageUpload";

interface ChatInputProps {
  onSendMessage: (content: string, image?: string) => void;
  isLoading: boolean;

  // ⭐ Reply Feature
  replyText?: string | null;
  clearReply?: () => void;
}

export default function ChatInput({
  onSendMessage,
  isLoading,
  replyText,
  clearReply,
}: ChatInputProps) {

  const [input, setInput] = useState("");
  const [image, setImage] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // =========================
  // AUTO RESIZE TEXTAREA
  // =========================

  useEffect(() => {

    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;

  }, [input]);

  // =========================
  // SEND MESSAGE
  // =========================

  const handleSubmit = (e?: React.FormEvent) => {

    e?.preventDefault();

    if ((!input.trim() && !image) || isLoading) return;

    onSendMessage(input.trim(), image || undefined);

    setInput("");
    setImage(null);

  };

  // =========================
  // IMAGE GENERATION BUTTON
  // =========================

  const handleGenerateImage = () => {

    if (isLoading) return;

    if (!input.trim()) {
      setInput("Generate image of ");
      textareaRef.current?.focus();
      return;
    }

    const prompt = input.toLowerCase().startsWith("generate image")
      ? input
      : `Generate image of ${input}`;

    onSendMessage(prompt);

    setInput("");
    setImage(null);

  };

  // =========================
  // ENTER TO SEND
  // =========================

  const handleKeyDown = (e: React.KeyboardEvent) => {

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }

  };

  // =========================
  // UI
  // =========================

  return (

    <div className="p-2 sm:p-4 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">

      <div className="max-w-4xl mx-auto relative">

        {/* ⭐ Reply Bubble */}

        {replyText && (
          <div className="mb-2 px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg flex items-center justify-between text-xs">

            <span className="truncate max-w-[80%]">
              ↪ {replyText}
            </span>

            <button
              onClick={clearReply}
              className="text-zinc-400 hover:text-zinc-600"
            >
              <X className="w-4 h-4" />
            </button>

          </div>
        )}

        {/* INPUT AREA */}

        <div className="flex items-end gap-1 sm:gap-2 bg-zinc-50 dark:bg-zinc-800 rounded-2xl p-1.5 sm:p-2 border border-zinc-200 dark:border-zinc-700 focus-within:border-zinc-400 dark:focus-within:border-zinc-500 transition-colors">

          {/* Image Upload */}

          <ImageUpload
            selectedImage={image}
            onImageSelect={setImage}
            onClear={() => setImage(null)}
          />

          {/* Text Input */}

          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything..."
            rows={1}
            className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-2 px-1 text-sm max-h-[200px] min-h-[40px]"
          />

          {/* Buttons */}

          <div className="flex items-center gap-0.5 sm:gap-1">

            {/* Image Generate */}

            <button
              onClick={handleGenerateImage}
              disabled={isLoading}
              title="Generate Image"
              className="p-1.5 sm:p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-all"
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Send Button */}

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

        {/* Disclaimer */}

        <p className="text-[9px] sm:text-[10px] text-center text-zinc-400 mt-1.5 sm:mt-2">
          Zelquent AI can make mistakes. Check important information.
        </p>

      </div>

    </div>

  );

}