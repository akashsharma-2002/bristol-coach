import React, { useState } from 'react';
import {
  Activity,
  Bell,
  BellRing,
  CalendarPlus,
  CheckCircle2,
  Droplets,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  downloadIphoneRemindersIcs,
  loadReminderConfig,
  requestBrowserNotificationPermission,
  saveReminderConfig,
  sendInstantTestNotification,
} from '../services/reminders';
import { UserMode, UserProfile } from '../types';

interface RemindersSheetProps {
  mode: UserMode;
  profile: UserProfile;
  waterTargetLiters: number;
  proteinTargetG: number;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export const RemindersSheet: React.FC<RemindersSheetProps> = ({
  mode,
  profile,
  waterTargetLiters,
  proteinTargetG,
  onClose,
  onToast,
}) => {
  const [cfg, setCfg] = useState(() => loadReminderConfig(mode));
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const bca = profile.bca;

  const updateCfg = (patch: Partial<typeof cfg>) => {
    const next = { ...cfg, ...patch };
    setCfg(next);
    saveReminderConfig(mode, next);
  };

  const handleInstallIphoneAlerts = () => {
    saveReminderConfig(mode, cfg);
    downloadIphoneRemindersIcs(mode, profile, cfg, waterTargetLiters, proteinTargetG);
    onToast(
      `Downloaded iPhone alerts for ${profile.name} — tap "Add All" in iOS Calendar!`
    );
  };

  const handleEnableWebNotif = async () => {
    const perm = await requestBrowserNotificationPermission();
    setNotifPerm(perm);
    if (perm === 'granted') {
      sendInstantTestNotification(mode, waterTargetLiters);
      onToast('Live phone notification enabled & test alert sent!');
    } else if (perm === 'unsupported') {
      onToast('Use the "Add iPhone Lock-Screen Reminders" button below (works on all iOS versions!)');
    } else {
      onToast('Notifications blocked in Safari Settings — use the iPhone Calendar alerts button below.');
    }
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="section-header" style={{ marginBottom: 0 }}>
          <h3 className="section-title">
            <BellRing size={17} color="var(--accent)" />
            {profile.name}&apos;s Alerts &amp; Body Report
          </h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Body Composition Analysis / Baseline Card */}
        {bca && (
          <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14 }}>
                <Activity size={15} color="var(--accent)" />
                {mode === 'sahana' ? 'Sahana BCA Report (Dec 7)' : 'Akash Body Baseline'}
              </div>
              <span className="pill pill-accent mono" style={{ fontSize: 11 }}>
                Score {bca.score}/100
              </span>
            </div>

            <div className="stat-grid">
              <div className="stat-tile">
                <span className="stat-label">Weight / Ht</span>
                <span className="stat-value" style={{ fontSize: 14 }}>
                  {profile.weightKg}kg
                </span>
                <span className="stat-sub">{profile.heightCm} cm · BMI {bca.bmi}</span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">Body Fat</span>
                <span
                  className="stat-value"
                  style={{ fontSize: 14, color: bca.bodyFatPct > 30 ? 'var(--danger)' : 'var(--text-primary)' }}
                >
                  {bca.bodyFatPct}%
                </span>
                <span className="stat-sub">VFAL {bca.visceralFatLevel} · {bca.bodyFatKg}kg</span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">Body Water</span>
                <span
                  className="stat-value"
                  style={{ fontSize: 14, color: mode === 'sahana' ? 'var(--danger)' : 'var(--success)' }}
                >
                  {bca.bodyWaterKg}kg
                </span>
                <span className="stat-sub">Goal {waterTargetLiters}L/day</span>
              </div>
            </div>

            <div className="stat-grid">
              <div className="stat-tile">
                <span className="stat-label">Skel. Muscle</span>
                <span className="stat-value" style={{ fontSize: 14 }}>
                  {bca.skeletalMuscleKg}kg
                </span>
                <span className="stat-sub">{mode === 'sahana' ? 'Ref 18.6–22.8' : 'Build lean'}</span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">Protein / Bone</span>
                <span className="stat-value" style={{ fontSize: 14 }}>
                  {bca.proteinMassKg} / {bca.boneMassKg}
                </span>
                <span className="stat-sub">Goal {proteinTargetG}g P/day</span>
              </div>
              <div className="stat-tile">
                <span className="stat-label">BMR</span>
                <span className="stat-value" style={{ fontSize: 14 }}>
                  {bca.bmrKcal}
                </span>
                <span className="stat-sub">Ideal {bca.idealWeightKg}kg</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 2 }}>
              {bca.keyPriorities.map((tip, i) => (
                <div key={i} style={{ display: 'flex', gap: 7, fontSize: 12, lineHeight: 1.45, color: 'var(--text-secondary)' }}>
                  <Sparkles size={13} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* iPhone Lock-Screen Recurring Alerts Setup */}
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 11 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14 }}>
            <Bell size={15} color="var(--accent-secondary)" />
            Daily iPhone Lock-Screen Reminders
          </div>

          <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
            {mode === 'sahana'
              ? 'Includes 6 timed hydration alerts (8:30 AM – 8:30 PM) tailored to raise Sahana’s low body water (22.8 kg → 3.1L/day), plus daily Gym Time & 9:15 PM Google Drive log alerts!'
              : 'Includes 5 hydration alerts (3.8L/day for 84 kg), daily S R Bristol Fit gym time, and a 9:15 PM protein + Google Drive check-in reminder!'}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div className="form-field">
              <label className="form-label">Daily Gym Time</label>
              <input
                type="time"
                className="text-input mono"
                value={cfg.gymTime}
                onChange={(e) => updateCfg({ gymTime: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Log Reminder (Pre-10PM)</label>
              <input
                type="time"
                className="text-input mono"
                value={cfg.checkinTime}
                onChange={(e) => updateCfg({ checkinTime: e.target.value })}
              />
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 11px',
              borderRadius: 12,
              background: 'var(--bg-input)',
              cursor: 'pointer',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <Droplets size={15} color="var(--accent-secondary)" />
              {mode === 'sahana'
                ? '6× Daily Water Alerts (3.1L BCA Goal)'
                : '5× Daily Water Alerts (3.8L Goal)'}
            </span>
            <input
              type="checkbox"
              checked={cfg.waterRemindersEnabled}
              onChange={(e) => updateCfg({ waterRemindersEnabled: e.target.checked })}
              style={{ width: 18, height: 18, accentColor: 'var(--accent)' }}
            />
          </label>

          <button type="button" className="btn btn-primary" onClick={handleInstallIphoneAlerts}>
            <CalendarPlus size={16} /> Add Daily Alerts to iPhone Lock Screen
          </button>

          <button type="button" className="btn btn-ghost btn-sm" onClick={handleEnableWebNotif}>
            {notifPerm === 'granted' ? (
              <>
                <CheckCircle2 size={14} color="var(--success)" /> Send Test In-App Notification
              </>
            ) : (
              <>
                <ShieldAlert size={14} /> Enable In-App Safari Notifications (PWA)
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
