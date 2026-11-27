import { useEffect, useMemo, useRef, useState } from 'react';
import { Send, Search } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { useChat } from '@/contexts/ChatContext';
import { CONVERSATIONS } from '@/data/mockData';
import { formatDateTime } from '@/utils/format';

export default function AdminMessagesPage() {
  const { messages, sendMessage } = useChat();
  const [activeId, setActiveId] = useState(CONVERSATIONS[0].id);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const conversations = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CONVERSATIONS;
    return CONVERSATIONS.filter(
      (c) =>
        c.customerName.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q),
    );
  }, [query]);

  const active = CONVERSATIONS.find((c) => c.id === activeId) ?? conversations[0] ?? CONVERSATIONS[0];
  const thread = messages.filter((m) => m.conversationId === active.id);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread.length, activeId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessage(active.id, 'admin', draft.trim());
    setDraft('');
  };

  const lastMessageOf = (conversationId: string) => {
    const list = messages.filter((m) => m.conversationId === conversationId);
    return list[list.length - 1];
  };

  return (
    <div>
      <PageHeader
        title="Customer Messages"
        subtitle="Reply to customer enquiries — messages appear in their portal instantly."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Conversation list */}
        <Card className="border-white/5 bg-charcoal-900 h-[600px] overflow-hidden lg:col-span-1">
          <div className="border-b border-white/5 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search conversations…"
                className="w-full rounded-lg border border-white/10 bg-charcoal-800 py-2 pl-9 pr-3 text-sm text-white placeholder:text-navy-400 focus:border-gold-500 focus:outline-none"
              />
            </div>
          </div>
          <ul className="h-[calc(600px-73px)] overflow-y-auto">
            {conversations.map((c) => {
              const last = lastMessageOf(c.id);
              const isActive = c.id === active.id;
              return (
                <li key={c.id}>
                  <button
                    onClick={() => setActiveId(c.id)}
                    className={`w-full border-b border-white/5 px-4 py-4 text-left transition-colors ${
                      isActive ? 'bg-gold-500/10' : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`truncate text-sm font-semibold ${isActive ? 'text-gold-400' : 'text-white'}`}>
                        {c.customerName}
                      </span>
                      {c.unread > 0 && (
                        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold-500 px-1.5 text-[10px] font-bold text-navy-950">
                          {c.unread}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-navy-300">{c.subject}</p>
                    <p className="mt-1 truncate text-xs text-navy-400">
                      {last ? `${last.sender === 'admin' ? 'You: ' : ''}${last.body}` : 'No messages yet'}
                    </p>
                  </button>
                </li>
              );
            })}
            {conversations.length === 0 && (
              <li className="px-4 py-10 text-center text-sm text-navy-400">No conversations found.</li>
            )}
          </ul>
        </Card>

        {/* Chat panel */}
        <Card className="flex h-[600px] flex-col border-white/5 bg-charcoal-900 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
            <div>
              <p className="font-semibold text-white">{active.customerName}</p>
              <p className="text-xs text-navy-300">{active.subject}</p>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              Active
            </span>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {thread.map((m) => (
              <div key={m.id} className={`flex ${m.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.sender === 'admin'
                      ? 'rounded-br-sm bg-gold-500 text-navy-950'
                      : 'rounded-bl-sm bg-charcoal-800 text-navy-100'
                  }`}
                >
                  <p>{m.body}</p>
                  <p className={`mt-1 text-[10px] ${m.sender === 'admin' ? 'text-navy-800' : 'text-navy-400'}`}>
                    {formatDateTime(m.timestamp)}
                  </p>
                </div>
              </div>
            ))}
            {thread.length === 0 && (
              <p className="py-10 text-center text-sm text-navy-400">
                No messages in this conversation yet.
              </p>
            )}
            <div ref={endRef} />
          </div>
          <form onSubmit={handleSend} className="flex gap-3 border-t border-white/5 p-4">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type your reply…"
              className="flex-1 rounded-lg border border-white/10 bg-charcoal-800 px-4 py-2.5 text-sm text-white placeholder:text-navy-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
            />
            <Button type="submit" variant="gold" size="md">
              <Send className="h-4 w-4" /> Reply
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
