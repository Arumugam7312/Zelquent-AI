import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Message, Persona } from "../types";
import { Copy, Check, User, Reply } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { motion } from "motion/react";

interface ChatBubbleProps {
  message: Message;
  persona: Persona;

  // ⭐ Reply Feature
  onReply?: (text: string) => void;
}

export default function ChatBubble({ message, persona, onReply }: ChatBubbleProps) {

  const [copied, setCopied] = useState(false);

  const isUser = message.role === "user";

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadImage = (url: string, index: number) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = `ai-image-${index}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (

    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full gap-3 mb-6 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >

      {/* Avatar */}

      <div
        className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? "bg-zinc-900 text-white" : "bg-zinc-100"
        }`}
      >
        {isUser ? (
          <User className="w-5 h-5" />
        ) : (
          <img
            src={persona.avatar}
            alt={persona.name}
            className="w-full h-full rounded-full"
          />
        )}
      </div>

      {/* Message Container */}

      <div
        className={`flex flex-col max-w-[90%] sm:max-w-[85%] lg:max-w-[70%] ${
          isUser ? "items-end" : "items-start"
        }`}
      >

        {/* Name + Time */}

        <div className="flex items-center gap-2 mb-1 px-1">

          <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">
            {isUser ? "You" : persona.name}
          </span>

          <span className="text-[10px] text-zinc-400">
            {format(message.timestamp, "HH:mm")}
          </span>

        </div>

        {/* Bubble */}

        <div
          className={`relative group rounded-2xl px-3 py-2 sm:px-4 sm:py-3 shadow-sm ${
            isUser
              ? "bg-zinc-900 text-white rounded-tr-none"
              : "bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-tl-none"
          }`}
        >

          {/* Single Image */}

          {message.image && (

            <div className="mb-3 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">

              <img
                src={message.image}
                alt="Generated"
                className="max-w-full h-auto"
                referrerPolicy="no-referrer"
              />

            </div>

          )}

          {/* Multiple Images */}

          {Array.isArray(message.images) && (

            <div className="grid grid-cols-2 gap-2 mb-3">

              {message.images.map((img, index) => (

                <div key={index} className="relative group">

                  <img
                    src={img}
                    alt="AI Generated"
                    className="rounded-lg border border-zinc-200 dark:border-zinc-700"
                    referrerPolicy="no-referrer"
                  />

                  <button
                    onClick={() => downloadImage(img, index)}
                    className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 bg-black/60 text-white text-xs px-2 py-1 rounded-md transition"
                  >
                    Download
                  </button>

                </div>

              ))}

            </div>

          )}

          {/* Markdown */}

          <div className="prose prose-sm dark:prose-invert max-w-none break-words">

            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{

                code({ inline, className, children, ...props }: any) {

                  const match = /language-(\w+)/.exec(className || "");

                  if (!inline && match) {

                    return (

                      <div className="relative my-4">

                        <div className="absolute right-2 top-2 z-10">

                          <button
                            onClick={() => copyToClipboard(String(children))}
                            className="p-1.5 bg-zinc-700/50 hover:bg-zinc-700 rounded text-zinc-300"
                          >
                            {copied
                              ? <Check className="w-3.5 h-3.5" />
                              : <Copy className="w-3.5 h-3.5" />
                            }
                          </button>

                        </div>

                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={match[1]}
                          PreTag="div"
                          className="rounded-lg m-0! bg-zinc-950! overflow-x-auto"
                          {...props}
                        >
                          {String(children).replace(/\n$/, "")}
                        </SyntaxHighlighter>

                      </div>

                    );

                  }

                  return (

                    <code
                      className="bg-zinc-100 dark:bg-zinc-700 px-1.5 py-0.5 rounded text-xs font-mono"
                      {...props}
                    >
                      {children}
                    </code>

                  );

                }

              }}
            >
              {message.content}
            </ReactMarkdown>

          </div>

          {/* Buttons */}

          {!isUser && (

            <div className="flex items-center gap-2 mt-2 text-zinc-400 text-xs">

              {/* Reply */}

              {onReply && (
                <button
                  onClick={() => onReply(message.content)}
                  className="flex items-center gap-1 hover:text-zinc-600"
                >
                  <Reply className="w-3.5 h-3.5" />
                  Reply
                </button>
              )}

              {/* Copy */}

              <button
                onClick={() => copyToClipboard(message.content)}
                className="flex items-center gap-1 hover:text-zinc-600"
              >
                {copied
                  ? <Check className="w-3.5 h-3.5" />
                  : <Copy className="w-3.5 h-3.5" />
                }
                Copy
              </button>

            </div>

          )}

        </div>

      </div>

    </motion.div>

  );

}