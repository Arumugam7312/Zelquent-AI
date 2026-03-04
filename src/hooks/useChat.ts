import { useState, useEffect, useCallback } from 'react';
import { Message, ChatSession, Persona } from '../types';
import { DEFAULT_PERSONA, MODELS, SYSTEM_PROMPT } from '../constants';
import { isImageGenerationPrompt, extractImagePrompt, getPollinationsUrl } from '../utils/promptEngine';
import { detectLanguage } from '../utils/languageDetect';
import { GoogleGenAI } from "@google/genai";

export function useChat() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [persona, setPersona] = useState<Persona>(DEFAULT_PERSONA);
  const [isLoading, setIsLoading] = useState(false);
  const [activeProvider, setActiveProvider] = useState<'OpenRouter' | 'Gemini'>('Gemini');

  // Initialize Gemini
  const getGenAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
  };

  // ... (rest of the component)

  // Load from localStorage
  useEffect(() => {
    const savedSessions = localStorage.getItem('zelquent_sessions');
    if (savedSessions) {
      const parsed = JSON.parse(savedSessions);
      setSessions(parsed);
      if (parsed.length > 0) {
        setCurrentSessionId(parsed[0].id);
      }
    }

    const savedPersona = localStorage.getItem('zelquent_persona');
    if (savedPersona) {
      setPersona(JSON.parse(savedPersona));
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('zelquent_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('zelquent_persona', JSON.stringify(persona));
  }, [persona]);

  const currentSession = sessions.find(s => s.id === currentSessionId);

  const createNewChat = useCallback(() => {
    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    if (currentSessionId === id) {
      setCurrentSessionId(null);
    }
  }, [currentSessionId]);

  const sendMessage = async (content: string, image?: string) => {
    if (!content.trim() && !image) return;
    if (!currentSessionId) {
      createNewChat();
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: Date.now(),
      image,
    };

    // Update session with user message
    setSessions(prev => prev.map(s => {
      if (s.id === (currentSessionId || prev[0]?.id)) {
        const updatedMessages = [...s.messages, userMessage];
        return {
          ...s,
          messages: updatedMessages,
          updatedAt: Date.now(),
          title: s.messages.length === 0 ? content.slice(0, 30) : s.title,
        };
      }
      return s;
    }));

    setIsLoading(true);

    try {
      let assistantMessage: Message;

      // Handle Image Generation
      if (isImageGenerationPrompt(content)) {
        const prompt = extractImagePrompt(content);
        const genAI = getGenAI();
        
        if (genAI) {
          try {
            const response = await genAI.models.generateContent({
              model: 'gemini-2.5-flash-image',
              contents: [{ parts: [{ text: prompt }] }],
              config: {
                imageConfig: {
                  aspectRatio: "1:1",
                },
              },
            });

            let imageUrl = "";
            for (const part of response.candidates?.[0]?.content?.parts || []) {
              if (part.inlineData) {
                imageUrl = `data:image/png;base64,${part.inlineData.data}`;
                break;
              }
            }

            if (!imageUrl) {
              throw new Error("No image data returned from Gemini");
            }

            assistantMessage = {
              id: crypto.randomUUID(),
              role: 'assistant',
              content: `Generated image for: "${prompt}"`,
              timestamp: Date.now(),
              image: imageUrl,
              isImageGeneration: true,
            };
            setActiveProvider('Gemini');
          } catch (error) {
            console.error("Gemini Image Generation failed, falling back to Pollinations:", error);
            const imageUrl = getPollinationsUrl(prompt);
            assistantMessage = {
              id: crypto.randomUUID(),
              role: 'assistant',
              content: `Generated image for: "${prompt}" (Fallback)`,
              timestamp: Date.now(),
              image: imageUrl,
              isImageGeneration: true,
            };
          }
        } else {
          const imageUrl = getPollinationsUrl(prompt);
          assistantMessage = {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: `Generated image for: "${prompt}"`,
            timestamp: Date.now(),
            image: imageUrl,
            isImageGeneration: true,
          };
        }
      } 
      // Handle Image Analysis
      else if (image) {
        const genAI = getGenAI();
        if (genAI) {
          try {
            const base64Data = image.split(",")[1];
            const mimeType = image.split(",")[0].split(":")[1].split(";")[0];
            
            const result = await genAI.models.generateContent({
              model: "gemini-1.5-flash",
              contents: [
                {
                  role: "user",
                  parts: [
                    { text: content || "Describe this image in detail." },
                    { inlineData: { data: base64Data, mimeType } }
                  ]
                }
              ],
              config: {
                systemInstruction: SYSTEM_PROMPT(persona)
              }
            });
            
            assistantMessage = {
              id: crypto.randomUUID(),
              role: 'assistant',
              content: result.text || "I analyzed the image but couldn't generate a description.",
              timestamp: Date.now(),
            };
            setActiveProvider('Gemini');
          } catch (error) {
            console.error("Gemini Vision failed, falling back to BLIP:", error);
            // Fallback to backend
            const response = await fetch('/api/analyze', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ image }),
            });
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            const description = data[0]?.generated_text || "I couldn't analyze this image.";
            assistantMessage = {
              id: crypto.randomUUID(),
              role: 'assistant',
              content: `(Fallback Analysis) I see: ${description}`,
              timestamp: Date.now(),
            };
          }
        } else {
          const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image }),
          });
          const data = await response.json();
          
          if (data.error) {
            throw new Error(data.error);
          }

          const description = data[0]?.generated_text || "I couldn't analyze this image.";
          
          assistantMessage = {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: `I've analyzed the image: ${description}`,
            timestamp: Date.now(),
          };
        }
      }
      // Handle Regular Chat
      else {
        const lang = detectLanguage(content);
        const chatMessages = [
          { role: 'system', content: SYSTEM_PROMPT(persona) },
          ...(currentSession?.messages || []).map(m => ({ role: m.role, content: m.content })),
          { role: 'user', content }
        ];

        let aiResponse = "";
        
        // TRY OPENROUTER FIRST (User provided key)
        try {
          const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: chatMessages }),
          });

          const data = await response.json();

          if (data.error) throw new Error("OpenRouter unavailable");

          aiResponse = data.choices?.[0]?.message?.content || "";
          setActiveProvider('OpenRouter');
        } catch (error) {
          // FALLBACK TO GEMINI
          const genAI = getGenAI();
          if (genAI) {
            try {
              const geminiResponse = await genAI.models.generateContent({
                model: "gemini-3-flash-preview",
                contents: chatMessages
                  .filter(m => m.role !== 'system')
                  .map(m => ({
                    role: m.role === 'assistant' ? 'model' : 'user',
                    parts: [{ text: m.content }]
                  })),
                config: {
                  systemInstruction: SYSTEM_PROMPT(persona)
                }
              });
              aiResponse = geminiResponse.text || "";
              setActiveProvider('Gemini');
            } catch (geminiError) {
              throw new Error("AI services are currently unavailable. Please try again later.");
            }
          } else {
            throw error;
          }
        }

        assistantMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: aiResponse,
          timestamp: Date.now(),
        };
      }

      setSessions(prev => prev.map(s => {
        if (s.id === (currentSessionId || prev[0]?.id)) {
          return {
            ...s,
            messages: [...s.messages, assistantMessage],
            updatedAt: Date.now(),
          };
        }
        return s;
      }));
    } catch (error: any) {
      console.error("Chat Error:", error);
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `**Error:** ${error.message || "Failed to get response from AI."}\n\n*All free models on OpenRouter are currently busy. Please try again in a moment or check your API keys.*`,
        timestamp: Date.now(),
      };
      setSessions(prev => prev.map(s => {
        if (s.id === (currentSessionId || prev[0]?.id)) {
          return { ...s, messages: [...s.messages, errorMessage] };
        }
        return s;
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return {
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
  };
}
