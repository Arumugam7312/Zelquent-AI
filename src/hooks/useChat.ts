import { useState, useEffect, useCallback } from "react";
import { Message, ChatSession, Persona, AIProvider } from "../types";
import { DEFAULT_PERSONA, SYSTEM_PROMPT } from "../constants";
import {
  isImageGenerationPrompt,
  extractImagePrompt,
  getPollinationsUrl
} from "../utils/promptEngine";

export function useChat() {

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [persona, setPersona] = useState<Persona>(DEFAULT_PERSONA);
  const [isLoading, setIsLoading] = useState(false);
  const [activeProvider] = useState<AIProvider>("Groq");

  // =========================
  // LOAD DATA
  // =========================

  useEffect(() => {

    const savedSessions = localStorage.getItem("zelquent_sessions");
    const savedPersona = localStorage.getItem("zelquent_persona");

    if (savedSessions) {
      const parsed = JSON.parse(savedSessions);
      setSessions(parsed);

      if (parsed.length > 0) {
        setCurrentSessionId(parsed[0].id);
      }
    }

    if (savedPersona) {
      setPersona(JSON.parse(savedPersona));
    }

  }, []);

  // =========================
  // SAVE DATA
  // =========================

  useEffect(() => {
    localStorage.setItem("zelquent_sessions", JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem("zelquent_persona", JSON.stringify(persona));
  }, [persona]);

  const currentSession = sessions.find(
    s => s.id === currentSessionId
  );

  // =========================
  // CREATE NEW CHAT
  // =========================

  const createNewChat = useCallback(() => {

    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: "New Chat",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);

    return newSession.id;

  }, []);

  // =========================
  // DELETE CHAT
  // =========================

  const deleteSession = useCallback((id: string) => {

    setSessions(prev => prev.filter(s => s.id !== id));

    if (currentSessionId === id) {
      setCurrentSessionId(null);
    }

  }, [currentSessionId]);

  // =========================
  // SEND MESSAGE
  // =========================

  const sendMessage = async (content: string, image?: string) => {

    if (!content.trim() && !image) return;

    let sessionId = currentSessionId;

    if (!sessionId) {
      sessionId = createNewChat();
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: Date.now(),
      image
    };

    // Save user message

    setSessions(prev =>
      prev.map(session =>
        session.id === sessionId
          ? {
            ...session,
            messages: [...session.messages, userMessage],
            updatedAt: Date.now(),
            title:
              session.messages.length === 0
                ? content.slice(0, 30)
                : session.title
          }
          : session
      )
    );

    setIsLoading(true);

    try {

      let assistantMessage: Message;

      // =========================
      // IMAGE GENERATION
      // =========================

      if (isImageGenerationPrompt(content)) {

        const prompt = extractImagePrompt(content);

        const response = await fetch("/api/generate-image", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ prompt })
        });

        const blob = await response.blob();
        const imageUrl = URL.createObjectURL(blob);

        assistantMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `🎨 Generated image for ${prompt}`,
          timestamp: Date.now(),
          images: [imageUrl],
          isImageGeneration: true,
        };

      }

      // =========================
      // NORMAL CHAT
      // =========================

      else {

        const history =
          [...(currentSession?.messages || []), userMessage].slice(-10);

        const chatMessages = [
          { role: "system", content: SYSTEM_PROMPT(persona) },

          ...history.map(m => ({
            role: m.role,
            content: m.content
          }))
        ];

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ messages: chatMessages })
        });

        const data = await response.json();

        const aiText =
          data?.choices?.[0]?.message?.content ||
          "AI did not return a response.";

        assistantMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: aiText,
          timestamp: Date.now()
        };

      }

      // =========================
      // SAVE AI MESSAGE
      // =========================

      setSessions(prev =>
        prev.map(session =>
          session.id === sessionId
            ? {
              ...session,
              messages: [...session.messages, assistantMessage],
              updatedAt: Date.now()
            }
            : session
        )
      );

    }

    catch (error: any) {

      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `Error: ${error.message || "AI failed to respond."}`,
        timestamp: Date.now()
      };

      setSessions(prev =>
        prev.map(session =>
          session.id === sessionId
            ? {
              ...session,
              messages: [...session.messages, errorMessage]
            }
            : session
        )
      );

    }

    finally {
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
    deleteSession
  };

}