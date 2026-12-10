import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  HeartPulse,
  MapPin,
  Save,
  Sparkles,
  Timer,
} from 'lucide-react';
import { DailyLogEntry, DailyPlan, ExerciseItem, SetLog, UserMode } from '../types';
import { ExerciseMotionDemo } from './ExerciseMotionDemo';

interface WorkoutViewProps {
  mode: UserMode;
  plan: DailyPlan;
  todayLog: DailyLogEntry;
  onUpdateLog: (updated: DailyLogEntry, pushToCloud?: boolean) => void;
  onAskCoachAboutExercise: (exerciseName: string) => void;
}

function playRestDoneChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1174, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.32);
  } catch {
    // ignore audio restrictions
  }
}

function buildInitialSets(ex: ExerciseItem, existingSets?: SetLog[]): SetLog[] {
  const planSets =
    ex.setPlan && ex.setPlan.length > 0
      ? ex.setPlan
      : Array.from({ length: ex.sets }, (_, i) => ({
          setNumber: i + 1,
          targetReps: ex.reps,
          targetWeight: ex.targetWeight,
          restSec: ex.restSec,
        }));

  return planSets.map((target, idx) => {
    const prev = existingSets?.[idx];
    return {
      setNumber: target.setNumber,
      weight: prev?.weight ?? target.targetWeight,
      reps: prev?.reps ?? target.targetReps,
      done: Boolean(prev?.done),
      completedAt: prev?.completedAt,
    };
  });
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({
  mode,
  plan,
  todayLog,
  onUpdateLog,
  onAskCoachAboutExercise,
}) => {
  const [restTimer, setRestTimer] = useState<{
    left: number;
    total: number;
    label: string;
  } | null>(null);
  const [expandedExId, setExpandedExId] = useState<string | null>(plan.exercises[0]?.id ?? null);
  const [showNotToDo, setShowNotToDo] = useState<boolean>(false);

  useEffect(() => {
    setExpandedExId(plan.exercises[0]?.id ?? null);
  }, [mode, plan.dayNumber]);

  useEffect(() => {
    if (!restTimer) return;
    if (restTimer.left <= 0) {
      playRestDoneChime();
      setRestTimer(null);
      return;
    }
    const id = window.setInterval(() => {
      setRestTimer((prev) => {
        if (!prev) return null;
        if (prev.left <= 1) {
          playRestDoneChime();
          return null;
        }
        return { ...prev, left: prev.left - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restTimer]);

  const totalSetsPlanned = plan.exercises.reduce(
    (sum, ex) => sum + (ex.setPlan?.length || ex.sets),
    0
  );

  const totalSetsCompleted = plan.exercises.reduce((sum, ex) => {
    const log = todayLog.exerciseLogs[ex.id];
    if (log?.sets && log.sets.length > 0) {
      return sum + log.sets.filter((s) => s.done).length;
    }
    return sum + (log?.done ? ex.sets : 0);
  }, 0);

  const completedExercisesCount = plan.exercises.filter((ex) => {
    const log = todayLog.exerciseLogs[ex.id];
    if (log?.sets && log.sets.length > 0) {
      return log.sets.every((s) => s.done);
    }
    return Boolean(log?.done);
  }).length;

  const pct = totalSetsPlanned ? Math.round((totalSetsCompleted / totalSetsPlanned) * 100) : 0;
  const ringRadius = 27;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - pct / 100);

  const startRest = (seconds: number, label: string) => {
    setRestTimer({ left: seconds, total: seconds, label });
  };

  const handleToggleSetDone = (ex: ExerciseItem, setIdx: number) => {
    const existing = todayLog.exerciseLogs[ex.id];
    const currentSets = buildInitialSets(ex, existing?.sets);
    const targetSet = currentSets[setIdx];
    const nextDone = !targetSet.done;

    const updatedSets: SetLog[] = currentSets.map((s, idx) =>
      idx === setIdx
        ? {
            ...s,
            done: nextDone,
            completedAt: nextDone ? new Date().toISOString() : undefined,
          }
        : s
    );

    const doneCount = updatedSets.filter((s) => s.done).length;
    const allSetsDone = updatedSets.every((s) => s.done);
    const lastWeight =
      updatedSets
        .filter((s) => s.done)
        .map((s) => s.weight)
        .pop() || updatedSets[setIdx].weight;

    const nextExerciseLogs = {
      ...todayLog.exerciseLogs,
      [ex.id]: {
        exerciseId: ex.id,
        name: ex.name,
        completedSets: doneCount,
        weightUsed: lastWeight,
        sets: updatedSets,
        swapped: existing?.swapped ?? false,
        done: allSetsDone,
      },
    };

    const allWorkoutDone = plan.exercises.every((item) => nextExerciseLogs[item.id]?.done);

    onUpdateLog(
      {
        ...todayLog,
        exerciseLogs: nextExerciseLogs,
        workoutCompleted: allWorkoutDone,
        updatedAt: new Date().toISOString(),
      },
      true
    );

    if (nextDone) {
      const restSec = ex.setPlan?.[setIdx]?.restSec ?? ex.restSec;
      const isLastSet = setIdx === updatedSets.length - 1;
      startRest(
        restSec,
        isLastSet ? `Recover before next exercise` : `Rest before Set ${setIdx + 2}`
      );
    }
  };

  const handleEditSetField = (
    ex: ExerciseItem,
    setIdx: number,
    field: 'weight' | 'reps',
    value: string
  ) => {
    const existing = todayLog.exerciseLogs[ex.id];
    const currentSets = buildInitialSets(ex, existing?.sets);
    const updatedSets = currentSets.map((s, idx) =>
      idx === setIdx ? { ...s, [field]: value } : s
    );

    onUpdateLog(
      {
        ...todayLog,
        exerciseLogs: {
          ...todayLog.exerciseLogs,
          [ex.id]: {
            exerciseId: ex.id,
            name: ex.name,
            completedSets: updatedSets.filter((s) => s.done).length,
            weightUsed: updatedSets[setIdx].weight,
            sets: updatedSets,
            swapped: existing?.swapped ?? false,
            done: updatedSets.every((s) => s.done),
          },
        },
        updatedAt: new Date().toISOString(),
      },
      false
    );
  };

  const handleToggleWholeExercise = (ex: ExerciseItem) => {
    const existing = todayLog.exerciseLogs[ex.id];
    const currentSets = buildInitialSets(ex, existing?.sets);
    const allAlreadyDone = currentSets.every((s) => s.done);
    const nextDone = !allAlreadyDone;

    const updatedSets = currentSets.map((s) => ({
      ...s,
      done: nextDone,
      completedAt: nextDone ? new Date().toISOString() : undefined,
    }));

    const nextExerciseLogs = {
      ...todayLog.exerciseLogs,
      [ex.id]: {
        exerciseId: ex.id,
        name: ex.name,
        completedSets: nextDone ? updatedSets.length : 0,
        weightUsed: updatedSets[updatedSets.length - 1]?.weight || ex.targetWeight,
        sets: updatedSets,
        swapped: existing?.swapped ?? false,
        done: nextDone,
      },
    };

    onUpdateLog(
      {
        ...todayLog,
        exerciseLogs: nextExerciseLogs,
        workoutCompleted: plan.exercises.every((item) => nextExerciseLogs[item.id]?.done),
        updatedAt: new Date().toISOString(),
      },
      true
    );

    if (nextDone) {
      startRest(ex.restSec, 'Exercise complete · rest before next station');
    }
  };

  const toggleSwapped = (ex: ExerciseItem) => {
    const existing = todayLog.exerciseLogs[ex.id];
    const currentSets = buildInitialSets(ex, existing?.sets);
    onUpdateLog(
      {
        ...todayLog,
        exerciseLogs: {
          ...todayLog.exerciseLogs,
          [ex.id]: {
            exerciseId: ex.id,
            name: ex.name,
            completedSets: currentSets.filter((s) => s.done).length,
            weightUsed: existing?.weightUsed || ex.targetWeight,
            sets: currentSets,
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
      {/* Live Real-Time Rest Countdown Banner */}
      {restTimer && (
        <div className="timer-banner">
          <div className="timer-banner-top">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, opacity: 0.85 }}>
                <Timer size={14} />
                <span>{restTimer.label}</span>
              </div>
              <div className="timer-digits">{formatTimer(restTimer.left)}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="timer-chip-btn"
                onClick={() =>
                  setRestTimer((prev) =>
                    prev ? { ...prev, left: Math.max(5, prev.left - 15) } : null
                  )
                }
              >
                -15s
              </button>
              <button
                type="button"
                className="timer-chip-btn"
                onClick={() =>
                  setRestTimer((prev) =>
                    prev ? { ...prev, left: prev.left + 15, total: prev.total + 15 } : null
                  )
                }
              >
                +15s
              </button>
              <button
                type="button"
                className="timer-chip-btn"
                onClick={() => setRestTimer(null)}
              >
                Skip
              </button>
            </div>
          </div>
          <div style={{ height: 4, borderRadius: 999, background: 'rgba(0,0,0,0.18)', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${Math.round((restTimer.left / restTimer.total) * 100)}%`,
                background: 'currentColor',
                transition: 'width 900ms linear',
              }}
            />
          </div>
        </div>
      )}

      {/* Hero Today Plan Card + Progress Ring + 7-Day Beginner Roadmap */}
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

        <div className="hero-top-grid">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="hero-title">{plan.focusTitle}</h2>
            <p className="hero-subtitle" style={{ marginBottom: 0 }}>
              {plan.focusSubtitle}
            </p>
          </div>

          {/* Crisp Circular Progress Ring */}
          <div className="progress-ring-wrap" title={`${pct}% sets complete`}>
            <svg width="68" height="68" viewBox="0 0 68 68">
              <circle
                cx="34"
                cy="34"
                r={ringRadius}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="6"
              />
              <circle
                cx="34"
                cy="34"
                r={ringRadius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 34 34)"
                style={{ transition: 'stroke-dashoffset 320ms ease' }}
              />
            </svg>
            <span className="progress-ring-label">{pct}%</span>
          </div>
        </div>

        <div className="stat-grid" style={{ marginTop: 12 }}>
          <div className="stat-tile">
            <span className="stat-label">Sets Done</span>
            <span className="stat-value">
              {totalSetsCompleted}/{totalSetsPlanned}
            </span>
            <span className="stat-sub">Auto-saved</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Workouts</span>
            <span className="stat-value">
              {completedExercisesCount}/{plan.exercises.length}
            </span>
            <span className="stat-sub">Stations</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Next Plan</span>
            <span className="stat-value">Day {plan.dayNumber + 1}</span>
            <span className="stat-sub">10 PM IST</span>
          </div>
        </div>

        {/* 7-Day Progressive Beginner Roadmap */}
        {plan.weekRoadmap && plan.weekRoadmap.length > 0 && (
          <div className="roadmap-strip" aria-label="7-Day Progression Roadmap">
            {plan.weekRoadmap.map((item) => (
              <div
                key={item.day}
                className={`roadmap-day ${
                  item.status === 'today'
                    ? 'is-today'
                    : item.status === 'done'
                    ? 'is-done'
                    : ''
                }`}
                title={`Day ${item.day}: ${item.title}`}
              >
                <span className="roadmap-day-num">D{item.day}</span>
                <span className="roadmap-day-tag">
                  {item.status === 'done' ? '✓' : item.shortTag}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="coach-note-box" style={{ marginTop: 12 }}>
          {plan.coachNote}
        </div>
      </section>

      {/* Beginner Safety: What NOT To Do (Collapsible for clean focus) */}
      <section className="card">
        <div className="section-header" style={{ marginBottom: showNotToDo ? 10 : 0 }}>
          <h3 className="section-title">
            <AlertTriangle size={16} color="var(--danger)" />
            Day {plan.dayNumber} Form &amp; Safety Rules
          </h3>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowNotToDo((v) => !v)}
          >
            {showNotToDo ? 'Hide' : 'View 4 rules'}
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

      {/* Guided Exercise Cards with 6s Animated Form Demos & Real-Time Set-by-Set Logger */}
      <div className="section-header" style={{ marginBottom: -4, paddingInline: 2 }}>
        <h3 className="section-title">
          {mode === 'sahana' ? 'Your Guided Toning Flow' : 'S R Bristol Fit · Floor Stations'}
        </h3>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Mark each set ✓</span>
      </div>

      {plan.exercises.map((ex, index) => {
        const log = todayLog.exerciseLogs[ex.id];
        const sets = buildInitialSets(ex, log?.sets);
        const doneSetsCount = sets.filter((s) => s.done).length;
        const isAllDone = sets.length > 0 && sets.every((s) => s.done);
        const isExpanded = expandedExId === ex.id;
        const isSwapped = Boolean(log?.swapped);

        return (
          <article key={ex.id} className={`card exercise-card ${isAllDone ? 'is-done' : ''}`}>
            {/* Card Header */}
            <div className="exercise-top">
              <button
                type="button"
                className={`exercise-check ${isAllDone ? 'checked' : ''}`}
                onClick={() => handleToggleWholeExercise(ex)}
                aria-label={`Mark all sets of ${ex.name} done`}
              >
                <Check size={15} strokeWidth={3} />
              </button>

              <div
                style={{ flex: 1, cursor: 'pointer' }}
                onClick={() => setExpandedExId(isExpanded ? null : ex.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
                  <span className="pill pill-secondary" style={{ fontSize: 10 }}>
                    <MapPin size={10} /> {ex.zone}
                  </span>
                  <span className="pill pill-accent mono" style={{ fontSize: 10 }}>
                    {doneSetsCount}/{sets.length} SETS
                  </span>
                  {isSwapped && (
                    <span className="pill pill-danger" style={{ fontSize: 10 }}>
                      Swapped
                    </span>
                  )}
                </div>
                <h4 className="exercise-name">
                  {index + 1}. {isSwapped ? ex.swapOption : ex.name}
                </h4>
                <div className="exercise-meta">
                  <span>{ex.sets} × {ex.reps}</span>
                  <span>·</span>
                  <span>Lift: {ex.targetWeight}</span>
                  <span>·</span>
                  <span>Rest: {ex.restSec}s</span>
                </div>
              </div>

              <button
                type="button"
                className="icon-btn"
                style={{ width: 30, height: 30 }}
                onClick={() => setExpandedExId(isExpanded ? null : ex.id)}
                aria-label={isExpanded ? 'Collapse workout' : 'Expand workout'}
              >
                {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
            </div>

            {/* Clean Real-Athlete Animated Form Demo */}
            <ExerciseMotionDemo
              motionType={ex.motionType || 'chest_press'}
              exerciseName={ex.name}
              muscleGroup={ex.muscleGroup || ex.zone}
              tempoLabel={ex.tempoLabel || '1s LIFT · 2s LOWER'}
              compact={!isExpanded}
            />

            {/* Expanded Set-by-Set Real Trainer View */}
            {isExpanded && (
              <>
                <div className="set-list">
                  {sets.map((s, sIdx) => {
                    const targetMeta = ex.setPlan?.[sIdx];
                    const restSec = targetMeta?.restSec ?? ex.restSec;
                    return (
                      <div key={s.setNumber} className={`set-row ${s.done ? 'is-done' : ''}`}>
                        <div className="set-row-main">
                          <div className="set-num-badge">S{s.setNumber}</div>

                          <div className="set-input-wrap">
                            <span className="set-mini-label">Lift (kg)</span>
                            <input
                              type="text"
                              className="set-input"
                              value={s.weight}
                              onChange={(e) =>
                                handleEditSetField(ex, sIdx, 'weight', e.target.value)
                              }
                            />
                          </div>

                          <div className="set-input-wrap">
                            <span className="set-mini-label">Reps</span>
                            <input
                              type="text"
                              className="set-input"
                              value={s.reps}
                              onChange={(e) =>
                                handleEditSetField(ex, sIdx, 'reps', e.target.value)
                              }
                            />
                          </div>

                          <button
                            type="button"
                            className={`set-done-btn ${s.done ? 'is-done' : ''}`}
                            onClick={() => handleToggleSetDone(ex, sIdx)}
                          >
                            <Check size={14} strokeWidth={3} />
                            <span>{s.done ? 'Done' : 'Mark'}</span>
                          </button>
                        </div>

                        <div className="set-cue-line">
                          <span>{targetMeta?.trainerCue || ex.formCue}</span>
                          <span className="mono" style={{ flexShrink: 0, fontWeight: 700 }}>
                            ⏱ {restSec}s
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="cue-box">
                  <div className="cue-good">
                    <strong>Trainer Form Cue:</strong> {ex.formCue}
                  </div>
                  <div className="cue-avoid">
                    <strong>Avoid:</strong> {ex.avoidCue}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    <strong>Busy Machine Swap:</strong> {ex.swapOption}
                  </div>
                </div>

                <div className="exercise-controls">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => startRest(ex.restSec, `Manual rest · ${ex.name}`)}
                  >
                    <Timer size={13} /> Rest {ex.restSec}s
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => toggleSwapped(ex)}
                  >
                    <ArrowLeftRight size={13} /> {isSwapped ? 'Original' : 'Swap Machine'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onAskCoachAboutExercise(ex.name)}
                  >
                    <Sparkles size={13} /> Ask Trainer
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

      {/* End-of-Session Check-in (Feeds Tonight's Day 3 Automation!) */}
      <section className="card">
        <div className="section-header">
          <h3 className="section-title">Daily Check-In → Builds Day {plan.dayNumber + 1}</h3>
        </div>

        <div className="form-field" style={{ marginBottom: 12 }}>
          <label className="form-label">
            Overall Effort Today (RPE: <span className="mono">{todayLog.rpe}/10</span>)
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
          <label className="form-label">Notes for Tonight&apos;s Trainer Automation</label>
          <textarea
            className="text-area"
            rows={2}
            placeholder="e.g. Chest press 20kg felt smooth, ready to bump weight next push day..."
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
          <Save size={15} /> Save Day {plan.dayNumber} Progress to Google Drive
        </button>
      </section>
    </>
  );
};
