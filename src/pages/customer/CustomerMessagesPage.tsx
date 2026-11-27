import { useEffect, useMemo, useRef, useState } from 'react';
import { Send, MessageSquare, Headset } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { useChat } from '@/contexts/ChatContext';
import { useAuth } from '@/contexts/AuthContext';
import { CONVERSATIONS } from '@/data/mockData';
import { formatDateTime } from '@/utils/format';

export default function CustomerMessagesPage() {
  const { user } = useAuth();
  const { messages, sendMessage } = useChat();
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const conversation = useMemo(
    () => CONVERSATIONS.find((c) => user && c.customerId === user.id) ?? CONVERSATIONS[0],
    [user],
  );
  const thread = messages.filter((m) => m.conversationId === conversation.id);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessage(conversation.id, 'customer', draft.trim());
    setDraft('');
  };

  return (
    <div>
      <PageHeader title="Messages & Support" subtitle="Chat with our operations and support team." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                <Headset className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold text-navy-900">{conversation.subject}</p>
                <p className="text-xs text-charcoal-500">
                  Meridian Support · typically replies in minutes
                </p>
              </div>
            </div>
          </Card>
          <Card className="bg-navy-900 p-5 text-white">
            <MessageSquare className="h-5 w-5 text-gold-400" />
            <p className="mt-2 text-sm leading-relaxed text-navy-200">
              Urgent cargo issue? Call the 24/7 operations desk on{' '}
              <span className="font-semibold text-gold-400">+1 212 555 0184</span>.
            </p>
            <Button to="/dashboard/packages" variant="gold" size="sm" className="mt-4">
              My Packages
            </Button>
          </Card>
        </div>

        <Card className="flex h-[560px] flex-col lg:col-span-2">
          <div className="border-b border-navy-100 px-6 py-4">
            <p className="font-semibold text-navy-900">Meridian Cargo Support</p>
            <p className="text-xs text-emerald-600">● Online — 24/7 desk</p>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {thread.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-soft ${
                    m.sender === 'customer'
                      ? 'rounded-br-sm bg-navy-900 text-white'
                      : 'rounded-bl-sm bg-navy-50 text-charcoal-800'
                  }`}
                >
                  <p>{m.body}</p>
                  <p
                    className={`mt-1 text-[10px] ${
                      m.sender === 'customer' ? 'text-navy-300' : 'text-charcoal-400'
                    }`}
                  >
                    {formatDateTime(m.timestamp)}
                  </p>
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <form onSubmit={handleSend} className="flex gap-3 border-t border-navy-100 p-4">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type your message…"
              className="flex-1 rounded-lg border border-navy-200 px-4 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
            />
            <Button type="submit" variant="gold" size="md">
              <Send className="h-4 w-4" /> Send
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
