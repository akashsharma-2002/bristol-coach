import React from 'react';
import {
  Ban,
  BellRing,
  Check,
  ChevronRight,
  Droplets,
  Flame,
  Leaf,
  Plus,
  User,
} from 'lucide-react';
import { getWaterPaceStatus } from '../services/reminders';
import { DailyLogEntry, DailyPlan, UserMode } from '../types';

interface NutritionViewProps {
  mode: UserMode;
  plan: DailyPlan;
  todayLog: DailyLogEntry;
  onSelectMode: (mode: UserMode) => void;
  onUpdateLog: (updated: DailyLogEntry, pushToCloud?: boolean) => void;
  onOpenReminders: () => void;
}

function getMealEmoji(slot: string, isVeg: boolean): string {
  const s = slot.toLowerCase();
  if (s.includes('pre')) return '🍌';
  if (s.includes('breakfast')) return isVeg ? '🥣' : '🍳';
  if (s.includes('lunch')) return isVeg ? '🍛' : '🍗';
  if (s.includes('snack')) return '🥤';
  return isVeg ? '🥗' : '🍲';
}

export const NutritionView: React.FC<NutritionViewProps> = ({
  mode,
  plan,
  todayLog,
  onSelectMode,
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

  const calPct = Math.min(100, Math.round((eatenCalories / nutrition.targetCalories) * 100));
  const proteinPct = Math.min(100, Math.round((eatenProtein / nutrition.targetProteinG) * 100));
  const estCarbsEaten = Math.round((calPct / 100) * nutrition.targetCarbsG);
  const estFatEaten = Math.round((calPct / 100) * nutrition.targetFatG);

  const waterPct = Math.min(
    100,
    Math.round((todayLog.waterLiters / nutrition.waterTargetLiters) * 100)
  );
  const waterPace = getWaterPaceStatus(todayLog.waterLiters, nutrition.waterTargetLiters);

  const toggleMeal = (mealId: string) => {
    const exists = completedSet.has(mealId);
    const nextMeals = exists
      ? todayLog.completedMeals.filter((id) => id !== mealId)
      : [...todayLog.completedMeals, mealId];
    onUpdateLog(
      { ...todayLog, completedMeals: nextMeals, updatedAt: new Date().toISOString() },
      true
    );
  };

  const adjustWater = (delta: number) => {
    const next = Math.max(0, Math.round((todayLog.waterLiters + delta) * 4) / 4);
    onUpdateLog(
      { ...todayLog, waterLiters: next, updatedAt: new Date().toISOString() },
      true
    );
  };

  return (
    <>
      <div>
        <h1 className="rf-page-title">Today&apos;s fuel</h1>
      </div>

      {/* Akash / Sahana Switcher */}
      <div className="rf-mode-switcher">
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

      {/* Diet Preference Pills (Matches RepFuel Mockup!) */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <span
          className={`rf-pill ${mode === 'akash' ? 'rf-pill-tint' : 'rf-pill-soft'}`}
          onClick={() => onSelectMode('akash')}
          style={{ cursor: 'pointer' }}
        >
          <Flame size={12} /> Akash: Non-veg
        </span>
        <span
          className={`rf-pill ${mode === 'sahana' ? 'rf-pill-tint' : 'rf-pill-soft'}`}
          onClick={() => onSelectMode('sahana')}
          style={{ cursor: 'pointer' }}
        >
          <Leaf size={12} /> Sahana: Vegetarian
        </span>
      </div>

      {/* Clean Calorie & Macro Progress Card */}
      <section className="rf-card">
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
          <div>
            <span className="mono" style={{ fontSize: 25, fontWeight: 800 }}>
              {eatenCalories.toLocaleString('en-IN')}
            </span>
            <span style={{ fontSize: 15, color: 'var(--text-secondary)', fontWeight: 600 }}>
              {' '}/ {nutrition.targetCalories.toLocaleString('en-IN')} kcal
            </span>
          </div>
          <span className="rf-pill rf-pill-tint mono">{calPct}%</span>
        </div>

        <div className="rf-progress-track">
          <div className="rf-progress-fill" style={{ width: `${calPct}%` }} />
        </div>

        <div className="rf-macro-row">
          <div className="rf-macro-col">
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>Protein</span>
            <span className="mono" style={{ fontSize: 13, fontWeight: 700 }}>
              {eatenProtein} / {nutrition.targetProteinG} g
            </span>
            <div className="rf-progress-track" style={{ height: 6 }}>
              <div className="rf-progress-fill" style={{ width: `${proteinPct}%`, background: 'var(--brand-dark)' }} />
            </div>
          </div>

          <div className="rf-macro-col">
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>Carbs</span>
            <span className="mono" style={{ fontSize: 13, fontWeight: 700 }}>
              {estCarbsEaten} / {nutrition.targetCarbsG} g
            </span>
            <div className="rf-progress-track" style={{ height: 6 }}>
              <div className="rf-progress-fill" style={{ width: `${calPct}%` }} />
            </div>
          </div>

          <div className="rf-macro-col">
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>Fat</span>
            <span className="mono" style={{ fontSize: 13, fontWeight: 700 }}>
              {estFatEaten} / {nutrition.targetFatG} g
            </span>
            <div className="rf-progress-track" style={{ height: 6 }}>
              <div className="rf-progress-fill" style={{ width: `${calPct}%`, background: 'var(--accent-deep)' }} />
            </div>
          </div>
        </div>
      </section>

      {/* Clean Tap-to-Complete Meal List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {nutrition.eatToday.map((meal) => {
          const done = completedSet.has(meal.id);
          return (
            <div
              key={meal.id}
              className={`rf-meal-row ${done ? 'done' : ''}`}
              onClick={() => toggleMeal(meal.id)}
              role="button"
              tabIndex={0}
            >
              <div className="rf-meal-thumb">
                {done ? <Check size={22} color="var(--brand-dark)" strokeWidth={3} /> : getMealEmoji(meal.slot, nutrition.dietType === 'veg')}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>
                  {meal.slot.split(' (')[0]} · {meal.proteinG}g protein
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 800, lineHeight: 1.25, marginTop: 1 }}>
                  {meal.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {meal.details}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
                <span className="mono" style={{ fontSize: 13, fontWeight: 700 }}>
                  {meal.calories} kcal
                </span>
                <ChevronRight size={15} color="var(--text-muted)" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Hydration Bar (BCA Priority for Sahana!) */}
      <section className="rf-card" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 800, fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Droplets size={17} color="var(--brand-dark)" />
            Water intake
          </span>
          <span className="mono" style={{ fontSize: 14, fontWeight: 800 }}>
            {todayLog.waterLiters.toFixed(2)} / {nutrition.waterTargetLiters.toFixed(1)} L
          </span>
        </div>

        <div className="rf-progress-track">
          <div className="rf-progress-fill" style={{ width: `${waterPct}%`, background: 'var(--brand-dark)' }} />
        </div>

        <div style={{ fontSize: 12.5, color: waterPace.isBehind ? 'var(--danger)' : 'var(--text-secondary)', fontWeight: 600 }}>
          {mode === 'sahana' ? 'BCA Low Water (22.8 kg): ' : ''}
          {waterPace.message}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="rf-btn-primary" style={{ flex: 2, padding: '10px 14px', fontSize: 13 }} onClick={() => adjustWater(0.25)}>
            <Plus size={14} /> 250 ml
          </button>
          <button type="button" className="rf-btn-soft" style={{ flex: 1 }} onClick={() => adjustWater(0.5)}>
            +500 ml
          </button>
          <button type="button" className="rf-btn-soft" onClick={onOpenReminders} title="Set iPhone water alerts">
            <BellRing size={14} /> Alerts
          </button>
        </div>
      </section>

      {/* What to Avoid Today */}
      <section className="rf-card">
        <div style={{ fontWeight: 800, fontSize: 14.5, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <Ban size={15} color="var(--danger)" /> Avoid today
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {nutrition.avoidToday.map((item, idx) => (
            <div key={idx} style={{ fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', gap: 7, lineHeight: 1.4 }}>
              <span style={{ color: 'var(--danger)', fontWeight: 800 }}>✕</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};
