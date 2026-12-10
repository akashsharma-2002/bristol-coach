import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CloudOff,
  Dumbbell,
  RefreshCw,
  Send,
  Sparkles,
  User,
  Wrench,
} from 'lucide-react';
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
  onOpenSettings: () => void;
}

const QUICK_PROMPTS = [
  "Give me today's stretching routine",
  'Why full body instead of splits?',
  "I'm feeling sore — lift or rest?",
  'I had a heavy lunch, fix dinner',
];

export const ChatView: React.FC<ChatViewProps> = ({
  mode,
  plan,
  messages,
  isDriveConnected,
  draftText,
  onClearDraft,
  onSendMessage,
  onRefreshChat,
  onOpenSettings,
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

  const submitText = async (rawText: string, type: 'coach' | 'app_edit') => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setInput('');
    try {
      await onSendMessage(trimmed, type);
    } finally {
      setSending(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitText(input, actionType);
  };

  return (
    <>
      <div className="rf-page-header">
        <div>
          <h1 className="rf-page-title">Your coach</h1>
          <p className="rf-page-sub" style={{ fontSize: 13.5 }}>
            Real AI trainer &amp; live Mac app editor via Google Drive.
          </p>
        </div>
        <button type="button" className="rf-btn-soft" onClick={onRefreshChat}>
          <RefreshCw size={13} /> Sync
        </button>
      </div>

      {/* Live Drive Connection Status Pill */}
      {isDriveConnected ? (
        <div
          className="rf-pill rf-pill-tint"
          style={{ alignSelf: 'flex-start', fontSize: 11.5 }}
        >
          <CheckCircle2 size={13} /> Connected to 1TB Google Drive (Home Mac ↔ Gym Phone Sync)
        </div>
      ) : (
        <button
          type="button"
          className="rf-card"
          onClick={onOpenSettings}
          style={{
            padding: '10px 13px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            textAlign: 'left',
            cursor: 'pointer',
            background: 'var(--danger-soft)',
            borderColor: 'var(--danger)',
            color: 'var(--danger)',
            fontSize: 12.5,
            fontWeight: 700,
          }}
        >
          <CloudOff size={16} style={{ flexShrink: 0 }} />
          <span>Instant coach works offline now — tap here to link 1TB Drive for Mac sync!</span>
        </button>
      )}

      {/* Mode Switch: Instant Coach vs Modify App on Mac */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          className={`btn btn-sm ${actionType === 'coach' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ flex: 1 }}
          onClick={() => setActionType('coach')}
        >
          <Sparkles size={13} /> Ask Real AI Coach
        </button>
        <button
          type="button"
          className={`btn btn-sm ${actionType === 'app_edit' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ flex: 1 }}
          onClick={() => setActionType('app_edit')}
        >
          <Wrench size={13} /> Edit App on Mac
        </button>
      </div>

      {/* Quick 1-Tap Prompt Pills */}
      <div className="rf-ex-strip">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            className="rf-ex-chip"
            onClick={() => submitText(q, 'coach')}
          >
            {q}
          </button>
        ))}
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
                    🛠 MAC APP UPDATE REQUEST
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
                      · <Clock size={10} /> Waiting for Mac Antigravity AI (auto-checks every 2 min)…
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

        {/* Embedded Today's Plan Summary Card */}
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
              <div style={{ fontWeight: 800, fontSize: 13.5 }}>{plan.focusTitle}</div>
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
                <strong
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '68%',
                  }}
                >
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
              ? 'Tell Antigravity what to change in this app…'
              : `Ask about ${mode === 'sahana' ? "Sahana's" : "Akash's"} workouts or food…`
          }
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          className="rf-send-circle"
          disabled={sending || !input.trim()}
          aria-label="Send"
        >
          <Send size={16} />
        </button>
      </form>
    </>
  );
};
