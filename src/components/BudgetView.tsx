import React, { useState } from 'react';
import { IndianRupee, ShoppingBag, Sparkles, TrendingDown, Users } from 'lucide-react';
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
  const [inspectPerson, setInspectPerson] = useState<'both' | UserMode>(mode);

  const akashTotal = getTierTotal('akash', selectedTier);
  const sahanaTotal = getTierTotal('sahana', selectedTier);
  const combinedTotal = akashTotal + sahanaTotal;

  const formatInr = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

  const renderPersonBreakdown = (person: UserMode, title: string, dietBadge: string) => {
    const items = MONTHLY_BUDGET_DATA[person][selectedTier];
    const total = getTierTotal(person, selectedTier);
    return (
      <section className="card" key={person}>
        <div className="section-header">
          <div>
            <h3 className="section-title">{title}</h3>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {dietBadge} · ~{formatInr(Math.round(total / 30))}/day
            </span>
          </div>
          <span className="pill pill-accent mono" style={{ fontSize: 13 }}>
            {formatInr(total)}/mo
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map((line, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 10,
                paddingBottom: i === items.length - 1 ? 0 : 10,
                borderBottom: i === items.length - 1 ? 'none' : '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{line.item}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {line.qtyMonthly} · {line.note}
                </div>
              </div>
              <div className="mono" style={{ fontSize: 13.5, fontWeight: 700, flexShrink: 0 }}>
                {formatInr(line.monthlyInr)}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <>
      {/* Combined Monthly Estimate Hero */}
      <section className="card hero-card">
        <div className="hero-badge-row">
          <span className="pill pill-accent">
            <IndianRupee size={12} /> BENGALURU MONTHLY DIET COST
          </span>
          <span className="pill pill-secondary">
            <Users size={12} /> Both Combined
          </span>
        </div>

        <h2 className="hero-title mono" style={{ fontSize: 30 }}>
          {formatInr(combinedTotal)}
          <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}> / month</span>
        </h2>
        <p className="hero-subtitle">
          Estimated for KR Puram / Bengaluru grocery prices (DMart, Nandini, Hopcoms &amp; local chicken/paneer). That&apos;s roughly{' '}
          <strong className="mono">{formatInr(Math.round(combinedTotal / 30))}/day</strong> for both of you together.
        </p>

        <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          <div className="stat-tile">
            <span className="stat-label">Akash (Non-Veg)</span>
            <span className="stat-value">{formatInr(akashTotal)}</span>
            <span className="stat-sub">~{formatInr(Math.round(akashTotal / 30))}/day</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Sahana (Veg)</span>
            <span className="stat-value">{formatInr(sahanaTotal)}</span>
            <span className="stat-sub">~{formatInr(Math.round(sahanaTotal / 30))}/day</span>
          </div>
        </div>
      </section>

      {/* Budget Tier Selector */}
      <section className="card">
        <div className="section-header">
          <h3 className="section-title">
            <ShoppingBag size={16} color="var(--accent)" />
            Choose Your Grocery Tier
          </h3>
        </div>

        <div className="segment-row" style={{ marginBottom: 10 }}>
          {(['budget', 'balanced', 'premium'] as BudgetTier[]).map((tier) => (
            <button
              key={tier}
              type="button"
              className={`segment-btn ${selectedTier === tier ? 'active' : ''}`}
              onClick={() => onChangeTier(tier)}
            >
              {tier === 'budget' ? 'Budget' : tier === 'balanced' ? 'Balanced' : 'Premium'}
            </button>
          ))}
        </div>

        <div className="coach-note-box">
          <strong>{TIER_META[selectedTier].label}:</strong> {TIER_META[selectedTier].tagline}
        </div>
      </section>

      {/* Filter Person Breakdown */}
      <div className="segment-row">
        <button
          type="button"
          className={`segment-btn ${inspectPerson === 'both' ? 'active' : ''}`}
          onClick={() => setInspectPerson('both')}
        >
          Both ({formatInr(combinedTotal)})
        </button>
        <button
          type="button"
          className={`segment-btn ${inspectPerson === 'akash' ? 'active' : ''}`}
          onClick={() => setInspectPerson('akash')}
        >
          Akash (Non-Veg)
        </button>
        <button
          type="button"
          className={`segment-btn ${inspectPerson === 'sahana' ? 'active' : ''}`}
          onClick={() => setInspectPerson('sahana')}
        >
          Sahana (Veg)
        </button>
      </div>

      {(inspectPerson === 'both' || inspectPerson === 'akash') &&
        renderPersonBreakdown('akash', 'Akash · Non-Veg Monthly Breakdown', '135g+ protein/day target')}

      {(inspectPerson === 'both' || inspectPerson === 'sahana') &&
        renderPersonBreakdown('sahana', 'Sahana · Veg Monthly Breakdown', '80g+ protein/day target')}

      {/* Money-Saving Bengaluru Tips */}
      <section className="card">
        <div className="section-header">
          <h3 className="section-title">
            <TrendingDown size={16} color="var(--success)" />
            Bengaluru Smart Grocery Tips
          </h3>
        </div>
        <ul className="bullet-list">
          <li className="bullet-item">
            <Sparkles size={14} color="var(--accent)" style={{ flexShrink: 0, marginTop: 3 }} />
            <span>
              <strong>Shared staples save ~₹1,200/mo:</strong> Buy oats, atta, rice, Nandini curd/milk, bananas, and salad veggies together weekly at DMart / Hopcoms KR Puram.
            </span>
          </li>
          <li className="bullet-item">
            <Sparkles size={14} color="var(--accent)" style={{ flexShrink: 0, marginTop: 3 }} />
            <span>
              <strong>Cutting Swiggy/Zomato by just 4 orders/month</strong> pays for almost half of your entire fitness diet!
            </span>
          </li>
          <li className="bullet-item">
            <Sparkles size={14} color="var(--accent)" style={{ flexShrink: 0, marginTop: 3 }} />
            <span>
              <strong>Veg protein hack for Sahana:</strong> Soya chunks (₹220/kg) + Nandini paneer (₹90/200g) + moong dal chilla hit 80g protein cleanly without breaking the bank.
            </span>
          </li>
        </ul>
      </section>
    </>
  );
};
