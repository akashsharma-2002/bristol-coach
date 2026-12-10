import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Save,
  Target,
  Timer,
  User,
} from 'lucide-react';
import { DailyLogEntry, DailyPlan, ExerciseItem, SetLog, UserMode } from '../types';
import { ExerciseMotionDemo } from './ExerciseMotionDemo';
import { MuscleDiagram } from './MuscleDiagram';

interface WorkoutViewProps {
  mode: UserMode;
  plan: DailyPlan;
  todayLog: DailyLogEntry;
  onSelectMode: (mode: UserMode) => void;
  onUpdateLog: (updated: DailyLogEntry, pushToCloud?: boolean) => void;
  onAskCoachAboutExercise: (exerciseName: string) => void;
}

function playRestChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1174, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {
    // ignore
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

function splitFormSteps(formCue: string, avoidCue: string): [string, string, string] {
  const parts = formCue
    .split(/\. |; /)
    .map((s) => s.trim().replace(/\.$/, ''))
    .filter(Boolean);
  const s1 = parts[0] || formCue;
  const s2 = parts[1] || 'Move smoothly with controlled 2-second return';
  const s3 = avoidCue.replace(/^Don't /i, 'Avoid ').replace(/^Never /i, 'Avoid ');
  return [s1, s2, s3];
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({
  mode,
  plan,
  todayLog,
  onSelectMode,
  onUpdateLog,
  onAskCoachAboutExercise,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [learnOpen, setLearnOpen] = useState(true);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const [restTimer, setRestTimer] = useState<{ left: number; total: number; label: string } | null>(
    null
  );

  // Reset active exercise to first incomplete when switching Akash <-> Sahana
  useEffect(() => {
    const firstPending = plan.exercises.findIndex((ex) => !todayLog.exerciseLogs[ex.id]?.done);
    setActiveIndex(firstPending >= 0 ? firstPending : 0);
  }, [mode, plan.dayNumber]);

  useEffect(() => {
    if (!restTimer) return;
    if (restTimer.left <= 0) {
      playRestChime();
      setRestTimer(null);
      return;
    }
    const id = window.setInterval(() => {
      setRestTimer((prev) => {
        if (!prev) return null;
        if (prev.left <= 1) {
          playRestChime();
          return null;
        }
        return { ...prev, left: prev.left - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restTimer]);

  const exercises = plan.exercises;
  const activeEx = exercises[Math.min(activeIndex, Math.max(0, exercises.length - 1))];
  const completedCount = exercises.filter((ex) => {
    const log = todayLog.exerciseLogs[ex.id];
    if (log?.sets && log.sets.length > 0) return log.sets.every((s) => s.done);
    return Boolean(log?.done);
  }).length;

  const ringRadius = 27;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringPct = exercises.length ? completedCount / exercises.length : 0;
  const ringOffset = ringCirc * (1 - ringPct);

  const activeLog = activeEx ? todayLog.exerciseLogs[activeEx.id] : undefined;
  const activeSets = activeEx ? buildInitialSets(activeEx, activeLog?.sets) : [];
  const nextSetIdx = activeSets.findIndex((s) => !s.done);
  const currentSetIdx = nextSetIdx >= 0 ? nextSetIdx : Math.max(0, activeSets.length - 1);
  const currentSet = activeSets[currentSetIdx];
  const isAllSetsDone = activeSets.length > 0 && activeSets.every((s) => s.done);
  const isSwapped = Boolean(activeLog?.swapped);

  const commitSetUpdate = (ex: ExerciseItem, updatedSets: SetLog[], pushToCloud: boolean) => {
    const existing = todayLog.exerciseLogs[ex.id];
    const doneCount = updatedSets.filter((s) => s.done).length;
    const allDone = updatedSets.every((s) => s.done);
    const lastWeight =
      updatedSets
        .filter((s) => s.done)
        .map((s) => s.weight)
        .pop() || updatedSets[0]?.weight || ex.targetWeight;

    const nextExerciseLogs = {
      ...todayLog.exerciseLogs,
      [ex.id]: {
        exerciseId: ex.id,
        name: ex.name,
        completedSets: doneCount,
        weightUsed: lastWeight,
        sets: updatedSets,
        swapped: existing?.swapped ?? false,
        done: allDone,
      },
    };

    onUpdateLog(
      {
        ...todayLog,
        exerciseLogs: nextExerciseLogs,
        workoutCompleted: exercises.every((item) => nextExerciseLogs[item.id]?.done),
        updatedAt: new Date().toISOString(),
      },
      pushToCloud
    );
  };

  const handleToggleSetCircle = (setIdx: number) => {
    if (!activeEx) return;
    const nextDone = !activeSets[setIdx].done;
    const updated = activeSets.map((s, idx) =>
      idx === setIdx
        ? { ...s, done: nextDone, completedAt: nextDone ? new Date().toISOString() : undefined }
        : s
    );
    commitSetUpdate(activeEx, updated, true);
    if (nextDone) {
      const restSec = activeEx.setPlan?.[setIdx]?.restSec ?? activeEx.restSec;
      setRestTimer({
        left: restSec,
        total: restSec,
        label:
          setIdx === updated.length - 1
            ? 'Exercise complete · Rest before next station'
            : `Rest before Set ${setIdx + 2}`,
      });
    }
  };

  const handleCompleteNextSet = () => {
    if (!activeEx) return;
    if (isAllSetsDone) {
      if (activeIndex < exercises.length - 1) {
        setActiveIndex((i) => i + 1);
      } else {
        setCheckinOpen(true);
      }
      return;
    }
    handleToggleSetCircle(currentSetIdx);
  };

  const handleEditCurrentSet = (field: 'weight' | 'reps', value: string) => {
    if (!activeEx) return;
    const updated = activeSets.map((s, idx) =>
      idx === currentSetIdx ? { ...s, [field]: value } : s
    );
    commitSetUpdate(activeEx, updated, false);
  };

  const handleSwapMachine = () => {
    if (!activeEx) return;
    const existing = todayLog.exerciseLogs[activeEx.id];
    onUpdateLog(
      {
        ...todayLog,
        exerciseLogs: {
          ...todayLog.exerciseLogs,
          [activeEx.id]: {
            exerciseId: activeEx.id,
            name: activeEx.name,
            completedSets: activeSets.filter((s) => s.done).length,
            weightUsed: existing?.weightUsed || activeEx.targetWeight,
            sets: activeSets,
            swapped: !existing?.swapped,
            done: existing?.done ?? false,
          },
        },
        updatedAt: new Date().toISOString(),
      },
      true
    );
  };

  const formatTimer = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  if (!activeEx) return null;
  const steps = splitFormSteps(activeEx.formCue, activeEx.avoidCue);
  const activeRestSec = activeEx.setPlan?.[currentSetIdx]?.restSec ?? activeEx.restSec;

  return (
    <>
      {/* Live Rest Countdown Banner */}
      {restTimer && (
        <div className="rf-timer-bar">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div>
              <div style={{ fontSize: 11, opacity: 0.85, display: 'flex', alignItems: 'center', gap: 5 }}>
                <Timer size={13} /> {restTimer.label}
              </div>
              <div className="mono" style={{ fontSize: 22, fontWeight: 800 }}>
                {formatTimer(restTimer.left)}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="rf-timer-chip"
                onClick={() =>
                  setRestTimer((p) => (p ? { ...p, left: Math.max(5, p.left - 15) } : null))
                }
              >
                -15s
              </button>
              <button
                type="button"
                className="rf-timer-chip"
                onClick={() =>
                  setRestTimer((p) => (p ? { ...p, left: p.left + 15, total: p.total + 15 } : null))
                }
              >
                +15s
              </button>
              <button type="button" className="rf-timer-chip" onClick={() => setRestTimer(null)}>
                Skip
              </button>
            </div>
          </div>
          <div style={{ height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${Math.round((restTimer.left / restTimer.total) * 100)}%`,
                background: 'var(--accent)',
                transition: 'width 900ms linear',
              }}
            />
          </div>
        </div>
      )}

      {/* Clean RepFuel Page Header + Circular "2 of 7" Ring */}
      <div className="rf-page-header">
        <div>
          <h1 className="rf-page-title">Today&apos;s workout</h1>
          <p className="rf-page-sub">
            {plan.focusTitle.replace(/^Day \d+:\s*/i, '')} • Day {plan.dayNumber}
          </p>
        </div>

        <div className="rf-ring-wrap" title={`${completedCount} of ${exercises.length} exercises completed`}>
          <svg width="68" height="68" viewBox="0 0 68 68">
            <circle cx="34" cy="34" r={ringRadius} fill="none" stroke="var(--border-subtle)" strokeWidth="6" />
            <circle
              cx="34"
              cy="34"
              r={ringRadius}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={ringCirc}
              strokeDashoffset={ringOffset}
              transform="rotate(-90 34 34)"
              style={{ transition: 'stroke-dashoffset 300ms ease' }}
            />
          </svg>
          <span className="rf-ring-text">
            {completedCount} of {exercises.length}
          </span>
        </div>
      </div>

      {/* Iconic Segmented [ Akash | Sahana ] Switcher Pill */}
      <div className="rf-mode-switcher" role="tablist" aria-label="Switch profile">
        <button
          type="button"
          className={`rf-mode-btn ${mode === 'akash' ? 'active' : ''}`}
          onClick={() => onSelectMode('akash')}
        >
          <User size={15} /> Akash
        </button>
        <button
          type="button"
          className={`rf-mode-btn ${mode === 'sahana' ? 'active' : ''}`}
          onClick={() => onSelectMode('sahana')}
        >
          <User size={15} /> Sahana
        </button>
      </div>

      {/* Clean Exercise Station Switcher Pills */}
      <div className="rf-ex-strip" aria-label="Workout stations">
        {exercises.map((ex, idx) => {
          const log = todayLog.exerciseLogs[ex.id];
          const done = log?.sets?.length ? log.sets.every((s) => s.done) : Boolean(log?.done);
          const shortName = ex.name
            .replace(/Pin-Loaded |Machine |Seated |Dumbbell |Cable /gi, '')
            .split('(')[0]
            .trim()
            .slice(0, 16);
          return (
            <button
              key={ex.id}
              type="button"
              className={`rf-ex-chip ${idx === activeIndex ? 'active' : done ? 'done' : ''}`}
              onClick={() => setActiveIndex(idx)}
            >
              {done ? <Check size={12} strokeWidth={3} /> : <span>{idx + 1}.</span>}
              <span>{shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Looping 6s Muscle-Highlighted Machine GIF Card */}
      <ExerciseMotionDemo motionType={activeEx.motionType} exerciseName={activeEx.name} />

      {/* Exercise Title + Set Status Circles */}
      <div className="rf-ex-headline">
        <div>
          <h2 className="rf-ex-title">{isSwapped ? activeEx.swapOption : activeEx.name}</h2>
          <p className="rf-ex-sub">
            {activeEx.sets} sets × {activeEx.reps} · {activeEx.zone}
          </p>
        </div>

        <div className="rf-set-circles" aria-label="Sets completed">
          {activeSets.map((s, idx) => (
            <button
              key={s.setNumber}
              type="button"
              className={`rf-set-dot ${s.done ? 'done' : idx === currentSetIdx ? 'current' : ''}`}
              onClick={() => handleToggleSetCircle(idx)}
              aria-label={`Toggle Set ${s.setNumber}`}
            >
              <Check size={15} strokeWidth={3} />
            </button>
          ))}
        </div>
      </div>

      {/* Compact Real-Time Set Target Strip (Lift kg · Reps · Rest) */}
      {currentSet && (
        <div className="rf-active-set-bar">
          <div className="rf-mini-field">
            <span className="rf-mini-label">Set {currentSet.setNumber} Lift</span>
            <input
              type="text"
              className="rf-mini-input"
              value={currentSet.weight}
              onChange={(e) => handleEditCurrentSet('weight', e.target.value)}
            />
          </div>
          <div className="rf-mini-field">
            <span className="rf-mini-label">Target Reps</span>
            <input
              type="text"
              className="rf-mini-input"
              value={currentSet.reps}
              onChange={(e) => handleEditCurrentSet('reps', e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
            <span className="rf-pill rf-pill-tint mono" style={{ fontSize: 11 }}>
              ⏱ {activeRestSec}s rest
            </span>
            <button
              type="button"
              onClick={handleSwapMachine}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--text-secondary)',
                fontSize: 11,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                cursor: 'pointer',
              }}
            >
              <ArrowLeftRight size={11} /> {isSwapped ? 'Original' : 'Machine busy?'}
            </button>
          </div>
        </div>
      )}

      {/* Collapsible "Learn this exercise" Card (Matches RepFuel Screenshot!) */}
      <section className="rf-learn-card">
        <button
          type="button"
          className="rf-learn-header"
          onClick={() => setLearnOpen((v) => !v)}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <GraduationCap size={19} />
            Learn this exercise
          </span>
          {learnOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {learnOpen && (
          <div className="rf-learn-body">
            <div className="rf-learn-grid">
              <div>
                <div className="rf-learn-item">
                  <Target size={16} color="var(--brand-dark)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <h4>What it does</h4>
                    <p>{activeEx.setPlan?.[currentSetIdx]?.trainerCue || activeEx.tempoLabel}</p>
                  </div>
                </div>

                <div className="rf-learn-item">
                  <Dumbbell size={16} color="var(--brand-dark)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <h4>Muscles worked</h4>
                    <p>{activeEx.muscleGroup}</p>
                  </div>
                </div>

                <div className="rf-learn-item" style={{ marginBottom: 0 }}>
                  <ListChecks size={16} color="var(--brand-dark)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <h4>How to do it</h4>
                    <div className="rf-steps-list">
                      {steps.map((step, i) => (
                        <div key={i} className="rf-step-row">
                          <span className="rf-step-num">{i + 1}</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <MuscleDiagram motionType={activeEx.motionType} />
            </div>

            <div className="rf-form-tip">
              <Lightbulb size={18} color="var(--brand-dark)" style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong style={{ display: 'block', marginBottom: 2 }}>Form tip</strong>
                <span style={{ color: 'var(--text-secondary)' }}>{activeEx.avoidCue}</span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Big Bold RepFuel Primary Pill CTA */}
      <button type="button" className="rf-btn-primary" onClick={handleCompleteNextSet}>
        <CheckCircle2 size={20} />
        {isAllSetsDone
          ? activeIndex < exercises.length - 1
            ? `Next exercise (${activeIndex + 2}/${exercises.length})`
            : 'Finish Day & Save Check-In'
          : `Complete set ${currentSetIdx + 1} of ${activeSets.length}`}
      </button>

      {/* Subtle Utility Row: Ask Coach + Daily Check-In Toggle */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          className="rf-btn-soft"
          style={{ flex: 1 }}
          onClick={() => onAskCoachAboutExercise(activeEx.name)}
        >
          Ask coach about this
        </button>
        <button
          type="button"
          className="rf-btn-soft"
          style={{ flex: 1 }}
          onClick={() => setCheckinOpen((v) => !v)}
        >
          {checkinOpen ? 'Hide check-in' : 'Daily check-in & notes'}
        </button>
      </div>

      {/* Collapsible End-of-Session Check-In (Feeds 10 PM Automation) */}
      {checkinOpen && (
        <section className="rf-card" style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          <div style={{ fontWeight: 800, fontSize: 15 }}>
            Day {plan.dayNumber} Check-In → Builds Day {plan.dayNumber + 1}
          </div>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
            {plan.recoveryTip.recommendation}
          </p>
          <div className="form-field">
            <label className="form-label">
              Effort (RPE: <span className="mono">{todayLog.rpe}/10</span>)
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
              style={{ width: '100%', accentColor: 'var(--brand-dark)' }}
            />
          </div>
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
          <textarea
            className="text-area"
            rows={2}
            placeholder="Any notes for tonight's 10 PM AI trainer..."
            value={todayLog.notes}
            onChange={(e) =>
              onUpdateLog(
                { ...todayLog, notes: e.target.value, updatedAt: new Date().toISOString() },
                false
              )
            }
          />
          <button
            type="button"
            className="rf-btn-primary"
            style={{ padding: '12px 16px', fontSize: 14 }}
            onClick={() => onUpdateLog({ ...todayLog, updatedAt: new Date().toISOString() }, true)}
          >
            <Save size={16} /> Save Check-In to Google Drive
          </button>
        </section>
      )}
    </>
  );
};
