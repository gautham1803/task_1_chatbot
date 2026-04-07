import { useState, useCallback } from "react";
import { sendMessage as apiSendMessage } from "../api/client";

export function useChat() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [lastModelUsed, setLastModelUsed] = useState("");

  const sendQuestion = useCallback(async (question) => {
    if (!question.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      role: "user",
      content: question,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setQuotaExceeded(false);

    try {
      const response = await apiSendMessage(question);

      if (response.quota_exceeded) {
        setQuotaExceeded(true);
        const warningMessage = {
          id: Date.now() + 1,
          role: "system",
          content: response.error_message,
          timestamp: new Date().toLocaleTimeString(),
          isWarning: true,
        };
        setMessages((prev) => [...prev, warningMessage]);
      } else if (response.error_message) {
        const errorMessage = {
          id: Date.now() + 1,
          role: "system",
          content: response.error_message,
          timestamp: new Date().toLocaleTimeString(),
          isError: true,
        };
        setMessages((prev) => [...prev, errorMessage]);
      } else {
        // If the backend had to automatically switch models mid-query
        if (response.auto_switched) {
          const switchNotice = {
            id: Date.now() + 1,
            role: "system",
            content: `Notice: Switched to fallback model (${response.model_used}) due to high traffic on primary model.`,
            timestamp: new Date().toLocaleTimeString(),
            isWarning: true,
          };
          setMessages((prev) => [...prev, switchNotice]);
        }

        const assistantMessage = {
          id: Date.now() + 2,
          role: "assistant",
          content: response.answer,
          sources: response.sources,
          modelUsed: response.model_used,
          timestamp: new Date().toLocaleTimeString(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setLastModelUsed(response.model_used);
        
        // Let the App.jsx know we successfully received a response from possibly a new model
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        role: "system",
        content: `Connection error: ${error.message}. Please make sure the backend server is running.`,
        timestamp: new Date().toLocaleTimeString(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setQuotaExceeded(false);
  }, []);

  return {
    messages,
    isLoading,
    quotaExceeded,
    lastModelUsed,
    sendQuestion,
    clearMessages,
  };
}
