import { useEffect, useRef, useState } from "react";
import { useAuthSession } from "../auth";
import { useAppServices } from "../../app/use-app-services";
import type {
  ChatMessageList as ChatMessages,
  ChatMode,
  ChatRoleType,
} from "../../shared/api/chat-schema";
import type { ChatComposerPayload } from "./chat-composer";
import {
  appendChatStreamChunk,
  createHumanMessage,
  createPendingAssistantMessage,
} from "./chat-message-state";

export function useChatExperience() {
  const { api, chatStream, session } = useAppServices();
  const [activeRole, setActiveRole] = useState<ChatRoleType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [lastPayload, setLastPayload] = useState<ChatComposerPayload | null>(
    null,
  );
  const [messages, setMessages] = useState<ChatMessages>([]);
  const [modes, setModes] = useState<readonly ChatMode[]>([]);
  const [streamError, setStreamError] = useState<string | null>(null);
  const { user } = useAuthSession(session);
  const userId = user?.id;
  const activeStream = useRef<AbortController | null>(null);

  useEffect(() => {
    let isActive = true;
    void api.chat
      .getChatMode()
      .then((nextModes) => {
        if (!isActive) return;
        setModes(nextModes);
        setActiveRole(nextModes[0]?.role ?? null);
      })
      .catch(() => {
        if (isActive) setError("Unable to load conversation roles.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [api.chat]);

  useEffect(() => {
    setMessages([]);
    setStreamError(null);
    setLastPayload(null);
    setIsStreaming(false);
    if (!activeRole) return;
    setError(null);
    if (!userId) {
      setIsLoading(false);
      return;
    }
    let isActive = true;
    setIsLoading(true);
    void api.chat
      .getChatHistory(activeRole)
      .then((history) => {
        if (isActive) setMessages(history);
      })
      .catch(() => {
        if (isActive) setError("Unable to load chat history.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
      activeStream.current?.abort();
      activeStream.current = null;
    };
  }, [activeRole, api.chat, userId]);

  const sendMessage = (payload: ChatComposerPayload, replay = false) => {
    if (!activeRole || !user || isLoading || activeStream.current) return;
    const controller = new AbortController();
    activeStream.current = controller;
    setStreamError(null);
    setLastPayload(payload);
    if (replay) {
      setMessages((current) => [
        ...current.slice(0, -1),
        createPendingAssistantMessage(),
      ]);
    } else {
      setMessages((current) => [
        ...current,
        createHumanMessage(payload.content),
        createPendingAssistantMessage(),
      ]);
    }
    setIsStreaming(true);
    void chatStream
      .send(
        {
          content: payload.content,
          deepThink: payload.deepThink,
          role: activeRole,

          webSearch: payload.webSearch,
        },
        {
          signal: controller.signal,
          onChunk: (chunk) => {
            if (controller.signal.aborted) return;
            setMessages((current) => appendChatStreamChunk(current, chunk));
          },
          onError: () => {
            if (!controller.signal.aborted)
              setStreamError(
                "The realtime response stopped before completion.",
              );
          },
        },
      )
      .catch(() => {
        if (!controller.signal.aborted)
          setStreamError("The realtime response stopped before completion.");
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        activeStream.current = null;
        setIsStreaming(false);
      });
  };

  return {
    activeRole,
    error,
    isAuthOpen,
    isLoading,
    isStreaming,
    lastPayload,
    messages,
    modes,
    sendMessage,
    setActiveRole,
    setIsAuthOpen,
    streamError,
    user,
  };
}
