export type UserMode = 'akash' | 'sahana';

export type BudgetTier = 'budget' | 'balanced' | 'premium';

export type AppTab = 'workout' | 'nutrition' | 'budget' | 'chat';

export interface ExerciseItem {
  id: string;
  name: string;
  zone: string;
  sets: number;
  reps: string;
  targetWeight: string;
  restSec: number;
  formCue: string;
  avoidCue: string;
  swapOption: string;
}

export interface MealItem {
  id: string;
  slot: string;
  title: string;
  details: string;
  proteinG: number;
  calories: number;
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
    eatToday: MealItem[];
    avoidToday: string[];
  };
}

export interface ExerciseLog {
  exerciseId: string;
  name: string;
  completedSets: number;
  weightUsed: string;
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
  rpe: number; // 1-10 effort
  soreness: 'none' | 'mild' | 'moderate' | 'high';
  bodyWeightKg?: number;
  notes: string;
  updatedAt: string;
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
  notes: string;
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
