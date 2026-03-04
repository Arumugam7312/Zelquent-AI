import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Message, Persona } from '../types';
import { Copy, Check, User } from 'lucide-react';
import { useState } from 'react';
import { format } from 'date-fns';
import { motion } from 'motion/react';

interface ChatBubbleProps {
  message: Message;
  persona: Persona;
}

export default function ChatBubble({ message, persona }: ChatBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full gap-3 mb-6 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-zinc-900 text-white' : 'bg-zinc-100'}`}>
        {isUser ? <User className="w-5 h-5" /> : <img src="https://img.icons8.com/fluency/96/z.png" alt={persona.name} className="w-full h-full rounded-full" />}
      </div>

      <div className={`flex flex-col max-w-[90%] sm:max-w-[85%] lg:max-w-[70%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center gap-2 mb-1 px-1">
          <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">
            {isUser ? 'You' : persona.name}
          </span>
          <span className="text-[10px] text-zinc-400">
            {format(message.timestamp, 'HH:mm')}
          </span>
        </div>

        <div className={`relative group rounded-2xl px-3 py-2 sm:px-4 sm:py-3 shadow-sm ${
          isUser 
            ? 'bg-zinc-900 text-white rounded-tr-none' 
            : 'bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-tl-none'
        }`}>
          {message.image && (
            <div className="mb-3 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">
              <img src={message.image} alt="Uploaded/Generated" className="max-w-full h-auto" referrerPolicy="no-referrer" />
            </div>
          )}

          <div className="prose prose-sm dark:prose-invert max-w-none break-words">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline && match ? (
                    <div className="relative my-4">
                      <div className="absolute right-2 top-2 z-10">
                        <button
                          onClick={() => copyToClipboard(String(children))}
                          className="p-1.5 bg-zinc-700/50 hover:bg-zinc-700 rounded text-zinc-300 transition-colors"
                        >
                          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <SyntaxHighlighter
                        style={vscDarkPlus}
                        language={match[1]}
                        PreTag="div"
                        className="rounded-lg !m-0 !bg-zinc-950 overflow-x-auto"
                        {...props}
                      >
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    </div>
                  ) : (
                    <code className={`${className} bg-zinc-100 dark:bg-zinc-700 px-1.5 py-0.5 rounded text-xs font-mono`} {...props}>
                      {children}
                    </code>
                  );
                }
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>

          {!isUser && (
            <button
              onClick={() => copyToClipboard(message.content)}
              className="absolute -right-8 sm:-right-10 top-0 p-2 opacity-0 group-hover:opacity-100 lg:group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-zinc-600 hidden sm:block"
              title="Copy message"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          )}
        </div>
        
        {!isUser && (
          <div className="sm:hidden mt-1 px-1">
            <button
              onClick={() => copyToClipboard(message.content)}
              className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-zinc-600"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
