import { UserMode, UserProfile } from '../types';

export interface ReminderConfig {
  gymTime: string; // "18:00"
  checkinTime: string; // "21:15"
  waterRemindersEnabled: boolean;
}

const REMINDER_KEY_PREFIX = 'bristol_coach_reminders_v1_';

export function loadReminderConfig(mode: UserMode): ReminderConfig {
  try {
    const raw = localStorage.getItem(`${REMINDER_KEY_PREFIX}${mode}`);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    gymTime: '18:00',
    checkinTime: '21:15',
    waterRemindersEnabled: true,
  };
}

export function saveReminderConfig(mode: UserMode, cfg: ReminderConfig): void {
  try {
    localStorage.setItem(`${REMINDER_KEY_PREFIX}${mode}`, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function getWaterPaceStatus(
  currentLiters: number,
  targetLiters: number
): { expectedByNow: number; behindLiters: number; message: string; isBehind: boolean } {
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;
  // Active hydration window: 7:30 AM to 9:30 PM (14 hours)
  const progress = Math.min(1, Math.max(0, (hour - 7.5) / 14));
  const expectedByNow = Math.round(targetLiters * progress * 4) / 4;
  const behindLiters = Math.max(0, Math.round((expectedByNow - currentLiters) * 4) / 4);

  if (currentLiters >= targetLiters) {
    return {
      expectedByNow,
      behindLiters: 0,
      isBehind: false,
      message: `Target hit! You've reached ${currentLiters.toFixed(2)}L today.`,
    };
  }
  if (behindLiters >= 0.4) {
    return {
      expectedByNow,
      behindLiters,
      isBehind: true,
      message: `Drink 1–2 glasses now — you're ~${behindLiters.toFixed(2)}L behind pace for this hour (goal ${targetLiters}L).`,
    };
  }
  return {
    expectedByNow,
    behindLiters,
    isBehind: false,
    message: `Great hydration pace! Keep sipping every 2 hours to reach ${targetLiters}L.`,
  };
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}

export function sendInstantTestNotification(mode: UserMode, targetLiters: number): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  const title =
    mode === 'sahana'
      ? '💧 Sahana Hydration & Strength Reminder'
      : '🏋️ Akash Gym & Protein Reminder';
  const body =
    mode === 'sahana'
      ? `Drink 350 ml water now! Your BCA showed low body water (22.8 kg) — let's hit ${targetLiters}L today.`
      : `Stay on track for ${targetLiters}L water + 155g protein today before S R Bristol Fit!`;
  new Notification(title, { body });
  return true;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIcsDateTimeLocal(hour: number, minute: number): string {
  const d = new Date();
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}T${pad2(hour)}${pad2(minute)}00`;
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

/**
 * Generates a native iOS Calendar (.ics) file with daily recurring lock-screen alerts
 * that work 100% reliably on iPhone 16 Pro & iPhone 18 Pro even when Safari is closed!
 */
export function downloadIphoneRemindersIcs(
  mode: UserMode,
  profile: UserProfile,
  cfg: ReminderConfig,
  waterTargetLiters: number,
  proteinTargetG: number
): void {
  const [gymH, gymM] = cfg.gymTime.split(':').map((n) => Number(n) || 0);
  const [chkH, chkM] = cfg.checkinTime.split(':').map((n) => Number(n) || 0);

  interface EventSpec {
    uid: string;
    hour: number;
    minute: number;
    durationMin: number;
    summary: string;
    description: string;
  }

  const events: EventSpec[] = [];

  // 1. Daily Gym Session Reminder
  events.push({
    uid: `bristol-gym-${mode}@bristolcoach.local`,
    hour: gymH,
    minute: gymM,
    durationMin: 60,
    summary:
      mode === 'sahana'
        ? '🏋️‍♀️ S R Bristol Fit — Sahana Strength & Toning'
        : '🏋️ S R Bristol Fit — Akash Training Session',
    description:
      mode === 'sahana'
        ? `Open Bristol Coach on your Home Screen! Priority: build skeletal muscle (16.1 -> 18.6+ kg) & bone strength, mark every set done to sync Google Drive.`
        : `Open Bristol Coach on your Home Screen! 84 kg recomp target: mark every set & weight done so tonight's 10 PM automation builds tomorrow's progression.`,
  });

  // 2. Daily Pre-10PM Drive Log Reminder
  events.push({
    uid: `bristol-checkin-${mode}@bristolcoach.local`,
    hour: chkH,
    minute: chkM,
    durationMin: 15,
    summary:
      mode === 'sahana'
        ? '📝 Sahana Daily Log (Before 10 PM Trainer Sync)'
        : '📝 Akash Daily Log & Protein Check (Before 10 PM)',
    description:
      mode === 'sahana'
        ? `Check off today's meals (${proteinTargetG}g veg protein), final water (${waterTargetLiters}L), and RPE/soreness in Bristol Coach so the 10 PM automation builds tomorrow's plan!`
        : `Check off today's meals (${proteinTargetG}g protein), water (${waterTargetLiters}L), and save your gym sets before the 10 PM automation creates tomorrow's plan!`,
  });

  // 3. Timed Hydration Reminders (extra critical for Sahana's low 22.8 kg BCA body water!)
  if (cfg.waterRemindersEnabled) {
    const slots =
      mode === 'sahana'
        ? [
            { h: 8, m: 30, label: 'Morning 500 ml (Start strong — BCA Body Water Low: 22.8 kg)' },
            { h: 11, m: 0, label: 'Mid-Morning 500 ml + stretch' },
            { h: 13, m: 30, label: 'Lunch Hydration 500 ml (Target 1.5L by 2 PM)' },
            { h: 16, m: 0, label: 'Pre-Gym 500 ml (Don’t lift dehydrated!)' },
            { h: 18, m: 45, label: 'Post-Gym 600 ml + electrolytes' },
            { h: 20, m: 30, label: 'Final 500 ml to hit 3.1L today!' },
          ]
        : [
            { h: 9, m: 0, label: 'Morning 750 ml + protein breakfast' },
            { h: 12, m: 30, label: 'Midday 750 ml (Target 1.5L by lunch)' },
            { h: 16, m: 0, label: 'Pre-Gym 750 ml + banana/coffee' },
            { h: 19, m: 0, label: 'Post-Gym 750 ml + protein recovery' },
            { h: 21, m: 0, label: 'Final 500–750 ml to finish 3.8L goal' },
          ];

    slots.forEach((slot, idx) => {
      events.push({
        uid: `bristol-water-${mode}-${idx}@bristolcoach.local`,
        hour: slot.h,
        minute: slot.m,
        durationMin: 10,
        summary: `💧 ${profile.name} Water Check: ${slot.label.split(' (')[0]}`,
        description: `${slot.label}. Tap +250ml/+500ml in Bristol Coach Eat/Avoid tab to log to Drive.`,
      });
    });
  }

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bristol Coach//Akash & Sahana//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:Bristol Coach (${profile.name})`,
  ];

  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  for (const ev of events) {
    const dtStart = formatIcsDateTimeLocal(ev.hour, ev.minute);
    const endTotalMin = ev.hour * 60 + ev.minute + ev.durationMin;
    const endH = Math.floor(endTotalMin / 60) % 24;
    const endM = endTotalMin % 60;
    const dtEnd = formatIcsDateTimeLocal(endH, endM);

    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
      `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:${escapeIcs(ev.summary)}`,
      `DESCRIPTION:${escapeIcs(ev.description)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcs(ev.summary)}`,
      'TRIGGER:-PT5M',
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bristol-coach-${mode}-reminders.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
