import React from 'react';
import {
  Ban,
  BellRing,
  Check,
  Droplets,
  Flame,
  IndianRupee,
  Leaf,
  Minus,
  Plus,
  UtensilsCrossed,
} from 'lucide-react';
import { getWaterPaceStatus } from '../services/reminders';
import { DailyLogEntry, DailyPlan, UserMode } from '../types';

interface NutritionViewProps {
  mode: UserMode;
  plan: DailyPlan;
  todayLog: DailyLogEntry;
  onUpdateLog: (updated: DailyLogEntry, pushToCloud?: boolean) => void;
  onOpenReminders: () => void;
}

export const NutritionView: React.FC<NutritionViewProps> = ({
  mode,
  plan,
  todayLog,
  onUpdateLog,
  onOpenReminders,
}) => {
  const { nutrition } = plan;
  const completedSet = new Set(todayLog.completedMeals);

  const eatenProtein = nutrition.eatToday
    .filter((m) => completedSet.has(m.id))
    .reduce((sum, m) => sum + m.proteinG, 0);

  const eatenCalories = nutrition.eatToday
    .filter((m) => completedSet.has(m.id))
    .reduce((sum, m) => sum + m.calories, 0);

  const proteinPct = Math.min(100, Math.round((eatenProtein / nutrition.targetProteinG) * 100));
  const waterPct = Math.min(100, Math.round((todayLog.waterLiters / nutrition.waterTargetLiters) * 100));
  const waterPace = getWaterPaceStatus(todayLog.waterLiters, nutrition.waterTargetLiters);

  const toggleMeal = (mealId: string) => {
    const exists = completedSet.has(mealId);
    const nextMeals = exists
      ? todayLog.completedMeals.filter((id) => id !== mealId)
      : [...todayLog.completedMeals, mealId];
    onUpdateLog(
      {
        ...todayLog,
        completedMeals: nextMeals,
        updatedAt: new Date().toISOString(),
      },
      true
    );
  };

  const adjustWater = (delta: number) => {
    const next = Math.max(0, Math.round((todayLog.waterLiters + delta) * 4) / 4);
    onUpdateLog(
      {
        ...todayLog,
        waterLiters: next,
        updatedAt: new Date().toISOString(),
      },
      true
    );
  };

  return (
    <>
      {/* Macro & Diet Overview */}
      <section className="card hero-card">
        <div className="hero-badge-row">
          <span className="pill pill-accent">
            {nutrition.dietType === 'veg' ? <Leaf size={12} /> : <Flame size={12} />}
            {nutrition.dietType === 'veg' ? 'VEGETARIAN PLAN' : 'NON-VEG PLAN'}
          </span>
          <span className="pill pill-secondary">
            <IndianRupee size={11} /> ~₹{nutrition.dailyCostEstimateInr}/day
          </span>
        </div>

        <h2 className="hero-title">
          {mode === 'sahana' ? "Sahana's Daily Fuel" : "Akash's Daily Fuel"}
        </h2>
        <p className="hero-subtitle">
          Check off each meal as you eat. Tonight&apos;s automation reads this to balance tomorrow&apos;s protein &amp; calories.
        </p>

        <div className="stat-grid">
          <div className="stat-tile">
            <span className="stat-label">Protein</span>
            <span className="stat-value">
              {eatenProtein}/{nutrition.targetProteinG}g
            </span>
            <span className="stat-sub">{proteinPct}% hit</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Calories</span>
            <span className="stat-value">{eatenCalories}</span>
            <span className="stat-sub">of {nutrition.targetCalories} kcal</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Carbs / Fat</span>
            <span className="stat-value">
              {nutrition.targetCarbsG}g
            </span>
            <span className="stat-sub">Fat {nutrition.targetFatG}g</span>
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${proteinPct}%` }} />
          </div>
        </div>
      </section>

      {/* Water Tracker */}
      <section className="card">
        <div className="section-header">
          <h3 className="section-title">
            <Droplets size={16} color="var(--accent-secondary)" />
            Hydration Tracker
          </h3>
          <span className="mono" style={{ fontSize: 14, fontWeight: 700 }}>
            {todayLog.waterLiters.toFixed(2)} / {nutrition.waterTargetLiters.toFixed(1)} L
          </span>
        </div>
        <div className="progress-track" style={{ marginBottom: 10 }}>
          <div
            className="progress-fill"
            style={{ width: `${waterPct}%`, background: 'var(--accent-secondary)' }}
          />
        </div>
        <div
          className="coach-note-box"
          style={{
            marginBottom: 12,
            borderLeftColor: waterPace.isBehind ? 'var(--danger)' : 'var(--accent-secondary)',
            fontSize: 12.5,
          }}
        >
          <strong>{mode === 'sahana' ? 'BCA Water Alert (22.8 kg Low): ' : 'Hydration Pace: '}</strong>
          {waterPace.message}
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ flex: 1 }}
            onClick={() => adjustWater(-0.25)}
          >
            <Minus size={14} /> 250 ml
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ flex: 2 }}
            onClick={() => adjustWater(0.25)}
          >
            <Plus size={14} /> Add 1 Glass (250 ml)
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ flex: 1 }}
            onClick={() => adjustWater(0.5)}
          >
            +500 ml
          </button>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ width: '100%' }}
          onClick={onOpenReminders}
        >
          <BellRing size={14} /> Set Daily Water, Gym &amp; BCA Alerts on iPhone
        </button>
      </section>

      {/* What To Eat Today */}
      <div className="section-header" style={{ marginBottom: -4, paddingInline: 2 }}>
        <h3 className="section-title">
          <UtensilsCrossed size={16} color="var(--accent)" />
          What to Eat Today
        </h3>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          {todayLog.completedMeals.length}/{nutrition.eatToday.length} eaten
        </span>
      </div>

      {nutrition.eatToday.map((meal) => {
        const done = completedSet.has(meal.id);
        return (
          <article
            key={meal.id}
            className={`card ${done ? 'is-done' : ''}`}
            onClick={() => toggleMeal(meal.id)}
            style={{ cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'flex-start' }}
          >
            <button
              type="button"
              className={`exercise-check ${done ? 'checked' : ''}`}
              aria-label={`Mark ${meal.title} eaten`}
            >
              <Check size={14} strokeWidth={3} />
            </button>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 4,
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {meal.slot}
                </span>
                <span className="mono" style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                  {meal.proteinG}g P · {meal.calories} kcal
                </span>
              </div>
              <h4 className="exercise-name" style={{ textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.72 : 1 }}>
                {meal.title}
              </h4>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, lineHeight: 1.45, color: 'var(--text-secondary)' }}>
                {meal.details}
              </p>
            </div>
          </article>
        );
      })}

      {/* What NOT To Eat Today */}
      <section className="card" style={{ borderColor: 'var(--danger-soft)' }}>
        <div className="section-header">
          <h3 className="section-title">
            <Ban size={16} color="var(--danger)" />
            What NOT to Eat Today
          </h3>
        </div>
        <ul className="bullet-list">
          {nutrition.avoidToday.map((item, idx) => (
            <li key={idx} className="bullet-item">
              <span style={{ color: 'var(--danger)', fontWeight: 800 }}>✕</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};
