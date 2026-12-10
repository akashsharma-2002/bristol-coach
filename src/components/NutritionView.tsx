import React, { useState } from 'react';
import {
  Ban,
  BellRing,
  CalendarDays,
  Check,
  ChefHat,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Droplets,
  Flame,
  Leaf,
  Plus,
  User,
  Zap,
} from 'lucide-react';
import { WEEKLY_HOME_COOK_MENU } from '../data/homeCookMenu';
import { TIERED_NUTRITION } from '../data/tieredNutrition';
import { getWaterPaceStatus } from '../services/reminders';
import { BudgetTier, DailyLogEntry, DailyPlan, UserMode } from '../types';

interface NutritionViewProps {
  mode: UserMode;
  plan: DailyPlan;
  selectedTier: BudgetTier;
  todayLog: DailyLogEntry;
  onSelectMode: (mode: UserMode) => void;
  onChangeTier: (tier: BudgetTier) => void;
  onUpdateLog: (updated: DailyLogEntry, pushToCloud?: boolean) => void;
  onOpenReminders: () => void;
}

function getMealEmoji(slot: string, isVeg: boolean): string {
  const s = slot.toLowerCase();
  if (s.includes('pre')) return '🍌';
  if (s.includes('breakfast')) return '🥞';
  if (s.includes('lunch')) return isVeg ? '🍛' : '🍲';
  if (s.includes('snack')) return '🥤';
  return isVeg ? '🥗' : '🍛';
}

export const NutritionView: React.FC<NutritionViewProps> = ({
  mode,
  plan,
  selectedTier,
  todayLog,
  onSelectMode,
  onChangeTier,
  onUpdateLog,
  onOpenReminders,
}) => {
  const [cookCardOpen, setCookCardOpen] = useState(true);
  const [weeklyOpen, setWeeklyOpen] = useState(false);
  const [copiedCook, setCopiedCook] = useState(false);

  const tierBundle = TIERED_NUTRITION[mode][selectedTier];
  const nutrition = {
    ...plan.nutrition,
    dailyCostEstimateInr: tierBundle.dailyCostEstimateInr,
    cookBrief: tierBundle.cookBrief,
    eatToday: tierBundle.eatToday,
  };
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

  const handleCopyCookList = async () => {
    if (!nutrition.cookBrief) return;
    const text = `Today's Home Cook Menu (Akash & Sahana):\n\nMorning (Breakfast + Lunch):\n${nutrition.cookBrief.morningVisit}\n\nEvening (Dinner):\n${nutrition.cookBrief.eveningVisit}\n\nNotes:\n- ${nutrition.cookBrief.goldenRules.join('\n- ')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCook(true);
      window.setTimeout(() => setCopiedCook(false), 2200);
    } catch {
      // clipboard fallback
    }
  };

  return (
    <>
      <div>
        <h1 className="rf-page-title">Today&apos;s fuel</h1>
        <p className="rf-page-sub" style={{ fontSize: 13.5 }}>
          Shared home-cooked base + quick 5-min protein add-ons
        </p>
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

      {/* Diet Preference Pills */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        <span
          className={`rf-pill ${mode === 'akash' ? 'rf-pill-tint' : 'rf-pill-soft'}`}
          onClick={() => onSelectMode('akash')}
          style={{ cursor: 'pointer' }}
        >
          <Flame size={12} /> Akash: Non-veg · 155g P
        </span>
        <span
          className={`rf-pill ${mode === 'sahana' ? 'rf-pill-tint' : 'rf-pill-soft'}`}
          onClick={() => onSelectMode('sahana')}
          style={{ cursor: 'pointer' }}
        >
          <Leaf size={12} /> Sahana: Veg · 92g P
        </span>
      </div>

      {/* Synced Budget Tier Selector (Directly updates meals & cook brief!) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 6,
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 999,
          padding: 4,
        }}
      >
        {(
          [
            { id: 'budget', label: 'Budget' },
            { id: 'balanced', label: 'Balanced' },
            { id: 'premium', label: 'Premium' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            className={`rf-mode-btn ${selectedTier === t.id ? 'active' : ''}`}
            style={{ padding: '6px 8px', fontSize: 12 }}
            onClick={() => onChangeTier(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ textAlign: 'center', fontSize: 11.5, fontWeight: 700, color: 'var(--text-secondary)', marginTop: -6 }}>
        {tierBundle.tierLabel} · ~₹{nutrition.dailyCostEstimateInr}/day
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

      {/* Tell Your Home Cook Today Card (Shared Kitchen + Self Side) */}
      {nutrition.cookBrief && (
        <section className="rf-learn-card">
          <button
            type="button"
            className="rf-learn-header"
            onClick={() => setCookCardOpen((v) => !v)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <ChefHat size={18} />
              What to tell your home cook today
            </span>
            {cookCardOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>

          {cookCardOpen && (
            <div className="rf-learn-body" style={{ gap: 10 }}>
              <div style={{ fontSize: 12.5, lineHeight: 1.48 }}>
                <strong style={{ color: 'var(--brand-dark)', display: 'block', marginBottom: 2 }}>
                  ☀️ Morning Visit (Breakfast + Lunch — Shared Base)
                </strong>
                <span style={{ color: 'var(--text-secondary)' }}>{nutrition.cookBrief.morningVisit}</span>
              </div>

              <div style={{ fontSize: 12.5, lineHeight: 1.48 }}>
                <strong style={{ color: 'var(--brand-dark)', display: 'block', marginBottom: 2 }}>
                  🌙 Evening Visit (Dinner — Shared Base)
                </strong>
                <span style={{ color: 'var(--text-secondary)' }}>{nutrition.cookBrief.eveningVisit}</span>
              </div>

              <div
                style={{
                  background: 'var(--bg-tint)',
                  borderRadius: 13,
                  padding: '9px 11px',
                  fontSize: 12.5,
                  lineHeight: 1.45,
                }}
              >
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                  <Zap size={13} color="var(--brand-dark)" /> What {mode === 'sahana' ? 'Sahana handles' : 'Akash handles'} on the side (5 mins):
                </strong>
                <div style={{ color: 'var(--text-secondary)' }}>{nutrition.cookBrief.youHandleSummary}</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {nutrition.cookBrief.goldenRules.map((rule, i) => (
                  <div key={i} style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    ✓ {rule}
                  </div>
                ))}
              </div>

              <button type="button" className="rf-btn-soft" onClick={handleCopyCookList} style={{ alignSelf: 'flex-start' }}>
                <Copy size={13} />
                {copiedCook ? 'Copied for WhatsApp / Cook ✓' : 'Copy instructions for cook'}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Clean Tap-to-Complete Meal List (Split by Cook vs Self Side) */}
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
              style={{ alignItems: 'flex-start' }}
            >
              <div className="rf-meal-thumb" style={{ marginTop: 2 }}>
                {done ? (
                  <Check size={22} color="var(--brand-dark)" strokeWidth={3} />
                ) : (
                  getMealEmoji(meal.slot, nutrition.dietType === 'veg')
                )}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>
                  {meal.slot.split(' (')[0]} · {meal.proteinG}g protein
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 800, lineHeight: 1.25, marginTop: 2 }}>
                  {meal.title}
                </div>

                {meal.cookMakes && (
                  <div style={{ fontSize: 11.5, color: 'var(--brand-dark)', marginTop: 5, fontWeight: 600 }}>
                    👩‍🍳 Cook: <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>{meal.cookMakes}</span>
                  </div>
                )}

                {meal.youHandle && (
                  <div style={{ fontSize: 11.5, color: 'var(--accent-deep)', marginTop: 3, fontWeight: 700 }}>
                    ⚡ Your side: <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>{meal.youHandle}</span>
                  </div>
                )}

                {!meal.cookMakes && !meal.youHandle && (
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {meal.details}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0, marginTop: 2 }}>
                <span className="mono" style={{ fontSize: 12.5, fontWeight: 700 }}>
                  {meal.calories} kcal
                </span>
                <ChevronRight size={14} color="var(--text-muted)" />
              </div>
            </div>
          );
        })}
      </div>

      {/* 7-Day Shared Indian Home Food Variety Rotation (Never Boring!) */}
      <section className="rf-learn-card">
        <button
          type="button"
          className="rf-learn-header"
          onClick={() => setWeeklyOpen((v) => !v)}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <CalendarDays size={17} />
            7-Day Home Food Variety (No Daily Repetition)
          </span>
          {weeklyOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
        </button>

        {weeklyOpen && (
          <div className="rf-learn-body" style={{ gap: 10 }}>
            {WEEKLY_HOME_COOK_MENU.map((d) => (
              <div
                key={d.day}
                style={{
                  paddingBottom: 10,
                  borderBottom: '1px solid var(--border-subtle)',
                  fontSize: 12,
                  lineHeight: 1.45,
                }}
              >
                <div style={{ fontWeight: 800, color: 'var(--brand-dark)', marginBottom: 3 }}>
                  {d.day}
                </div>
                <div>
                  <strong>👩‍🍳 Breakfast:</strong> {d.breakfastCook}
                </div>
                <div>
                  <strong>👩‍🍳 Lunch:</strong> {d.lunchCook}
                </div>
                <div>
                  <strong>👩‍🍳 Dinner:</strong> {d.dinnerCook}
                </div>
                <div style={{ color: 'var(--text-secondary)', marginTop: 3 }}>
                  <strong>⚡ {mode === 'sahana' ? 'Sahana side' : 'Akash side'}:</strong>{' '}
                  {mode === 'sahana' ? d.sahanaSide : d.akashSide}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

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
          <button
            type="button"
            className="rf-btn-primary"
            style={{ flex: 2, padding: '10px 14px', fontSize: 13 }}
            onClick={() => adjustWater(0.25)}
          >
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
