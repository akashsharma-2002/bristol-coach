export type UserMode = 'akash' | 'sahana';

export type BudgetTier = 'budget' | 'balanced' | 'premium';

export type AppTab = 'workout' | 'nutrition' | 'budget' | 'chat';

export type MotionType =
  | 'incline_walk'
  | 'elliptical_walk'
  | 'ankle_circles'
  | 'knee_circles'
  | 'wrist_circles'
  | 'neck_stretch'
  | 'dynamic_chest_stretch'
  | 'spine_stretch'
  | 'hip_flexor_stretch'
  | 'wall_calf_stretch'
  | 'chest_shoulder_stretch'
  | 'hamstring_stretch'
  | 'glute_stretch'
  | 'lower_back_stretch'
  | 'upper_back_stretch'
  | 'dynamic_stretch'
  | 'static_stretch'
  | 'bodyweight_squat'
  | 'incline_pushup'
  | 'dead_bug'
  | 'chest_press'
  | 'pec_fly'
  | 'shoulder_press'
  | 'tricep_pushdown'
  | 'lateral_raise'
  | 'leg_press'
  | 'leg_curl'
  | 'hip_abductor'
  | 'goblet_squat'
  | 'glute_bridge'
  | 'lat_pulldown'
  | 'seated_row'
  | 'plank_core';

export interface SetTarget {
  setNumber: number;
  targetReps: string;
  targetWeight: string;
  restSec: number;
  trainerCue?: string;
}

export interface ExerciseItem {
  id: string;
  phase?: 'warmup' | 'workout' | 'cooldown';
  name: string;
  zone: string;
  muscleGroup: string;
  motionType: MotionType;
  tempoLabel: string;
  sets: number;
  reps: string;
  targetWeight: string;
  restSec: number;
  setPlan: SetTarget[];
  formCue: string;
  avoidCue: string;
  swapOption: string;
}

export interface WeekRoadmapItem {
  day: number;
  title: string;
  shortTag: string;
  status: 'done' | 'today' | 'upcoming' | 'rest';
}

export interface MealItem {
  id: string;
  slot: string;
  title: string;
  details: string;
  cookMakes?: string;
  youHandle?: string;
  proteinG: number;
  calories: number;
}

export interface CookDailyBrief {
  morningVisit: string;
  eveningVisit: string;
  goldenRules: string[];
  youHandleSummary: string;
}

export interface DailyPlan {
  userId: UserMode;
  date: string;
  dayNumber: number;
  gym: string;
  focusTitle: string;
  focusSubtitle: string;
  coachNote: string;
  estimatedMinutes: number;
  weekRoadmap: WeekRoadmapItem[];
  recoveryTip: {
    title: string;
    recommendation: string;
  };
  whatNotToDo: string[];
  exercises: ExerciseItem[];
  nutrition: {
    dietType: 'non-veg' | 'veg';
    targetCalories: number;
    targetProteinG: number;
    targetCarbsG: number;
    targetFatG: number;
    waterTargetLiters: number;
    dailyCostEstimateInr: number;
    cookBrief?: CookDailyBrief;
    eatToday: MealItem[];
    avoidToday: string[];
  };
}

export interface SetLog {
  setNumber: number;
  weight: string;
  reps: string;
  done: boolean;
  completedAt?: string;
}

export interface ExerciseLog {
  exerciseId: string;
  name: string;
  completedSets: number;
  weightUsed: string;
  sets?: SetLog[];
  swapped: boolean;
  done: boolean;
}

export interface DailyLogEntry {
  date: string;
  dayNumber: number;
  workoutCompleted: boolean;
  exerciseLogs: Record<string, ExerciseLog>;
  completedMeals: string[];
  waterLiters: number;
  rpe: number;
  soreness: 'none' | 'mild' | 'moderate' | 'high';
  bodyWeightKg?: number;
  notes: string;
  updatedAt: string;
}

export interface BcaSnapshot {
  testDate: string;
  age: number;
  gender: 'Male' | 'Female';
  bmi: number;
  bodyFatPct: number;
  bodyFatKg: number;
  skeletalMuscleKg: number;
  muscleMassKg: number;
  proteinMassKg: number;
  bodyWaterKg: number;
  boneMassKg: number;
  visceralFatLevel: number;
  bmrKcal: number;
  score: number;
  idealWeightKg: number;
  keyPriorities: string[];
}

export interface UserProfile {
  name: string;
  dietType: 'non-veg' | 'veg';
  goal: string;
  daysPerWeek: number;
  heightCm: number;
  weightKg: number;
  budgetTier: BudgetTier;
  gym: string;
  gymReminderTime?: string;
  notes: string;
  bca?: BcaSnapshot;
}

export interface UserLogsDoc {
  userId: UserMode;
  profile: UserProfile;
  entries: DailyLogEntry[];
}

export interface ChatMessage {
  id: string;
  sender: 'akash' | 'sahana' | 'coach';
  mode: UserMode;
  text: string;
  timestamp: string;
  status: 'pending' | 'replied';
  actionType?: 'coach' | 'app_edit';
}

export interface ChatDoc {
  messages: ChatMessage[];
}

export interface DriveBridgeSettings {
  bridgeUrl: string;
  pin: string;
  defaultMode: UserMode;
}

export interface BudgetLineItem {
  item: string;
  qtyMonthly: string;
  monthlyInr: number;
  category: 'protein' | 'carbs' | 'produce' | 'healthy_fats' | 'supplement';
  note: string;
}
