import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Send,
  MessageSquare,
  Headset,
  Loader2,
  AlertCircle,
  RefreshCw,
  CheckCheck,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import { useAuth } from "@/contexts/AuthContext";

const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ||
  "https://meridian-cargo-backend-o1ig.onrender.com/graphql";

// Replace this with the actual MongoDB _id of your admin account.
const ADMIN_USER_ID = "6b0f4bd3ef419025e45b82a5";
interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Conversation {
  conversationId: string;
  lastMessage: Message;
  unread: number;
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

async function graphqlRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });

  const result: GraphQLResponse<T> = await response.json();

  if (!response.ok) {
    throw new Error("Unable to connect to the messaging server.");
  }

  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join(", "));
  }

  if (!result.data) {
    throw new Error("The server returned an empty response.");
  }

  return result.data;
}

const CONVERSATIONS_QUERY = `
  query Conversations {
    conversations {
      conversationId
      unread
      lastMessage {
        id
        conversationId
        senderId
        recipientId
        content
        isRead
        createdAt
        updatedAt
      }
    }
  }
`;

const CONVERSATION_MESSAGES_QUERY = `
  query ConversationMessages($conversationId: String!) {
    conversationMessages(conversationId: $conversationId) {
      id
      conversationId
      senderId
      recipientId
      content
      isRead
      createdAt
      updatedAt
    }
  }
`;

const SEND_MESSAGE_MUTATION = `
  mutation SendMessage($input: SendMessageInput!) {
    sendMessage(input: $input) {
      id
      conversationId
      senderId
      recipientId
      content
      isRead
      createdAt
      updatedAt
    }
  }
`;

const MARK_CONVERSATION_READ_MUTATION = `
  mutation MarkConversationRead($conversationId: String!) {
    markConversationRead(conversationId: $conversationId)
  }
`;

function formatMessageDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CustomerMessagesPage() {
  const { user } = useAuth();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState("");

  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState("");

  const endRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async () => {
    try {
      setError(null);

      const data = await graphqlRequest<{
        conversations: Conversation[];
      }>(CONVERSATIONS_QUERY);

      const items = data.conversations ?? [];

      setConversations(items);

      if (items.length > 0) {
        setConversationId((current) => {
          if (
            current &&
            items.some((item) => item.conversationId === current)
          ) {
            return current;
          }

          return items[0].conversationId;
        });
      } else {
        setConversationId("");
        setMessages([]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your support conversations.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async (id: string) => {
    if (!id) {
      setMessages([]);
      return;
    }

    try {
      setLoadingMessages(true);
      setError(null);

      const data = await graphqlRequest<{
        conversationMessages: Message[];
      }>(CONVERSATION_MESSAGES_QUERY, {
        conversationId: id,
      });

      setMessages(data.conversationMessages ?? []);

      await graphqlRequest<{
        markConversationRead: boolean;
      }>(MARK_CONVERSATION_READ_MUTATION, {
        conversationId: id,
      });

      setConversations((current) =>
        current.map((conversation) =>
          conversation.conversationId === id
            ? { ...conversation, unread: 0 }
            : conversation,
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load your messages.",
      );
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (conversationId) {
      void loadMessages(conversationId);
    }
  }, [conversationId, loadMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  // Find the admin recipient from the conversation.
  const supportRecipientId = (() => {
    if (!user) return "";

    const latestMessage = messages[messages.length - 1];

    if (latestMessage) {
      return latestMessage.senderId === user.id
        ? latestMessage.recipientId
        : latestMessage.senderId;
    }

    const conversation = conversations.find(
      (item) => item.conversationId === conversationId,
    );

    if (!conversation) return "";

    const lastMessage = conversation.lastMessage;

    return lastMessage.senderId === user.id
      ? lastMessage.recipientId
      : lastMessage.senderId;
  })();

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const content = draft.trim();

    if (!content || sending || !user) return;

    const recipientId = supportRecipientId || ADMIN_USER_ID;

    if (!recipientId || recipientId === "YOUR_ADMIN_MONGODB_USER_ID") {
      setError(
        "Admin recipient ID is missing. Add the admin MongoDB user ID to ADMIN_USER_ID.",
      );
      return;
    }

    try {
      setSending(true);
      setError(null);
      setSuccess("");

      const input: Record<string, unknown> = {
        recipientId,
        content,
      };

      if (conversationId) {
        input.conversationId = conversationId;
      }

      const data = await graphqlRequest<{
        sendMessage: Message;
      }>(SEND_MESSAGE_MUTATION, { input });

      const sentMessage = data.sendMessage;

      setConversationId(sentMessage.conversationId);

      setMessages((current) => {
        if (current.some((message) => message.id === sentMessage.id)) {
          return current;
        }

        return [...current, sentMessage];
      });

      setDraft("");
      setSuccess("Your message has been sent.");

      await loadConversations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send your message.",
      );
    } finally {
      setSending(false);
    }
  }

  const unreadCount = conversations.reduce(
    (total, conversation) => total + conversation.unread,
    0,
  );

  return (
    <div className="space-y-6   text-[#091526]">
      <PageHeader
        title="Messages & Support"
        // description="Chat with the Meridian Cargo operations and support team."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#263B55] bg-[#101B2D] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#20334D] text-[#E5C47D]">
              <Headset size={23} />
            </div>

            <div>
              <p className="font-semibold text-white">Meridian Cargo Support</p>
              <p className="mt-1 text-xs text-slate-400">
                Customer service team
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#263B55] bg-[#101B2D] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Unread messages</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {unreadCount}
              </p>
            </div>

            <div className="rounded-xl bg-[#20334D] p-3 text-[#E5C47D]">
              <MessageSquare size={22} />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          {success}
        </div>
      )}

      <div className="flex h-[650px] flex-col overflow-hidden rounded-2xl border border-[#263B55] bg-[#101B2D]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#263B55] bg-[#17263B] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#30445E] text-[#E5C47D]">
              <Headset size={21} />
            </div>

            <div>
              <p className="font-semibold text-white">Meridian Cargo Support</p>
              <p className="mt-0.5 text-xs text-emerald-400">
                Support conversation
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadConversations();
            }}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-[#20334D] hover:text-[#E5C47D]"
            title="Refresh messages">
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-5 overflow-y-auto bg-[#0D1726] px-4 py-5 sm:px-6">
          {loading || loadingMessages ? (
            <div className="flex h-full items-center justify-center gap-2 text-sm text-slate-400">
              <Loader2 size={19} className="animate-spin" />
              Loading your messages...
            </div>
          ) : !conversationId ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-2xl bg-[#20334D] p-5 text-[#E5C47D]">
                <Headset size={34} />
              </div>

              <h3 className="font-semibold text-white">
                Contact Meridian Support
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-400">
                Send us a message below to start a support conversation.
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-2xl bg-[#20334D] p-5 text-[#E5C47D]">
                <MessageSquare size={34} />
              </div>

              <h3 className="font-semibold text-white">Start a conversation</h3>

              <p className="mt-2 max-w-sm text-sm text-slate-400">
                Send your first message and our support team will get back to
                you.
              </p>
            </div>
          ) : (
            messages.map((message) => {
              const isCustomerMessage = message.senderId === user?.id;

              return (
                <div
                  key={message.id}
                  className={`flex ${
                    isCustomerMessage ? "justify-end" : "justify-start"
                  }`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                      isCustomerMessage
                        ? "rounded-br-sm bg-[#C6A15B] text-[#101B2D]"
                        : "rounded-bl-sm border border-[#30445E] bg-[#20334D] text-slate-100"
                    }`}>
                    <p className="whitespace-pre-wrap break-words text-sm leading-6">
                      {message.content}
                    </p>

                    <div
                      className={`mt-2 flex items-center justify-end gap-2 text-[11px] ${
                        isCustomerMessage
                          ? "text-[#26344A]/70"
                          : "text-slate-400"
                      }`}>
                      <span>{formatMessageDate(message.createdAt)}</span>

                      {isCustomerMessage && <CheckCheck size={14} />}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          <div ref={endRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="border-t border-[#263B55] bg-[#17263B] p-4 sm:p-5">
          <div className="flex items-end gap-3">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              rows={2}
              placeholder="Type your message..."
              className="max-h-32 min-h-[48px] flex-1 resize-y rounded-xl border border-[#30445E] bg-[#101B2D] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#C6A15B]"
            />

            <button
              type="submit"
              disabled={!draft.trim() || sending || !user}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C6A15B] text-[#101B2D] transition hover:bg-[#E5C47D] disabled:cursor-not-allowed disabled:opacity-40"
              title="Send message">
              {sending ? (
                <Loader2 size={19} className="animate-spin" />
              ) : (
                <Send size={19} />
              )}
            </button>
          </div>

          <p className="mt-2 text-xs text-slate-500">
            Press Enter to send. Use Shift + Enter for a new line.
          </p>
        </form>
      </div>
    </div>
  );
}
