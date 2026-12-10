import React from 'react';
import { Bell, Cloud, CloudOff, RefreshCw, Settings, Sparkles, Zap } from 'lucide-react';
import { UserMode } from '../types';

interface TopBarProps {
  mode: UserMode;
  dayNumber: number;
  isDriveConnected: boolean;
  isSyncing: boolean;
  onToggleMode: () => void;
  onSyncNow: () => void;
  onOpenReminders: () => void;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  mode,
  dayNumber,
  isDriveConnected,
  isSyncing,
  onToggleMode,
  onSyncNow,
  onOpenReminders,
  onOpenSettings,
}) => {
  const isSahana = mode === 'sahana';

  return (
    <header className="top-bar">
      <div className="brand-block">
        <div className="brand-eyebrow">
          <span>S R BRISTOL FIT · DAY {dayNumber}</span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              color: isDriveConnected ? 'var(--success)' : 'var(--text-muted)',
            }}
          >
            {isDriveConnected ? <Cloud size={11} /> : <CloudOff size={11} />}
            {isDriveConnected ? 'Drive' : 'Local'}
          </span>
        </div>
        <h1 className="brand-title">
          {isSahana ? "Sahana's Studio" : "Akash's Iron Lab"}
        </h1>
      </div>

      <div className="top-actions">
        {/* Iconic one-tap Sahana / Akash UI mode switch */}
        <button
          type="button"
          className="mode-switch-pill"
          onClick={onToggleMode}
          aria-label={isSahana ? 'Switch to Akash mode' : 'Switch to Sahana mode'}
        >
          {isSahana ? (
            <>
              <Zap size={13} />
              <span>Akash</span>
            </>
          ) : (
            <>
              <Sparkles size={13} />
              <span>Sahana</span>
            </>
          )}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenReminders}
          aria-label="Reminders and Body Report"
          title="iPhone Alerts & BCA Report"
        >
          <Bell size={15} />
        </button>

        <button
          type="button"
          className={`icon-btn ${isSyncing ? 'syncing' : ''}`}
          onClick={onSyncNow}
          aria-label="Sync with Google Drive"
          title="Sync with Google Drive"
        >
          <RefreshCw size={15} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          aria-label="Settings"
          title="Drive & Profile Settings"
        >
          <Settings size={15} />
        </button>
      </div>
    </header>
  );
};
