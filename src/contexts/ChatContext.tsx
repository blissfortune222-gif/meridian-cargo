import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { ChatMessage } from '@/types';
import { CONVERSATIONS, MESSAGES } from '@/data/mockData';

interface ChatContextValue {
  messages: ChatMessage[];
  sendMessage: (conversationId: string, sender: 'customer' | 'admin', body: string) => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

let seq = 100;

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>(MESSAGES);

  const sendMessage = useCallback<ChatContextValue['sendMessage']>(
    (conversationId, sender, body) => {
      const msg: ChatMessage = {
        id: `msg-new-${seq++}`,
        conversationId,
        sender,
        body,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, msg]);
    },
    [],
  );

  const value = useMemo(() => ({ messages, sendMessage }), [messages, sendMessage]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}

export { CONVERSATIONS };
