import React, { useState } from 'react';
import { CheckCircle2, Cloud, Save, Smartphone, User, X } from 'lucide-react';
import { isHostedOnVercel, testDriveBridge } from '../services/driveSync';
import { DriveBridgeSettings, UserMode, UserProfile } from '../types';

interface SettingsSheetProps {
  mode: UserMode;
  settings: DriveBridgeSettings;
  profile: UserProfile;
  onSaveSettings: (next: DriveBridgeSettings) => void;
  onSaveProfile: (next: UserProfile) => void;
  onClose: () => void;
}

export const SettingsSheet: React.FC<SettingsSheetProps> = ({
  mode,
  settings,
  profile,
  onSaveSettings,
  onSaveProfile,
  onClose,
}) => {
  const [bridgeUrl, setBridgeUrl] = useState(settings.bridgeUrl);
  const [pin, setPin] = useState(settings.pin);
  const [defaultMode, setDefaultMode] = useState<UserMode>(settings.defaultMode);

  const [goal, setGoal] = useState(profile.goal);
  const [weightKg, setWeightKg] = useState(String(profile.weightKg));
  const [heightCm, setHeightCm] = useState(String(profile.heightCm));
  const [daysPerWeek, setDaysPerWeek] = useState(String(profile.daysPerWeek));
  const [notes, setNotes] = useState(profile.notes);

  const [testResult, setTestResult] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testDriveBridge(bridgeUrl, pin);
    setTesting(false);
    if (res.ok) {
      setTestResult('Connected to your 1TB Google Drive (WorkoutCoach)!');
    } else {
      setTestResult(`Error: ${res.error || 'Could not reach Apps Script URL'}`);
    }
  };

  const handleSave = () => {
    onSaveSettings({ bridgeUrl: bridgeUrl.trim(), pin: pin.trim(), defaultMode });
    onSaveProfile({
      ...profile,
      goal: goal.trim() || profile.goal,
      weightKg: Number(weightKg) || profile.weightKg,
      heightCm: Number(heightCm) || profile.heightCm,
      daysPerWeek: Number(daysPerWeek) || profile.daysPerWeek,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="section-header" style={{ marginBottom: 0 }}>
          <h3 className="section-title">Drive Sync &amp; Profile Settings</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Google Drive Apps Script Bridge */}
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14 }}>
            <Cloud size={15} color="var(--accent)" />
            1TB Google Drive Live Sync
          </div>
          <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
            {isHostedOnVercel()
              ? 'Connected automatically via your secure Vercel cloud proxy — works 24/7 on 5G even when your laptop is off! Leave blank to use the built-in cloud connection.'
              : 'Paste your private Google Apps Script Web App URL so both iPhones read/write directly to your Google Drive WorkoutCoach folder.'}
          </p>

          <div className="form-field">
            <label className="form-label">Apps Script Web App URL</label>
            <input
              type="url"
              className="text-input"
              placeholder="https://script.google.com/macros/s/.../exec"
              value={bridgeUrl}
              onChange={(e) => setBridgeUrl(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Private Passcode (ACCESS_PIN)</label>
            <input
              type="text"
              className="text-input mono"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={handleTest} disabled={testing}>
            <CheckCircle2 size={14} /> {testing ? 'Testing Drive…' : 'Test Google Drive Connection'}
          </button>

          {testResult && (
            <div style={{ fontSize: 12, color: testResult.startsWith('Error') ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>
              {testResult}
            </div>
          )}
        </div>

        {/* Default Mode for This iPhone */}
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14 }}>
            <Smartphone size={15} color="var(--accent-secondary)" />
            Default Mode on This iPhone
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className={`btn btn-sm ${defaultMode === 'akash' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setDefaultMode('akash')}
            >
              Akash (Non-Veg)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${defaultMode === 'sahana' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setDefaultMode('sahana')}
            >
              Sahana (Veg)
            </button>
          </div>
        </div>

        {/* Active User Profile */}
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14 }}>
            <User size={15} color="var(--accent)" />
            {mode === 'sahana' ? 'Sahana' : 'Akash'}&apos;s Profile (Read by Nightly Trainer)
          </div>

          <div className="form-field">
            <label className="form-label">Goal</label>
            <input type="text" className="text-input" value={goal} onChange={(e) => setGoal(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div className="form-field">
              <label className="form-label">Weight (kg)</label>
              <input type="number" className="text-input mono" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
            </div>
            <div className="form-field">
              <label className="form-label">Height (cm)</label>
              <input type="number" className="text-input mono" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} />
            </div>
            <div className="form-field">
              <label className="form-label">Days / wk</label>
              <input type="number" className="text-input mono" value={daysPerWeek} onChange={(e) => setDaysPerWeek(e.target.value)} />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Injuries / Food Preferences / Notes</label>
            <textarea className="text-area" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>

        <button type="button" className="btn btn-primary" onClick={handleSave}>
          <Save size={15} /> Save &amp; Sync
        </button>
      </div>
    </div>
  );
};
