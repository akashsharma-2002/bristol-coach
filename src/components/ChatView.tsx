import React, { useEffect, useRef, useState } from 'react';
import { Clock, Dumbbell, RefreshCw, Send, Sparkles, User, Wrench } from 'lucide-react';
import { ChatMessage, DailyPlan, UserMode } from '../types';

interface ChatViewProps {
  mode: UserMode;
  plan: DailyPlan;
  messages: ChatMessage[];
  isDriveConnected: boolean;
  draftText: string;
  onClearDraft: () => void;
  onSendMessage: (text: string, actionType: 'coach' | 'app_edit') => Promise<void>;
  onRefreshChat: () => Promise<void>;
}

export const ChatView: React.FC<ChatViewProps> = ({
  mode,
  plan,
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

  return (
    <>
      <div className="rf-page-header">
        <div>
          <h1 className="rf-page-title">Your coach</h1>
          <p className="rf-page-sub" style={{ fontSize: 13.5 }}>
            Ask about workouts, food, or app changes.
          </p>
        </div>
        <button type="button" className="rf-btn-soft" onClick={onRefreshChat}>
          <RefreshCw size={13} /> Sync
        </button>
      </div>

      {/* Mode Switch: Coach vs Modify App */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          className={`btn btn-sm ${actionType === 'coach' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ flex: 1 }}
          onClick={() => setActionType('coach')}
        >
          <Sparkles size={13} /> Gym / Food Coach
        </button>
        <button
          type="button"
          className={`btn btn-sm ${actionType === 'app_edit' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ flex: 1 }}
          onClick={() => setActionType('app_edit')}
        >
          <Wrench size={13} /> Modify App Code
        </button>
      </div>

      {/* Chat Thread */}
      <section className="rf-chat-list">
        {messages.map((msg) => {
          const isCoach = msg.sender === 'coach';
          return (
            <div key={msg.id} className={`rf-bubble-wrap ${isCoach ? 'coach' : 'user'}`}>
              {isCoach && (
                <div className="rf-avatar">
                  <Dumbbell size={15} />
                </div>
              )}

              <div className={`rf-bubble ${isCoach ? 'coach' : 'user'}`}>
                {!isCoach && msg.actionType === 'app_edit' && (
                  <div style={{ fontSize: 10.5, fontWeight: 800, marginBottom: 3 }}>
                    🛠 APP UPDATE REQUEST
                  </div>
                )}
                <div>{msg.text}</div>
                <div
                  style={{
                    fontSize: 10.5,
                    opacity: 0.65,
                    marginTop: 4,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <span>
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {!isCoach && msg.status === 'pending' && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      · <Clock size={10} /> Synced to Drive · waiting for Mac
                    </span>
                  )}
                </div>
              </div>

              {!isCoach && (
                <div className="rf-avatar user-av">
                  <User size={15} />
                </div>
              )}
            </div>
          );
        })}

        {/* Embedded Today's Plan Card in Coach Thread (Matches RepFuel Screenshot!) */}
        <div
          className="rf-card"
          style={{
            background: 'var(--bg-tint)',
            borderColor: 'var(--border-strong)',
            marginLeft: 40,
            padding: 13,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Dumbbell size={16} color="var(--brand-dark)" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 13.5 }}>
                {plan.focusTitle}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                {plan.exercises.length} exercises · ~{plan.estimatedMinutes} min
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {plan.exercises.slice(0, 3).map((ex) => (
              <div
                key={ex.id}
                style={{
                  background: 'var(--bg-card)',
                  borderRadius: 12,
                  padding: '7px 10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12.5,
                }}
              >
                <strong style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '68%' }}>
                  {ex.name}
                </strong>
                <span className="mono" style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                  {ex.sets} × {ex.reps}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div ref={endRef} />
      </section>

      {/* Clean Rounded Pill Input Bar */}
      <form className="rf-chat-input-bar" onSubmit={handleSend}>
        <input
          type="text"
          className="rf-chat-input"
          placeholder={
            actionType === 'app_edit'
              ? 'Tell Antigravity what to update in this app…'
              : `Ask about ${mode === 'sahana' ? "Sahana's" : "Akash's"} workouts or food…`
          }
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="rf-send-circle" disabled={sending || !input.trim()} aria-label="Send">
          <Send size={16} />
        </button>
      </form>
    </>
  );
};
