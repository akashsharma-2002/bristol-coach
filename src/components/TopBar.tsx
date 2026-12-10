import React from 'react';
import { Bell, RefreshCw, Settings } from 'lucide-react';

interface TopBarProps {
  isDriveConnected: boolean;
  isSyncing: boolean;
  onSyncNow: () => void;
  onOpenReminders: () => void;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  isDriveConnected,
  isSyncing,
  onSyncNow,
  onOpenReminders,
  onOpenSettings,
}) => {
  return (
    <header className="rf-topbar">
      <div className="rf-logo">
        <span className="rf-logo-bars" aria-hidden="true">
          <span className="rf-logo-bar" />
          <span className="rf-logo-bar" />
        </span>
        <span className="rf-logo-text">RepFuel</span>
      </div>

      <div className="rf-top-actions">
        <button
          type="button"
          className={`rf-icon-btn ${isSyncing ? 'syncing' : ''}`}
          onClick={onSyncNow}
          aria-label="Sync with Google Drive"
          title={isDriveConnected ? 'Synced to 1TB Google Drive' : 'Tap to sync Drive'}
        >
          <RefreshCw size={16} />
          {isDriveConnected && <span className="rf-drive-dot" />}
        </button>

        <button
          type="button"
          className="rf-icon-btn"
          onClick={onOpenReminders}
          aria-label="Notifications and BCA Report"
          title="Water/Gym Reminders & Body Report"
        >
          <Bell size={17} />
        </button>

        <button
          type="button"
          className="rf-icon-btn"
          onClick={onOpenSettings}
          aria-label="Settings"
          title="Drive Bridge & Profile Settings"
        >
          <Settings size={16} />
        </button>
      </div>
    </header>
  );
};
