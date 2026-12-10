import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Clock,
  Flame,
  HeartPulse,
  MapPin,
  Save,
  Sparkles,
  Timer,
} from 'lucide-react';
import { DailyLogEntry, DailyPlan, UserMode } from '../types';

interface WorkoutViewProps {
  mode: UserMode;
  plan: DailyPlan;
  todayLog: DailyLogEntry;
  onUpdateLog: (updated: DailyLogEntry, pushToCloud?: boolean) => void;
  onAskCoachAboutExercise: (exerciseName: string) => void;
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({
  mode,
  plan,
  todayLog,
  onUpdateLog,
  onAskCoachAboutExercise,
}) => {
  const [restSecondsLeft, setRestSecondsLeft] = useState<number | null>(null);
  const [expandedExId, setExpandedExId] = useState<string | null>(plan.exercises[0]?.id ?? null);
  const [showNotToDo, setShowNotToDo] = useState<boolean>(true);

  useEffect(() => {
    if (restSecondsLeft === null) return;
    if (restSecondsLeft <= 0) {
      setRestSecondsLeft(null);
      return;
    }
    const id = window.setInterval(() => {
      setRestSecondsLeft((prev) => (prev !== null && prev > 1 ? prev - 1 : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [restSecondsLeft]);

  const completedCount = plan.exercises.filter((ex) => todayLog.exerciseLogs[ex.id]?.done).length;
  const pct = plan.exercises.length ? Math.round((completedCount / plan.exercises.length) * 100) : 0;

  const toggleExerciseDone = (exId: string, name: string, sets: number, restSec: number) => {
    const existing = todayLog.exerciseLogs[exId];
    const nextDone = !existing?.done;
    const nextLogs = {
      ...todayLog.exerciseLogs,
      [exId]: {
        exerciseId: exId,
        name,
        completedSets: nextDone ? sets : 0,
        weightUsed: existing?.weightUsed || '',
        swapped: existing?.swapped || false,
        done: nextDone,
      },
    };
    const allDone = plan.exercises.every((ex) => nextLogs[ex.id]?.done);
    onUpdateLog(
      {
        ...todayLog,
        exerciseLogs: nextLogs,
        workoutCompleted: allDone,
        updatedAt: new Date().toISOString(),
      },
      true
    );
    if (nextDone) {
      setRestSecondsLeft(restSec);
    }
  };

  const updateWeight = (exId: string, name: string, sets: number, weightUsed: string) => {
    const existing = todayLog.exerciseLogs[exId];
    onUpdateLog(
      {
        ...todayLog,
        exerciseLogs: {
          ...todayLog.exerciseLogs,
          [exId]: {
            exerciseId: exId,
            name,
            completedSets: existing?.completedSets ?? 0,
            weightUsed,
            swapped: existing?.swapped ?? false,
            done: existing?.done ?? false,
          },
        },
        updatedAt: new Date().toISOString(),
      },
      false
    );
  };

  const toggleSwapped = (exId: string, name: string) => {
    const existing = todayLog.exerciseLogs[exId];
    onUpdateLog(
      {
        ...todayLog,
        exerciseLogs: {
          ...todayLog.exerciseLogs,
          [exId]: {
            exerciseId: exId,
            name,
            completedSets: existing?.completedSets ?? 0,
            weightUsed: existing?.weightUsed ?? '',
            swapped: !existing?.swapped,
            done: existing?.done ?? false,
          },
        },
        updatedAt: new Date().toISOString(),
      },
      true
    );
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <>
      {restSecondsLeft !== null && (
        <div className="timer-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Timer size={18} />
            <span>Rest Timer</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="timer-digits">{formatTimer(restSecondsLeft)}</span>
            <button
              type="button"
              onClick={() => setRestSecondsLeft(null)}
              style={{
                border: 'none',
                background: 'rgba(0,0,0,0.18)',
                color: 'inherit',
                borderRadius: 999,
                padding: '4px 10px',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Hero Today Plan Card */}
      <section className="card hero-card">
        <div className="hero-badge-row">
          <span className="pill pill-accent">
            <Flame size={12} />
            DAY {plan.dayNumber} · {plan.date}
          </span>
          <span className="pill pill-secondary">
            <Clock size={12} /> ~{plan.estimatedMinutes} min
          </span>
        </div>

        <h2 className="hero-title">{plan.focusTitle}</h2>
        <p className="hero-subtitle">{plan.focusSubtitle}</p>

        <div className="coach-note-box">{plan.coachNote}</div>

        <div style={{ marginTop: 14 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 12,
              marginBottom: 6,
              fontWeight: 700,
            }}
          >
            <span>Today&apos;s Completion</span>
            <span className="mono">
              {completedCount}/{plan.exercises.length} · {pct}%
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </section>

      {/* Beginner Safety: What NOT To Do */}
      <section className="card">
        <div className="section-header" style={{ marginBottom: showNotToDo ? 10 : 0 }}>
          <h3 className="section-title">
            <AlertTriangle size={16} color="var(--danger)" />
            What NOT to Do Today
          </h3>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowNotToDo((v) => !v)}
          >
            {showNotToDo ? 'Hide' : 'Show'}
          </button>
        </div>
        {showNotToDo && (
          <ul className="bullet-list">
            {plan.whatNotToDo.map((rule, idx) => (
              <li key={idx} className="bullet-item">
                <span style={{ color: 'var(--danger)', fontWeight: 800 }}>✕</span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Exercise Checklist */}
      <div className="section-header" style={{ marginBottom: -4, paddingInline: 2 }}>
        <h3 className="section-title">
          {mode === 'sahana' ? 'Your Guided Flow' : 'Floor Sequence · S R Bristol Fit'}
        </h3>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Tap card for form cues</span>
      </div>

      {plan.exercises.map((ex, index) => {
        const log = todayLog.exerciseLogs[ex.id];
        const isDone = Boolean(log?.done);
        const isExpanded = expandedExId === ex.id;
        const isSwapped = Boolean(log?.swapped);

        return (
          <article key={ex.id} className={`card exercise-card ${isDone ? 'is-done' : ''}`}>
            <div className="exercise-top">
              <button
                type="button"
                className={`exercise-check ${isDone ? 'checked' : ''}`}
                onClick={() => toggleExerciseDone(ex.id, ex.name, ex.sets, ex.restSec)}
                aria-label={`Mark ${ex.name} done`}
              >
                <Check size={15} strokeWidth={3} />
              </button>

              <div
                style={{ flex: 1, cursor: 'pointer' }}
                onClick={() => setExpandedExId(isExpanded ? null : ex.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <span className="pill pill-secondary" style={{ fontSize: 10 }}>
                    <MapPin size={10} /> {ex.zone}
                  </span>
                  {isSwapped && (
                    <span className="pill pill-accent" style={{ fontSize: 10 }}>
                      Swapped
                    </span>
                  )}
                </div>
                <h4 className="exercise-name">
                  {index + 1}. {isSwapped ? ex.swapOption : ex.name}
                </h4>
                <div className="exercise-meta">
                  <span>
                    {ex.sets} sets × {ex.reps}
                  </span>
                  <span>·</span>
                  <span>Target: {ex.targetWeight}</span>
                </div>
              </div>
            </div>

            {isExpanded && (
              <>
                <div className="cue-box">
                  <div className="cue-good">
                    <strong>Form Cue:</strong> {ex.formCue}
                  </div>
                  <div className="cue-avoid">
                    <strong>Avoid:</strong> {ex.avoidCue}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    <strong>Busy Machine Swap:</strong> {ex.swapOption}
                  </div>
                </div>

                <div className="exercise-controls">
                  <input
                    type="text"
                    className="weight-input"
                    placeholder={`Weight used (e.g. ${ex.targetWeight})`}
                    value={log?.weightUsed || ''}
                    onChange={(e) => updateWeight(ex.id, ex.name, ex.sets, e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setRestSecondsLeft(ex.restSec)}
                    title="Start rest timer"
                  >
                    <Timer size={13} /> {ex.restSec}s
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => toggleSwapped(ex.id, ex.name)}
                    title="Swap to backup exercise"
                  >
                    <ArrowLeftRight size={13} /> Swap
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onAskCoachAboutExercise(ex.name)}
                    title="Ask coach about this machine"
                  >
                    <Sparkles size={13} /> Ask
                  </button>
                </div>
              </>
            )}
          </article>
        );
      })}

      {/* S R Bristol Fit Recovery Tip */}
      <section className="card">
        <div className="section-header">
          <h3 className="section-title">
            <HeartPulse size={16} color="var(--accent-secondary)" />
            {plan.recoveryTip.title}
          </h3>
        </div>
        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: 'var(--text-secondary)' }}>
          {plan.recoveryTip.recommendation}
        </p>
      </section>

      {/* End-of-Session Check-in (Feeds Nightly Automation!) */}
      <section className="card">
        <div className="section-header">
          <h3 className="section-title">Daily Check-In → Feeds Tomorrow&apos;s Plan</h3>
        </div>

        <div className="form-field" style={{ marginBottom: 12 }}>
          <label className="form-label">
            How hard did today feel? (RPE: <span className="mono">{todayLog.rpe}/10</span>)
          </label>
          <input
            type="range"
            min={1}
            max={10}
            value={todayLog.rpe}
            onChange={(e) =>
              onUpdateLog(
                { ...todayLog, rpe: Number(e.target.value), updatedAt: new Date().toISOString() },
                false
              )
            }
            style={{ width: '100%', accentColor: 'var(--accent)' }}
          />
        </div>

        <div className="form-field" style={{ marginBottom: 12 }}>
          <label className="form-label">Muscle Soreness Level</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {(['none', 'mild', 'moderate', 'high'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`btn btn-sm ${todayLog.soreness === lvl ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() =>
                  onUpdateLog(
                    { ...todayLog, soreness: lvl, updatedAt: new Date().toISOString() },
                    false
                  )
                }
                style={{ textTransform: 'capitalize' }}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field" style={{ marginBottom: 12 }}>
          <label className="form-label">Notes for Tonight&apos;s AI Trainer Automation</label>
          <textarea
            className="text-area"
            rows={2}
            placeholder="e.g. Chest press 15kg felt easy, knees felt great, slightly tired after work..."
            value={todayLog.notes}
            onChange={(e) =>
              onUpdateLog(
                { ...todayLog, notes: e.target.value, updatedAt: new Date().toISOString() },
                false
              )
            }
          />
        </div>

        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={() =>
            onUpdateLog({ ...todayLog, updatedAt: new Date().toISOString() }, true)
          }
        >
          <Save size={15} /> Save Today&apos;s Progress to Google Drive
        </button>
      </section>
    </>
  );
};
