import React, { useState } from 'react';
import {
  Calendar,
  Dumbbell,
  FlaskConical,
  SlidersHorizontal,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { getTierTotal, MONTHLY_BUDGET_DATA, TIER_META } from '../data/dietBudget';
import { BudgetTier, UserMode } from '../types';

interface BudgetViewProps {
  mode: UserMode;
  selectedTier: BudgetTier;
  onChangeTier: (tier: BudgetTier) => void;
}

export const BudgetView: React.FC<BudgetViewProps> = ({
  mode,
  selectedTier,
  onChangeTier,
}) => {
  const [scope, setScope] = useState<'both' | UserMode>('both');
  const [showAdjust, setShowAdjust] = useState(false);

  const akashTotal = getTierTotal('akash', selectedTier);
  const sahanaTotal = getTierTotal('sahana', selectedTier);
  const displayTotal =
    scope === 'both' ? akashTotal + sahanaTotal : scope === 'akash' ? akashTotal : sahanaTotal;

  const activeItems =
    scope === 'both'
      ? [
          ...MONTHLY_BUDGET_DATA.akash[selectedTier].map((x) => ({ ...x, owner: 'Akash' })),
          ...MONTHLY_BUDGET_DATA.sahana[selectedTier].map((x) => ({ ...x, owner: 'Sahana' })),
        ]
      : MONTHLY_BUDGET_DATA[scope][selectedTier].map((x) => ({
          ...x,
          owner: scope === 'akash' ? 'Akash' : 'Sahana',
        }));

  const proteinFoodSum = activeItems
    .filter((i) => i.category === 'protein')
    .reduce((s, i) => s + i.monthlyInr, 0);
  const staplesProduceSum = activeItems
    .filter((i) => i.category !== 'protein' && i.category !== 'supplement')
    .reduce((s, i) => s + i.monthlyInr, 0);
  const supplementsSum = activeItems
    .filter((i) => i.category === 'supplement')
    .reduce((s, i) => s + i.monthlyInr, 0);

  // Realistic 4-week grocery split (W1 staples stockup, W2-W3 fresh produce/protein, W4 lighter)
  const weekly = [
    Math.round(displayTotal * 0.27),
    Math.round(displayTotal * 0.25),
    Math.round(displayTotal * 0.28),
    displayTotal -
      Math.round(displayTotal * 0.27) -
      Math.round(displayTotal * 0.25) -
      Math.round(displayTotal * 0.28),
  ];
  const maxWeek = Math.max(...weekly, 1);

  const dayOfMonth = Math.min(30, Math.max(1, new Date().getDate()));
  const estSpent = Math.round((displayTotal * dayOfMonth) / 30);
  const estRemaining = Math.max(0, displayTotal - estSpent);
  const spentPct = Math.round((estSpent / Math.max(1, displayTotal)) * 100);

  const formatInr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  return (
    <>
      <div className="rf-page-header">
        <div>
          <h1 className="rf-page-title">Monthly plan</h1>
          <p className="rf-page-sub">Bengaluru diet &amp; grocery budget</p>
        </div>
        <button
          type="button"
          className="rf-btn-soft"
          onClick={() => setShowAdjust((v) => !v)}
        >
          <Calendar size={14} /> {selectedTier === 'budget' ? 'Budget' : selectedTier === 'balanced' ? 'Balanced' : 'Premium'}
        </button>
      </div>

      {/* Scope Toggle: Both | Akash | Sahana */}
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
            { id: 'both', label: 'Both' },
            { id: 'akash', label: 'Akash (NV)' },
            { id: 'sahana', label: 'Sahana (Veg)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`rf-mode-btn ${scope === tab.id ? 'active' : ''}`}
            style={{ padding: '7px 8px', fontSize: 12.5 }}
            onClick={() => setScope(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Big Lime Total Card (Matches RepFuel Screenshot!) */}
      <div className="rf-budget-hero">
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: 'rgba(255,255,255,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--brand-dark)',
          }}
        >
          <Wallet size={23} />
        </div>
        <div>
          <div className="rf-budget-amount">{formatInr(displayTotal)}</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--brand-dark)', opacity: 0.78 }}>
            {scope === 'both'
              ? `Akash ${formatInr(akashTotal)} + Sahana ${formatInr(sahanaTotal)} · ~${formatInr(Math.round(displayTotal / 30))}/day`
              : `${mode === 'sahana' || scope === 'sahana' ? 'Vegetarian' : 'Non-Veg'} · ~${formatInr(Math.round(displayTotal / 30))}/day`}
          </div>
        </div>
      </div>

      {/* Clean Category Breakdown Card */}
      <section className="rf-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 14.5 }}>
            <Dumbbell size={17} color="var(--brand-dark)" /> Protein foods (chicken/eggs/paneer/soya)
          </span>
          <span className="mono" style={{ fontWeight: 800, fontSize: 14.5 }}>
            {formatInr(proteinFoodSum)}
          </span>
        </div>

        <div style={{ height: 1, background: 'var(--border-subtle)' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 14.5 }}>
            <UtensilsCrossed size={17} color="var(--brand-dark)" /> Staples, veggies, fruits &amp; fats
          </span>
          <span className="mono" style={{ fontWeight: 800, fontSize: 14.5 }}>
            {formatInr(staplesProduceSum)}
          </span>
        </div>

        <div style={{ height: 1, background: 'var(--border-subtle)' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 14.5 }}>
            <FlaskConical size={17} color="var(--brand-dark)" /> Supplements (whey / plant protein)
          </span>
          <span className="mono" style={{ fontWeight: 800, fontSize: 14.5 }}>
            {formatInr(supplementsSum)}
          </span>
        </div>
      </section>

      {/* Spent vs Remaining Progress */}
      <section className="rf-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Est. paced spent</div>
            <div className="mono" style={{ fontSize: 18, fontWeight: 800 }}>{formatInr(estSpent)}</div>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-subtle)', paddingLeft: 14 }}>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Remaining</div>
            <div className="mono" style={{ fontSize: 18, fontWeight: 800 }}>{formatInr(estRemaining)}</div>
          </div>
          <span className="rf-pill rf-pill-tint mono">{spentPct}%</span>
        </div>
        <div className="rf-progress-track">
          <div className="rf-progress-fill" style={{ width: `${spentPct}%`, background: 'var(--brand-dark)' }} />
        </div>
      </section>

      {/* Weekly Spending Bar Chart (Matches RepFuel W1-W4 Chart!) */}
      <section className="rf-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontWeight: 800, fontSize: 15 }}>Weekly grocery plan</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 }}>(₹)</span>
        </div>

        <div className="rf-week-chart">
          {weekly.map((amt, i) => {
            const heightPct = Math.max(28, Math.round((amt / maxWeek) * 100));
            return (
              <div key={i} className="rf-week-col">
                <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)' }}>
                  {formatInr(amt)}
                </span>
                <div
                  className={`rf-week-bar ${i === 2 ? 'peak' : ''}`}
                  style={{ height: `${heightPct}%` }}
                />
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>
                  W{i + 1}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Adjust Budget Tier CTA + Expandable Grocery List */}
      <button
        type="button"
        className="rf-btn-lime"
        onClick={() => setShowAdjust((v) => !v)}
      >
        <SlidersHorizontal size={16} />
        {showAdjust ? 'Hide grocery tiers & items' : 'Adjust budget & view grocery list'}
      </button>

      {showAdjust && (
        <section className="rf-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {(['budget', 'balanced', 'premium'] as BudgetTier[]).map((tier) => (
              <button
                key={tier}
                type="button"
                className={`btn btn-sm ${selectedTier === tier ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => onChangeTier(tier)}
              >
                {tier === 'budget' ? 'Budget' : tier === 'balanced' ? 'Balanced' : 'Premium'}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
            <strong>{TIER_META[selectedTier].label}:</strong> {TIER_META[selectedTier].tagline}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {activeItems.map((line, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  paddingTop: i === 0 ? 0 : 8,
                  borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    {scope === 'both' ? `[${line.owner}] ` : ''}
                    {line.item}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    {line.qtyMonthly} · {line.note}
                  </div>
                </div>
                <div className="mono" style={{ fontSize: 13, fontWeight: 800, flexShrink: 0 }}>
                  {formatInr(line.monthlyInr)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
};
