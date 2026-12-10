import React, { useEffect, useRef, useState } from 'react';
import { Bot, Clock, RefreshCw, Send, Sparkles, Wrench } from 'lucide-react';
import { ChatMessage, UserMode } from '../types';

interface ChatViewProps {
  mode: UserMode;
  messages: ChatMessage[];
  isDriveConnected: boolean;
  draftText: string;
  onClearDraft: () => void;
  onSendMessage: (text: string, actionType: 'coach' | 'app_edit') => Promise<void>;
  onRefreshChat: () => Promise<void>;
}

const QUICK_CHIPS = [
  { label: 'Machine is busy — swap?', type: 'coach' as const, text: 'The Chest Press machine is busy at S R Bristol Fit right now. Give me a quick alternate machine + starting weight!' },
  { label: 'Ate out — fix dinner', type: 'coach' as const, text: 'I ate a heavier lunch today outside. Adjust my dinner plan for tonight so I still hit protein without going over calories.' },
  { label: 'Build tomorrow now', type: 'coach' as const, text: 'Read my latest Google Drive logs and generate tomorrow’s workout & food plan right now!' },
  { label: 'Edit this app', type: 'app_edit' as const, text: 'App change request: ' },
];

export const ChatView: React.FC<ChatViewProps> = ({
  mode,
  messages,
  isDriveConnected,
  draftText,
  onClearDraft,
  onSendMessage,
  onRefreshChat,
}) => {
  const [input, setInput] = useState(draftText);
  const [actionType, setActionType] = useState<'coach' | 'app_edit'>('coach');
  const [sending, setSending] = useState(false);
  const [polling, setPolling] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (draftText) {
      setInput(draftText);
      onClearDraft();
    }
  }, [draftText, onClearDraft]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const hasPending = messages.some((m) => m.sender !== 'coach' && m.status === 'pending');

  // Auto-poll Google Drive every 5 seconds whenever waiting on Mac Antigravity reply
  useEffect(() => {
    if (!isDriveConnected || !hasPending) return;
    const id = window.setInterval(() => {
      onRefreshChat();
    }, 5000);
    return () => window.clearInterval(id);
  }, [isDriveConnected, hasPending, onRefreshChat]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setInput('');
    try {
      await onSendMessage(trimmed, actionType);
    } finally {
      setSending(false);
    }
  };

  const handleManualRefresh = async () => {
    setPolling(true);
    try {
      await onRefreshChat();
    } finally {
      setPolling(false);
    }
  };

  return (
    <>
      <section className="card hero-card">
        <div className="hero-badge-row">
          <span className="pill pill-accent">
            <Bot size={12} /> LIVE MAC ANTIGRAVITY BRIDGE
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleManualRefresh}
            style={{ padding: '4px 10px' }}
          >
            <RefreshCw size={12} className={polling ? 'spin' : ''} /> Check Replies
          </button>
        </div>
        <h2 className="hero-title" style={{ fontSize: 19 }}>
          Talk to Antigravity From Your Phone
        </h2>
        <p className="hero-subtitle" style={{ marginBottom: 0 }}>
          Messages save to your Google Drive and wake up Antigravity on your Mac — ask for instant gym/meal coaching OR request live changes to this app from anywhere.
        </p>
        {!isDriveConnected && (
          <div className="coach-note-box" style={{ marginTop: 10, borderLeftColor: 'var(--danger)' }}>
            Connect your Google Drive Bridge URL in <strong>Settings (gear icon)</strong> so messages reach your Mac live!
          </div>
        )}
      </section>

      {/* Quick Chips */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
            onClick={() => {
              setActionType(chip.type);
              setInput(chip.text);
            }}
          >
            {chip.type === 'app_edit' ? <Wrench size={12} /> : <Sparkles size={12} />}
            {chip.label}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <section className="chat-list">
        {messages.map((msg) => {
          const isCoach = msg.sender === 'coach';
          return (
            <div key={msg.id} className={`chat-bubble ${isCoach ? 'coach' : 'user'}`}>
              {!isCoach && msg.actionType === 'app_edit' && (
                <div style={{ fontSize: 10.5, fontWeight: 800, marginBottom: 4, opacity: 0.85 }}>
                  🛠 APP CHANGE REQUEST
                </div>
              )}
              <div>{msg.text}</div>
              <div className="chat-meta">
                <span>
                  {isCoach ? 'Antigravity Coach' : msg.sender === 'sahana' ? 'Sahana' : 'Akash'}
                </span>
                <span>·</span>
                <span>
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                {!isCoach && msg.status === 'pending' && (
                  <>
                    <span>·</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <Clock size={10} /> Waiting for Mac…
                    </span>
                  </>
                )}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </section>

      {/* Mode Toggle (Coach vs App Edit) + Input */}
      <form className="card" onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <button
            type="button"
            className={`btn btn-sm ${actionType === 'coach' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActionType('coach')}
          >
            <Sparkles size={13} /> Gym / Diet Coach
          </button>
          <button
            type="button"
            className={`btn btn-sm ${actionType === 'app_edit' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActionType('app_edit')}
          >
            <Wrench size={13} /> Modify App Code
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="text-input"
            placeholder={
              actionType === 'app_edit'
                ? 'Tell Antigravity what to change in this app…'
                : `Ask your trainer (${mode === 'sahana' ? 'Sahana · Veg' : 'Akash · Non-Veg'})…`
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={sending || !input.trim()}>
            <Send size={15} />
          </button>
        </div>
      </form>
    </>
  );
};
