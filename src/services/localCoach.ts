import { getTierTotal } from '../data/dietBudget';
import { DailyLogEntry, DailyPlan, UserMode, UserProfile } from '../types';

export function generateInstantCoachReply(
  userText: string,
  mode: UserMode,
  plan: DailyPlan,
  todayLog: DailyLogEntry,
  profile: UserProfile
): string {
  const q = userText.toLowerCase();
  const isSahana = mode === 'sahana';
  const name = isSahana ? 'Sahana' : 'Akash';

  const completedExercises = plan.exercises.filter((ex) => {
    const log = todayLog.exerciseLogs[ex.id];
    return log?.sets?.length ? log.sets.every((s) => s.done) : Boolean(log?.done);
  });
  const remainingExercises = plan.exercises.filter(
    (ex) => !completedExercises.some((c) => c.id === ex.id)
  );

  const eatenSet = new Set(todayLog.completedMeals);
  const eatenProtein = plan.nutrition.eatToday
    .filter((m) => eatenSet.has(m.id))
    .reduce((s, m) => s + m.proteinG, 0);
  const eatenCalories = plan.nutrition.eatToday
    .filter((m) => eatenSet.has(m.id))
    .reduce((s, m) => s + m.calories, 0);
  const leftProtein = Math.max(0, plan.nutrition.targetProteinG - eatenProtein);
  const leftCals = Math.max(0, plan.nutrition.targetCalories - eatenCalories);

  // 1. Busy machine / exercise swap / specific exercise form question
  const matchedEx = plan.exercises.find((ex) => {
    const words = ex.name
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length >= 4 && !['machine', 'seated', 'cable', 'warm'].includes(w));
    return words.some((w) => q.includes(w));
  });

  if (matchedEx && (q.includes('busy') || q.includes('swap') || q.includes('alt') || q.includes('replace'))) {
    return `No problem, ${name}! If **${matchedEx.name}** is busy at S R Bristol Fit:\n\n• Swap to: ${matchedEx.swapOption}\n• Keep the same ${matchedEx.sets} sets × ${matchedEx.reps} (${matchedEx.restSec}s rest)\n• Key form cue: ${matchedEx.formCue}\n\nTap "Machine busy?" on that card so your Drive log records the swap!`;
  }

  if (matchedEx) {
    return `Form check for **${matchedEx.name}** (${matchedEx.zone}):\n\n• Target: ${matchedEx.sets} sets × ${matchedEx.reps} at ${matchedEx.targetWeight} (${matchedEx.restSec}s rest)\n• Muscles worked: ${matchedEx.muscleGroup}\n• Do this: ${matchedEx.formCue}\n• Avoid: ${matchedEx.avoidCue}\n• If busy, swap to: ${matchedEx.swapOption}`;
  }

  if (q.includes('busy') || q.includes('swap') || q.includes('alternate')) {
    const swaps = remainingExercises
      .slice(0, 4)
      .map((ex) => `• ${ex.name} → ${ex.swapOption}`)
      .join('\n');
    return `Busy floor swaps at S R Bristol Fit:\n\n${swaps || 'All stations completed today!'}\n\nTell me which machine is occupied and I’ll adjust your exact weight too.`;
  }

  // 2. What to train today / workout summary
  if (q.includes('train') || q.includes('workout') || q.includes('exercise') || q.includes('plan') || q.includes('today')) {
    if (remainingExercises.length === 0) {
      return `Amazing work, ${name}! You completed all ${plan.exercises.length} exercises for Day ${plan.dayNumber}!\n\nNext step: ${plan.recoveryTip.recommendation}\nMake sure your meals & water are logged before 10 PM so Day ${plan.dayNumber + 1} generates automatically.`;
    }
    const list = remainingExercises
      .map((ex, i) => `${i + 1}. ${ex.name} — ${ex.sets}×${ex.reps} (${ex.targetWeight})`)
      .join('\n');
    return `Here’s what’s left for **${plan.focusTitle}** (${completedExercises.length}/${plan.exercises.length} done):\n\n${list}\n\nStart light on Set 1, rest ${remainingExercises[0].restSec}s between sets, and tap "Complete set" on each card to save to Drive!`;
  }

  // 3. Ate out / heavy lunch / biryani / cheat meal adjustment
  if (q.includes('biryani') || q.includes('pizza') || q.includes('burger') || q.includes('ate out') || q.includes('heavy') || q.includes('cheat') || q.includes('adjust dinner')) {
    return isSahana
      ? `Totally fine, Sahana — one heavy meal never ruins progress! Here’s your smart Vegetarian dinner reset (keeping your 1,420 kcal / 92g protein BCA goal intact):\n\n• Skip rice/roti tonight and go high-protein + light: 120g tawa-grilled tofu or low-fat paneer + sautéed palak/cucumber salad + 1 cup buttermilk.\n• Drink an extra 500 ml water + take a 15-min easy walk after dinner.\n• Never starve tomorrow morning — resume normal breakfast!`
      : `All good, Akash — one heavy meal won’t derail your 84 kg recomp! Here’s your Non-Veg dinner fix:\n\n• Skip rice/roti tonight: have 180g grilled chicken breast (or 5 egg whites + 1 whole egg bhurji) + big cucumber-onion salad.\n• Add 500 ml water + a 15-min walk after dinner to blunt the carb spike.\n• Back to normal Day ${plan.dayNumber + 1} nutrition tomorrow — no guilt!`;
  }

  // 4. Food / diet / eat / protein / calories
  if (q.includes('eat') || q.includes('food') || q.includes('meal') || q.includes('diet') || q.includes('protein') || q.includes('calorie') || q.includes('dinner') || q.includes('lunch') || q.includes('breakfast')) {
    const pendingMeals = plan.nutrition.eatToday.filter((m) => !eatenSet.has(m.id));
    const nextMeal = pendingMeals[0];
    return `${name}’s fuel status today (${plan.nutrition.dietType === 'veg' ? 'Vegetarian' : 'Non-Veg'}):\n\n• Eaten so far: ${eatenCalories} / ${plan.nutrition.targetCalories} kcal · ${eatenProtein} / ${plan.nutrition.targetProteinG}g protein\n• Remaining: ~${leftCals} kcal & ${leftProtein}g protein\n${nextMeal ? `• Up next (${nextMeal.slot.split(' (')[0]}): ${nextMeal.title} (${nextMeal.proteinG}g protein)` : '• All planned meals checked off today!'}\n• Avoid: ${plan.nutrition.avoidToday[0]}`;
  }

  // 5. Water / hydration
  if (q.includes('water') || q.includes('hydrat') || q.includes('drink') || q.includes('thirst')) {
    const leftWater = Math.max(0, plan.nutrition.waterTargetLiters - todayLog.waterLiters);
    return isSahana
      ? `Sahana Hydration Check (HIGH PRIORITY from your Dec 7 BCA — Body Water was Low at 22.8 kg):\n\n• Logged today: ${todayLog.waterLiters.toFixed(2)}L / ${plan.nutrition.waterTargetLiters.toFixed(1)}L\n• Remaining: ${leftWater.toFixed(2)}L (${Math.ceil(leftWater / 0.25)} glasses)\n• Tip: Drink 300–400 ml every 2 hours and tap the Bell icon 🔔 to add 6 daily iPhone lock-screen water alerts!`
      : `Akash Hydration Check (84 kg training target: ${plan.nutrition.waterTargetLiters.toFixed(1)}L):\n\n• Logged today: ${todayLog.waterLiters.toFixed(2)}L / ${plan.nutrition.waterTargetLiters.toFixed(1)}L\n• Remaining: ${leftWater.toFixed(2)}L (${Math.ceil(leftWater / 0.25)} glasses)\n• Add +500 ml with electrolytes if you use S R Bristol Fit’s Sauna or Steam Room today.`;
  }

  // 6. BCA / body composition / weight / fat / muscle / bone
  if (q.includes('bca') || q.includes('fat') || q.includes('muscle') || q.includes('bone') || q.includes('bmr') || q.includes('weight') || q.includes('visceral')) {
    if (isSahana && profile.bca) {
      return `Sahana’s Dec 7 BCA Roadmap (54 kg · 154 cm · Score ${profile.bca.score}/100):\n\n• Don’t crash diet! Your weight (BMI 23.0) is normal — your real win is recomposition:\n  1. Build Skeletal Muscle (${profile.bca.skeletalMuscleKg} → 18.6+ kg) & Bone Mass (${profile.bca.boneMassKg} → 2.0+ kg) via 4 days/wk strength machines\n  2. Fix Low Protein (${profile.bca.proteinMassKg} kg) with 92g veg protein/day at ~1,420 kcal\n  3. Fix Low Body Water (${profile.bca.bodyWaterKg} kg) with 3.1L/day\n  4. Visceral Fat (10 → <8) drops naturally as muscle raises your 1,041 kcal BMR!`;
    }
    return `Akash’s Recomposition Baseline (182 cm · 84 kg · BMI 25.4):\n\n• Est. BMR: ~1,860 kcal · Maintenance ~2,600 kcal\n• Daily Sweet Spot: ~2,180 kcal + 155g Non-Veg protein + 3.8L water\n• Target: Trim ~6–7 kg body fat while adding beginner lean muscle (77–78 kg athletic look) over the next 12–16 weeks at S R Bristol Fit.`;
  }

  // 7. Budget / cost / money / grocery
  if (q.includes('budget') || q.includes('cost') || q.includes('price') || q.includes('money') || q.includes('grocery') || q.includes('rupee')) {
    const tier = profile.budgetTier || 'balanced';
    const ak = getTierTotal('akash', tier);
    const sa = getTierTotal('sahana', tier);
    return `Bengaluru Monthly Diet Budget (${tier} tier):\n\n• Akash (Non-Veg · 155g P): ₹${ak.toLocaleString('en-IN')}/mo\n• Sahana (Veg · 92g P): ₹${sa.toLocaleString('en-IN')}/mo\n• Combined Both: ₹${(ak + sa).toLocaleString('en-IN')}/mo (~₹${Math.round((ak + sa) / 30)}/day)\n\nSwitch to the Budget tab anytime to toggle Budget / Balanced / Premium and see the full item-by-item grocery list!`;
  }

  // 8. Sauna / steam / ice bath / red light / sore / recovery
  if (q.includes('sauna') || q.includes('steam') || q.includes('ice') || q.includes('red light') || q.includes('sore') || q.includes('pain') || q.includes('recovery')) {
    return `S R Bristol Fit Recovery Advice for ${name}:\n\n• ${plan.recoveryTip.recommendation}\n• If a muscle feels mildly sore (DOMS), that’s normal for Week 1 — warm up 6 mins, lift slightly lighter, and prioritize protein + 7.5h sleep.\n• If you feel sharp joint pain, stop that exercise immediately and swap!`;
  }

  // Default helpful coaching response
  return `Got it, ${name}! Right now on Day ${plan.dayNumber} (${plan.focusTitle}):\n\n• Workout: ${completedExercises.length}/${plan.exercises.length} exercises done\n• Fuel: ${eatenProtein}/${plan.nutrition.targetProteinG}g protein · ${todayLog.waterLiters.toFixed(2)}/${plan.nutrition.waterTargetLiters}L water\n\nAsk me things like:\n• "What should I train today?"\n• "Chest press is busy — swap?"\n• "I had a heavy lunch, fix my dinner"\n• "Explain Sahana's BCA plan"\n• Or tap **Modify App Code** above to send a code/feature request to Antigravity on your Mac!`;
}
