import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Search,
  Send,
  MessageSquare,
  RefreshCw,
  User,
  Loader2,
  CheckCheck,
  AlertCircle,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import { useAuth } from "@/contexts/AuthContext";

const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ||
  "https://meridian-cargo-backend-o1ig.onrender.com/graphql";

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
    body: JSON.stringify({
      query,
      variables,
    }),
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

const ADMIN_INBOX_QUERY = `
  query AdminInbox {
    adminInbox {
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

const MARK_CONVERSATION_READ_MUTATION = `
  mutation MarkConversationRead($conversationId: String!) {
    markConversationRead(conversationId: $conversationId)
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

function formatMessageDate(value: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatConversationDate(value: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
}

export default function AdminMessagesPage() {
  const { user } = useAuth();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState("");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");

  const [loadingInbox, setLoadingInbox] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadInbox = useCallback(async () => {
    try {
      setError(null);

      const data = await graphqlRequest<{
        adminInbox: Conversation[];
      }>(ADMIN_INBOX_QUERY);

      const items = data.adminInbox ?? [];

      setConversations(items);

      setSelectedConversationId((current) => {
        if (current && items.some((item) => item.conversationId === current)) {
          return current;
        }

        return items[0]?.conversationId ?? "";
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load conversations.",
      );
    } finally {
      setLoadingInbox(false);
    }
  }, []);

  const loadMessages = useCallback(async (conversationId: string) => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    try {
      setLoadingMessages(true);
      setError(null);

      const data = await graphqlRequest<{
        conversationMessages: Message[];
      }>(CONVERSATION_MESSAGES_QUERY, { conversationId });

      setMessages(data.conversationMessages ?? []);

      await graphqlRequest<{
        markConversationRead: boolean;
      }>(MARK_CONVERSATION_READ_MUTATION, { conversationId });

      setConversations((current) =>
        current.map((conversation) =>
          conversation.conversationId === conversationId
            ? { ...conversation, unread: 0 }
            : conversation,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load messages.");
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    void loadInbox();
  }, [loadInbox]);

  useEffect(() => {
    if (selectedConversationId) {
      void loadMessages(selectedConversationId);
    } else {
      setMessages([]);
    }
  }, [selectedConversationId, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  const filteredConversations = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return conversations;

    return conversations.filter((conversation) => {
      const message = conversation.lastMessage;

      return (
        conversation.conversationId.toLowerCase().includes(value) ||
        message.content.toLowerCase().includes(value) ||
        message.senderId.toLowerCase().includes(value) ||
        message.recipientId.toLowerCase().includes(value)
      );
    });
  }, [conversations, search]);

  const activeConversation = conversations.find(
    (conversation) => conversation.conversationId === selectedConversationId,
  );

  // Determine the customer ID from the latest message.
  // If the admin sent the latest message, the recipient is the customer.
  const customerId = activeConversation
    ? activeConversation.lastMessage.senderId === user?.id
      ? activeConversation.lastMessage.recipientId
      : activeConversation.lastMessage.senderId
    : "";

  async function handleSendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const content = draft.trim();

    if (!content || !selectedConversationId || !customerId || sending) {
      return;
    }

    try {
      setSending(true);
      setError(null);
      setSuccess("");

      const data = await graphqlRequest<{
        sendMessage: Message;
      }>(SEND_MESSAGE_MUTATION, {
        input: {
          conversationId: selectedConversationId,
          recipientId: customerId,
          content,
        },
      });

      setMessages((current) => [...current, data.sendMessage]);
      setDraft("");
      setSuccess("Message sent.");

      await loadInbox();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send your message.",
      );
    } finally {
      setSending(false);
    }
  }

  const totalUnread = conversations.reduce(
    (total, conversation) => total + conversation.unread,
    0,
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Messages" />

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#263B55] bg-[#101B2D] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Total conversations</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {conversations.length}
              </p>
            </div>
            <div className="rounded-xl bg-[#20334D] p-3 text-[#E5C47D]">
              <MessageSquare size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#263B55] bg-[#101B2D] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Unread messages</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {totalUnread}
              </p>
            </div>
            <div className="rounded-xl bg-[#20334D] p-3 text-[#E5C47D]">
              <MessageSquare size={23} />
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

      {/* Messaging area */}
      <div className="grid min-h-[650px] grid-cols-1 overflow-hidden rounded-2xl border border-[#263B55] bg-[#101B2D] lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Conversation list */}
        <aside className="flex min-h-[350px] flex-col border-b border-[#263B55] lg:border-b-0 lg:border-r">
          <div className="border-b border-[#263B55] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-white">Inbox</h2>

              <button
                type="button"
                onClick={() => {
                  setLoadingInbox(true);
                  void loadInbox();
                }}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-[#20334D] hover:text-[#E5C47D]"
                title="Refresh inbox">
                <RefreshCw
                  size={17}
                  className={loadingInbox ? "animate-spin" : ""}
                />
              </button>
            </div>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search conversations..."
                className="w-full rounded-xl border border-[#30445E] bg-[#17263B] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#C6A15B]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loadingInbox ? (
              <div className="flex items-center justify-center gap-2 p-8 text-sm text-slate-400">
                <Loader2 size={18} className="animate-spin" />
                Loading conversations...
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <MessageSquare
                  size={30}
                  className="mx-auto mb-3 text-slate-600"
                />
                <p className="font-medium text-slate-300">
                  No conversations found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Customer conversations will appear here.
                </p>
              </div>
            ) : (
              filteredConversations.map((conversation) => {
                const message = conversation.lastMessage;
                const isActive =
                  selectedConversationId === conversation.conversationId;

                const conversationCustomerId =
                  message.senderId === user?.id
                    ? message.recipientId
                    : message.senderId;

                return (
                  <button
                    key={conversation.conversationId}
                    type="button"
                    onClick={() => {
                      setSelectedConversationId(conversation.conversationId);
                      setSuccess("");
                    }}
                    className={`w-full border-b border-[#263B55] p-4 text-left transition hover:bg-[#17263B] ${
                      isActive ? "bg-[#20334D]" : ""
                    }`}>
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#30445E] text-[#E5C47D]">
                        <User size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-white">
                            Customer {conversationCustomerId.slice(-6)}
                          </p>

                          <span className="shrink-0 text-xs text-slate-500">
                            {formatConversationDate(message.createdAt)}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-sm text-slate-400">
                          {message.content}
                        </p>

                        <div className="mt-2 flex items-center justify-between">
                          <span className="truncate text-xs text-slate-500">
                            {conversation.conversationId}
                          </span>

                          {conversation.unread > 0 && (
                            <span className="ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C6A15B] px-1.5 text-xs font-bold text-[#101B2D]">
                              {conversation.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Message conversation */}
        <section className="flex min-h-[500px] min-w-0 flex-col">
          {selectedConversationId ? (
            <>
              {/* Conversation header */}
              <div className="flex items-center gap-3 border-b border-[#263B55] bg-[#17263B] px-5 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#30445E] text-[#E5C47D]">
                  <User size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-white">
                    Customer {customerId.slice(-6)}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Conversation ID: {selectedConversationId}
                  </p>
                </div>

                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                  Active conversation
                </span>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-5 overflow-y-auto bg-[#0D1726] p-5 sm:p-6">
                {loadingMessages ? (
                  <div className="flex h-full items-center justify-center gap-2 text-sm text-slate-400">
                    <Loader2 size={19} className="animate-spin" />
                    Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <MessageSquare size={35} className="mb-3 text-slate-600" />
                    <p className="font-medium text-slate-300">
                      No messages yet
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Send a message to start the conversation.
                    </p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isAdminMessage = message.senderId === user?.id;

                    return (
                      <div
                        key={message.id}
                        className={`flex ${
                          isAdminMessage ? "justify-end" : "justify-start"
                        }`}>
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                            isAdminMessage
                              ? "rounded-br-sm bg-[#C6A15B] text-[#101B2D]"
                              : "rounded-bl-sm border border-[#30445E] bg-[#20334D] text-slate-100"
                          }`}>
                          <p className="whitespace-pre-wrap break-words text-sm leading-6">
                            {message.content}
                          </p>

                          <div
                            className={`mt-2 flex items-center justify-end gap-2 text-[11px] ${
                              isAdminMessage
                                ? "text-[#26344A]/70"
                                : "text-slate-400"
                            }`}>
                            <span>{formatMessageDate(message.createdAt)}</span>

                            {isAdminMessage && <CheckCheck size={14} />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Message input */}
              <form
                onSubmit={handleSendMessage}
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
                    placeholder="Write a message..."
                    className="max-h-32 min-h-[48px] flex-1 resize-y rounded-xl border border-[#30445E] bg-[#101B2D] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#C6A15B]"
                  />

                  <button
                    type="submit"
                    disabled={!draft.trim() || sending || !customerId}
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
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="mb-4 rounded-2xl bg-[#20334D] p-5 text-[#E5C47D]">
                <MessageSquare size={35} />
              </div>

              <h3 className="text-lg font-semibold text-white">
                Your messages
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-400">
                Select a customer conversation from the inbox to view messages
                and send a reply.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
