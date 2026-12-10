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
  Sparkles,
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
  // First exercise's "Learn this exercise" is open by default; others toggle independently
  const [openLearnIds, setOpenLearnIds] = useState<Record<string, boolean>>(() =>
    plan.exercises[0] ? { [plan.exercises[0].id]: true } : {}
  );
  const [restTimer, setRestTimer] = useState<{ left: number; total: number; label: string } | null>(
    null
  );

  useEffect(() => {
    const firstPending =
      plan.exercises.find((ex) => !todayLog.exerciseLogs[ex.id]?.done) || plan.exercises[0];
    setOpenLearnIds(firstPending ? { [firstPending.id]: true } : {});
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
  const completedCount = exercises.filter((ex) => {
    const log = todayLog.exerciseLogs[ex.id];
    if (log?.sets && log.sets.length > 0) return log.sets.every((s) => s.done);
    return Boolean(log?.done);
  }).length;

  const ringRadius = 27;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringPct = exercises.length ? completedCount / exercises.length : 0;
  const ringOffset = ringCirc * (1 - ringPct);

  const commitSetUpdate = (ex: ExerciseItem, updatedSets: SetLog[], pushToCloud: boolean) => {
    const existing = todayLog.exerciseLogs[ex.id];
    const doneCount = updatedSets.filter((s) => s.done).length;
    const allDone = updatedSets.every((s) => s.done);
    const lastWeight =
      updatedSets
        .filter((s) => s.done)
        .map((s) => s.weight)
        .pop() ||
      updatedSets[0]?.weight ||
      ex.targetWeight;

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

  const handleToggleSetCircle = (ex: ExerciseItem, setIdx: number) => {
    const sets = buildInitialSets(ex, todayLog.exerciseLogs[ex.id]?.sets);
    const nextDone = !sets[setIdx].done;
    const updated = sets.map((s, idx) =>
      idx === setIdx
        ? { ...s, done: nextDone, completedAt: nextDone ? new Date().toISOString() : undefined }
        : s
    );
    commitSetUpdate(ex, updated, true);
    if (nextDone) {
      const restSec = ex.setPlan?.[setIdx]?.restSec ?? ex.restSec;
      setRestTimer({
        left: restSec,
        total: restSec,
        label:
          setIdx === updated.length - 1
            ? `${ex.name} done · Rest before next station`
            : `${ex.name} · Rest before Set ${setIdx + 2}`,
      });
    }
  };

  const handleEditSetField = (
    ex: ExerciseItem,
    setIdx: number,
    field: 'weight' | 'reps',
    value: string
  ) => {
    const sets = buildInitialSets(ex, todayLog.exerciseLogs[ex.id]?.sets);
    const updated = sets.map((s, idx) => (idx === setIdx ? { ...s, [field]: value } : s));
    commitSetUpdate(ex, updated, false);
  };

  const handleSwapMachine = (ex: ExerciseItem) => {
    const existing = todayLog.exerciseLogs[ex.id];
    const sets = buildInitialSets(ex, existing?.sets);
    onUpdateLog(
      {
        ...todayLog,
        exerciseLogs: {
          ...todayLog.exerciseLogs,
          [ex.id]: {
            exerciseId: ex.id,
            name: ex.name,
            completedSets: sets.filter((s) => s.done).length,
            weightUsed: existing?.weightUsed || ex.targetWeight,
            sets,
            swapped: !existing?.swapped,
            done: existing?.done ?? false,
          },
        },
        updatedAt: new Date().toISOString(),
      },
      true
    );
  };

  const toggleLearn = (exId: string) => {
    setOpenLearnIds((prev) => ({ ...prev, [exId]: !prev[exId] }));
  };

  const formatTimer = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <>
      {/* Live Rest Countdown Banner (stays pinned cleanly while scrolling) */}
      {restTimer && (
        <div className="rf-timer-bar">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 11,
                  opacity: 0.85,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                <Timer size={13} /> {restTimer.label}
              </div>
              <div className="mono" style={{ fontSize: 22, fontWeight: 800 }}>
                {formatTimer(restTimer.left)}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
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

      {/* Segmented [ Akash | Sahana ] Switcher Pill */}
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

      {/* ALL EXERCISES STACKED VERTICALLY WITH CLEAR PHASE DIVIDERS (WARM-UP -> WORKOUT -> COOLDOWN) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {exercises.map((ex, idx) => {
          const prevPhase = idx > 0 ? exercises[idx - 1].phase : undefined;
          const showPhaseBanner = Boolean(ex.phase && ex.phase !== prevPhase);
          const phaseMeta =
            ex.phase === 'warmup'
              ? { title: 'Phase 1 · Cardio & Joint Warm-Up', sub: 'Do every drill in order BEFORE touching any machine or weights' }
              : ex.phase === 'cooldown'
              ? { title: 'Phase 3 · Cooldown Static Stretches', sub: 'Hold each stretch gently with slow deep breathing to prevent soreness' }
              : { title: 'Phase 2 · Main Guided Workout', sub: 'Now that joints & blood flow are warm — clean light sets with full rest' };

          const log = todayLog.exerciseLogs[ex.id];
          const sets = buildInitialSets(ex, log?.sets);
          const nextSetIdx = sets.findIndex((s) => !s.done);
          const currentSetIdx = nextSetIdx >= 0 ? nextSetIdx : Math.max(0, sets.length - 1);
          const currentSet = sets[currentSetIdx];
          const isAllDone = sets.length > 0 && sets.every((s) => s.done);
          const isSwapped = Boolean(log?.swapped);
          const learnOpen = Boolean(openLearnIds[ex.id]);
          const steps = splitFormSteps(ex.formCue, ex.avoidCue);
          const activeRestSec = ex.setPlan?.[currentSetIdx]?.restSec ?? ex.restSec;

          return (
            <React.Fragment key={ex.id}>
              {showPhaseBanner && (
                <div
                  style={{
                    marginTop: idx === 0 ? 0 : 8,
                    padding: '10px 14px',
                    borderRadius: 16,
                    background: 'var(--bg-tint)',
                    border: '1px solid var(--border-strong)',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--brand-dark)' }}>
                    {phaseMeta.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {phaseMeta.sub}
                  </div>
                </div>
              )}
              <section
                className="rf-card"
                style={{
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  borderColor: isAllDone ? 'var(--border-strong)' : 'var(--border-subtle)',
                }}
              >
              {/* Exercise # + Zone Pill */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span className="rf-pill rf-pill-tint">
                  Exercise {idx + 1} of {exercises.length} · {ex.zone}
                </span>
                {isAllDone && (
                  <span className="rf-pill" style={{ background: 'var(--brand-dark)', color: '#fff' }}>
                    <Check size={12} strokeWidth={3} /> Done
                  </span>
                )}
              </div>

              {/* 6-Second Looping Muscle-Highlighted Machine GIF */}
              <ExerciseMotionDemo motionType={ex.motionType} exerciseName={ex.name} />

              {/* Title + Set Status Circles */}
              <div className="rf-ex-headline">
                <div>
                  <h2 className="rf-ex-title" style={{ fontSize: 19 }}>
                    {isSwapped ? ex.swapOption : ex.name}
                  </h2>
                  <p className="rf-ex-sub" style={{ fontSize: 13 }}>
                    {ex.sets} sets × {ex.reps} · Lift {ex.targetWeight}
                  </p>
                </div>

                <div className="rf-set-circles" aria-label="Sets completed">
                  {sets.map((s, sIdx) => (
                    <button
                      key={s.setNumber}
                      type="button"
                      className={`rf-set-dot ${s.done ? 'done' : sIdx === currentSetIdx ? 'current' : ''}`}
                      onClick={() => handleToggleSetCircle(ex, sIdx)}
                      aria-label={`Toggle Set ${s.setNumber}`}
                    >
                      <Check size={15} strokeWidth={3} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Editable Current Set Strip */}
              {currentSet && (
                <div className="rf-active-set-bar" style={{ background: 'var(--bg-soft)', border: 'none' }}>
                  <div className="rf-mini-field">
                    <span className="rf-mini-label">Set {currentSet.setNumber} Lift</span>
                    <input
                      type="text"
                      className="rf-mini-input"
                      style={{ background: 'var(--bg-card)' }}
                      value={currentSet.weight}
                      onChange={(e) => handleEditSetField(ex, currentSetIdx, 'weight', e.target.value)}
                    />
                  </div>
                  <div className="rf-mini-field">
                    <span className="rf-mini-label">Reps</span>
                    <input
                      type="text"
                      className="rf-mini-input"
                      style={{ background: 'var(--bg-card)' }}
                      value={currentSet.reps}
                      onChange={(e) => handleEditSetField(ex, currentSetIdx, 'reps', e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <span className="rf-pill rf-pill-tint mono" style={{ fontSize: 11 }}>
                      ⏱ {activeRestSec}s
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSwapMachine(ex)}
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
                      <ArrowLeftRight size={11} /> {isSwapped ? 'Original' : 'Swap'}
                    </button>
                  </div>
                </div>
              )}

              {/* Collapsible "Learn this exercise" Card with Muscle Diagram */}
              <div className="rf-learn-card" style={{ boxShadow: 'none' }}>
                <button
                  type="button"
                  className="rf-learn-header"
                  onClick={() => toggleLearn(ex.id)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <GraduationCap size={18} />
                    Learn this exercise
                  </span>
                  {learnOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                </button>

                {learnOpen && (
                  <div className="rf-learn-body">
                    <div className="rf-learn-grid">
                      <div>
                        <div className="rf-learn-item">
                          <Target size={15} color="var(--brand-dark)" style={{ flexShrink: 0, marginTop: 2 }} />
                          <div>
                            <h4>What it does</h4>
                            <p>{ex.setPlan?.[currentSetIdx]?.trainerCue || ex.tempoLabel}</p>
                          </div>
                        </div>

                        <div className="rf-learn-item">
                          <Dumbbell size={15} color="var(--brand-dark)" style={{ flexShrink: 0, marginTop: 2 }} />
                          <div>
                            <h4>Muscles worked</h4>
                            <p>{ex.muscleGroup}</p>
                          </div>
                        </div>

                        <div className="rf-learn-item" style={{ marginBottom: 0 }}>
                          <ListChecks size={15} color="var(--brand-dark)" style={{ flexShrink: 0, marginTop: 2 }} />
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

                      <MuscleDiagram motionType={ex.motionType} />
                    </div>

                    <div className="rf-form-tip">
                      <Lightbulb size={17} color="var(--brand-dark)" style={{ flexShrink: 0, marginTop: 1 }} />
                      <div>
                        <strong style={{ display: 'block', marginBottom: 2 }}>Form tip</strong>
                        <span style={{ color: 'var(--text-secondary)' }}>{ex.avoidCue}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Primary Complete Set Pill Button + Ask Coach */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="rf-btn-primary"
                  style={{
                    flex: 1,
                    padding: '13px 16px',
                    fontSize: 15,
                    opacity: isAllDone ? 0.85 : 1,
                  }}
                  onClick={() => {
                    if (!isAllDone) {
                      handleToggleSetCircle(ex, currentSetIdx);
                    }
                  }}
                >
                  <CheckCircle2 size={18} />
                  {isAllDone
                    ? `All ${sets.length} sets completed ✓`
                    : `Complete set ${currentSetIdx + 1} of ${sets.length}`}
                </button>

                <button
                  type="button"
                  className="rf-btn-soft"
                  onClick={() => onAskCoachAboutExercise(ex.name)}
                  title="Ask coach about this exercise"
                >
                  <Sparkles size={14} /> Ask
                </button>
              </div>
              </section>
            </React.Fragment>
          );
        })}
      </div>

      {/* End-of-Session Recovery & Daily Check-In (Feeds 10 PM Day N+1 Automation!) */}
      <section className="rf-card" style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        <div style={{ fontWeight: 800, fontSize: 16 }}>
          Day {plan.dayNumber} Check-In → Builds Day {plan.dayNumber + 1}
        </div>
        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
          <strong>{plan.recoveryTip.title}:</strong> {plan.recoveryTip.recommendation}
        </p>

        <div className="form-field">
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
          placeholder="Notes for tonight's 10 PM AI trainer (e.g. felt easy, ready for +2.5kg next session)..."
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
          style={{ padding: '13px 16px', fontSize: 14.5 }}
          onClick={() => onUpdateLog({ ...todayLog, updatedAt: new Date().toISOString() }, true)}
        >
          <Save size={16} /> Save Day {plan.dayNumber} to Google Drive
        </button>
      </section>
    </>
  );
};
