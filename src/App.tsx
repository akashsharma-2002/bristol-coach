import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Coins, Dumbbell, MessageCircle, Utensils } from 'lucide-react';
import { BudgetView } from './components/BudgetView';
import { ChatView } from './components/ChatView';
import { NutritionView } from './components/NutritionView';
import { RemindersSheet } from './components/RemindersSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { TopBar } from './components/TopBar';
import { WorkoutView } from './components/WorkoutView';
import {
  DEFAULT_AKASH_LOGS,
  DEFAULT_AKASH_PLAN,
  DEFAULT_CHAT,
  DEFAULT_SAHANA_LOGS,
  DEFAULT_SAHANA_PLAN,
} from './data/defaultPlans';
import {
  askCloudAiCoach,
  isDriveConfigured,
  loadBridgeSettings,
  loadCachedState,
  pollChatFromDrive,
  pushDailyLogToDrive,
  saveBridgeSettings,
  saveCachedState,
  sendChatMessageToDrive,
  syncAllFromDrive,
} from './services/driveSync';
import {
  AppTab,
  BudgetTier,
  ChatDoc,
  ChatMessage,
  DailyLogEntry,
  DailyPlan,
  DriveBridgeSettings,
  UserLogsDoc,
  UserMode,
  UserProfile,
} from './types';

function createEmptyLog(date: string, dayNumber: number): DailyLogEntry {
  return {
    date,
    dayNumber,
    workoutCompleted: false,
    exerciseLogs: {},
    completedMeals: [],
    waterLiters: 0,
    rpe: 6,
    soreness: 'none',
    notes: '',
    updatedAt: new Date().toISOString(),
  };
}

export default function App() {
  const [settings, setSettings] = useState<DriveBridgeSettings>(() => loadBridgeSettings());
  const [mode, setMode] = useState<UserMode>(() => loadBridgeSettings().defaultMode);
  const [activeTab, setActiveTab] = useState<AppTab>('workout');
  const [showSettings, setShowSettings] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [chatDraft, setChatDraft] = useState('');

  const cached = useMemo(() => loadCachedState(), []);
  const [akashPlan, setAkashPlan] = useState<DailyPlan>(cached?.akash_plan || DEFAULT_AKASH_PLAN);
  const [sahanaPlan, setSahanaPlan] = useState<DailyPlan>(cached?.sahana_plan || DEFAULT_SAHANA_PLAN);
  const [akashLogs, setAkashLogs] = useState<UserLogsDoc>(cached?.akash_logs || DEFAULT_AKASH_LOGS);
  const [sahanaLogs, setSahanaLogs] = useState<UserLogsDoc>(cached?.sahana_logs || DEFAULT_SAHANA_LOGS);
  const [chatDoc, setChatDoc] = useState<ChatDoc>(cached?.chat || DEFAULT_CHAT);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  useEffect(() => {
    const meta = document.getElementById('theme-color-meta');
    if (meta) {
      meta.setAttribute('content', mode === 'sahana' ? '#FDF8F7' : '#F7F9F5');
    }
    document.title = mode === 'sahana' ? 'RepFuel · Sahana' : 'RepFuel · Akash';
  }, [mode]);

  useEffect(() => {
    saveCachedState({
      akash_plan: akashPlan,
      sahana_plan: sahanaPlan,
      akash_logs: akashLogs,
      sahana_logs: sahanaLogs,
      chat: chatDoc,
    });
  }, [akashPlan, sahanaPlan, akashLogs, sahanaLogs, chatDoc]);

  const driveConnected = isDriveConfigured(settings);

  const handleSyncAll = useCallback(
    async (silent = false) => {
      if (!driveConnected) {
        if (!silent) showToast('Add your Drive Bridge URL in Settings to cloud-sync');
        return;
      }
      setIsSyncing(true);
      const res = await syncAllFromDrive(settings);
      setIsSyncing(false);
      if (res.ok && res.data) {
        if (res.data.akash_plan?.exercises) setAkashPlan(res.data.akash_plan);
        if (res.data.sahana_plan?.exercises) setSahanaPlan(res.data.sahana_plan);
        if (res.data.akash_logs?.profile) setAkashLogs(res.data.akash_logs);
        if (res.data.sahana_logs?.profile) setSahanaLogs(res.data.sahana_logs);
        if (res.data.chat?.messages) setChatDoc(res.data.chat);
        if (!silent) showToast('Synced with 1TB Google Drive ✓');
      } else if (!silent) {
        showToast(res.error || 'Could not reach Google Drive');
      }
    },
    [driveConnected, settings, showToast]
  );

  useEffect(() => {
    if (driveConnected) {
      handleSyncAll(true);
    }
  }, [driveConnected, handleSyncAll]);

  const currentPlan = mode === 'sahana' ? sahanaPlan : akashPlan;
  const currentLogsDoc = mode === 'sahana' ? sahanaLogs : akashLogs;

  const todayLog: DailyLogEntry = useMemo(() => {
    const found = currentLogsDoc.entries.find((e) => e.date === currentPlan.date);
    return found || createEmptyLog(currentPlan.date, currentPlan.dayNumber);
  }, [currentLogsDoc.entries, currentPlan.date, currentPlan.dayNumber]);

  const handleUpdateTodayLog = async (updatedEntry: DailyLogEntry, pushToCloud = false) => {
    const updater = (prev: UserLogsDoc): UserLogsDoc => {
      const idx = prev.entries.findIndex((e) => e.date === updatedEntry.date);
      const nextEntries =
        idx >= 0
          ? prev.entries.map((e, i) => (i === idx ? updatedEntry : e))
          : [...prev.entries, updatedEntry];
      return { ...prev, entries: nextEntries };
    };

    if (mode === 'sahana') {
      setSahanaLogs(updater);
    } else {
      setAkashLogs(updater);
    }

    if (pushToCloud) {
      const res = await pushDailyLogToDrive(settings, mode, updatedEntry, currentLogsDoc.profile);
      if (res.ok) {
        showToast('Saved to Google Drive ✓');
      } else if (settings.bridgeUrl) {
        showToast('Saved offline (will retry Drive)');
      }
    }
  };

  const handleSaveProfile = async (nextProfile: UserProfile) => {
    if (mode === 'sahana') {
      setSahanaLogs((prev) => ({ ...prev, profile: nextProfile }));
    } else {
      setAkashLogs((prev) => ({ ...prev, profile: nextProfile }));
    }
    const res = await pushDailyLogToDrive(settings, mode, todayLog, nextProfile);
    showToast(res.ok ? 'Profile synced to Drive ✓' : 'Profile saved locally');
  };

  const handleChangeBudgetTier = (tier: BudgetTier) => {
    // Update both profiles' selected grocery tier so Budget & Eat stay seamlessly synced for the shared household!
    const nextAkash = { ...akashLogs.profile, budgetTier: tier };
    const nextSahana = { ...sahanaLogs.profile, budgetTier: tier };
    setAkashLogs((prev) => ({ ...prev, profile: nextAkash }));
    setSahanaLogs((prev) => ({ ...prev, profile: nextSahana }));
    const activeNextProfile = mode === 'sahana' ? nextSahana : nextAkash;
    pushDailyLogToDrive(settings, mode, todayLog, activeNextProfile);
    showToast(
      `Switched Eat & Budget to ${
        tier === 'budget' ? 'Smart Budget (No Whey)' : tier === 'balanced' ? 'Balanced (+Whey)' : 'Zero-Prep Premium'
      } ✓`
    );
  };

  const handleSendChat = async (text: string, actionType: 'coach' | 'app_edit') => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: mode,
      mode,
      text,
      timestamp: new Date().toISOString(),
      status: 'pending',
      actionType,
    };

    setChatDoc((prev) => ({ messages: [...prev.messages, userMsg] }));

    // Try 24/7 Cloud AI Coach on Vercel first for coaching questions (works even if laptop is off!)
    if (actionType === 'coach') {
      const completedEx = currentPlan.exercises
        .filter((ex) => todayLog.exerciseLogs[ex.id]?.done)
        .map((ex) => ex.name);
      const cloudRes = await askCloudAiCoach({
        mode,
        text,
        history: chatDoc.messages,
        context: {
          dayNumber: currentPlan.dayNumber,
          focusTitle: currentPlan.focusTitle,
          completedExercises: completedEx,
          totalExercises: currentPlan.exercises.length,
          completedMealsCount: todayLog.completedMeals.length,
          waterLiters: todayLog.waterLiters,
          waterTargetLiters: currentPlan.nutrition.waterTargetLiters,
          rpe: todayLog.rpe,
          soreness: todayLog.soreness,
          budgetTier: currentLogsDoc.profile.budgetTier,
          goal: currentLogsDoc.profile.goal,
          bca: currentLogsDoc.profile.bca,
        },
      });

      if (cloudRes.ok && cloudRes.reply) {
        const repliedUserMsg: ChatMessage = { ...userMsg, status: 'replied' };
        const coachReply: ChatMessage = {
          id: `coach-${Date.now() + 1}`,
          sender: 'coach',
          mode,
          text: cloudRes.reply,
          timestamp: new Date().toISOString(),
          status: 'replied',
          actionType: 'coach',
        };
        setChatDoc((prev) => ({
          messages: [
            ...prev.messages.filter((m) => m.id !== userMsg.id),
            repliedUserMsg,
            coachReply,
          ],
        }));
        if (driveConnected) {
          await sendChatMessageToDrive(settings, repliedUserMsg);
          await sendChatMessageToDrive(settings, coachReply);
        }
        return;
      }
    }

    if (!driveConnected) {
      showToast('Connect your Google Drive bridge in Settings so messages reach your AI coach!');
      return;
    }

    const res = await sendChatMessageToDrive(settings, userMsg);
    if (res.ok && res.chat) {
      setChatDoc(res.chat);
      showToast(
        actionType === 'app_edit'
          ? 'App change sent to Drive · Mac Antigravity will update & deploy ✓'
          : 'Sent to Drive · Real AI Trainer will reply shortly ✓'
      );
    } else if (res.error) {
      showToast(res.error);
    }
  };

  const handleRefreshChat = async () => {
    const res = await pollChatFromDrive(settings);
    if (res.ok && res.chat?.messages) {
      setChatDoc(res.chat);
    }
  };

  const handleSelectMode = (next: UserMode) => {
    if (next === mode) return;
    setMode(next);
    showToast(next === 'sahana' ? 'Switched to Sahana (Veg)' : 'Switched to Akash (Non-Veg)');
  };

  const handleAskAboutExercise = (exerciseName: string) => {
    setChatDraft(
      `I'm at S R Bristol Fit doing "${exerciseName}" — can you give me a quick form tip or alternate machine?`
    );
    setActiveTab('chat');
  };

  const pendingRepliesCount = chatDoc.messages.filter(
    (m) => m.sender !== 'coach' && m.status === 'pending'
  ).length;

  return (
    <div className="app-shell" data-theme={mode}>
      <div className="app-frame">
        <TopBar
          isDriveConnected={driveConnected}
          isSyncing={isSyncing}
          onSyncNow={() => handleSyncAll(false)}
          onOpenReminders={() => setShowReminders(true)}
          onOpenSettings={() => setShowSettings(true)}
        />

        {toast && <div className="toast">{toast}</div>}

        <main className="rf-main" key={`${mode}-${activeTab}`}>
          {activeTab === 'workout' && (
            <WorkoutView
              mode={mode}
              plan={currentPlan}
              todayLog={todayLog}
              onSelectMode={handleSelectMode}
              onUpdateLog={handleUpdateTodayLog}
              onAskCoachAboutExercise={handleAskAboutExercise}
            />
          )}

          {activeTab === 'nutrition' && (
            <NutritionView
              mode={mode}
              plan={currentPlan}
              selectedTier={currentLogsDoc.profile.budgetTier || 'balanced'}
              todayLog={todayLog}
              onSelectMode={handleSelectMode}
              onChangeTier={handleChangeBudgetTier}
              onUpdateLog={handleUpdateTodayLog}
              onOpenReminders={() => setShowReminders(true)}
            />
          )}

          {activeTab === 'budget' && (
            <BudgetView
              mode={mode}
              selectedTier={currentLogsDoc.profile.budgetTier || 'balanced'}
              onChangeTier={handleChangeBudgetTier}
            />
          )}

          {activeTab === 'chat' && (
            <ChatView
              mode={mode}
              plan={currentPlan}
              messages={chatDoc.messages}
              isDriveConnected={driveConnected}
              draftText={chatDraft}
              onClearDraft={() => setChatDraft('')}
              onSendMessage={handleSendChat}
              onRefreshChat={handleRefreshChat}
              onOpenSettings={() => setShowSettings(true)}
            />
          )}
        </main>

        {/* RepFuel 4-Tab Pill Navigation Dock */}
        <nav className="rf-dock" aria-label="Main navigation">
          <button
            type="button"
            className={`rf-dock-btn ${activeTab === 'workout' ? 'active' : ''}`}
            onClick={() => setActiveTab('workout')}
          >
            <Dumbbell size={20} />
            <span>Train</span>
          </button>

          <button
            type="button"
            className={`rf-dock-btn ${activeTab === 'nutrition' ? 'active' : ''}`}
            onClick={() => setActiveTab('nutrition')}
          >
            <Utensils size={20} />
            <span>Eat</span>
          </button>

          <button
            type="button"
            className={`rf-dock-btn ${activeTab === 'budget' ? 'active' : ''}`}
            onClick={() => setActiveTab('budget')}
          >
            <Coins size={20} />
            <span>Budget</span>
          </button>

          <button
            type="button"
            className={`rf-dock-btn ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
            style={{ position: 'relative' }}
          >
            <MessageCircle size={20} />
            <span>Chat</span>
            {pendingRepliesCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 22,
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: 'var(--accent)',
                }}
              />
            )}
          </button>
        </nav>

        {showReminders && (
          <RemindersSheet
            mode={mode}
            profile={currentLogsDoc.profile}
            waterTargetLiters={currentPlan.nutrition.waterTargetLiters}
            proteinTargetG={currentPlan.nutrition.targetProteinG}
            onClose={() => setShowReminders(false)}
            onToast={showToast}
          />
        )}

        {showSettings && (
          <SettingsSheet
            mode={mode}
            settings={settings}
            profile={currentLogsDoc.profile}
            onSaveSettings={(next) => {
              setSettings(next);
              saveBridgeSettings(next);
              showToast('Settings saved ✓');
            }}
            onSaveProfile={handleSaveProfile}
            onClose={() => setShowSettings(false)}
          />
        )}
      </div>
    </div>
  );
}
