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

  // 1. Stretching / mobility / warm-up / cooldown questions
  if (q.includes('stretch') || q.includes('mobil') || q.includes('warm') || q.includes('cool') || q.includes('stiff') || q.includes('tight')) {
    const dyn = plan.exercises.find((e) => e.motionType === 'dynamic_stretch');
    const stat = plan.exercises.find((e) => e.motionType === 'static_stretch');
    return `Stretching & mobility are your #1 priority in Week 1, ${name}!\n\n• Warm-Up (${dyn?.reps || '7 min'}): ${dyn?.setPlan?.[0]?.targetReps || 'Cat-Cows, Arm Circles, Wall Slides, Hip Openers, Leg Swings'} — smooth, zero bouncing.\n• Cooldown (${stat?.reps || '9 min'}): ${stat?.setPlan?.[0]?.targetReps || 'Doorway Chest, Hip Flexor, Figure-4 Glute, Hamstring, Child’s Pose'} — hold 35–40s each with slow 6-sec exhales.\n\nNever skip these — they unlock stiff joints and cut next-day soreness in half!`;
  }

  // 2. Why full body vs upper/lower split / Week 1-4 roadmap / aesthetic vs fit & active
  if (q.includes('split') || q.includes('full body') || q.includes('upper') || q.includes('lower') || q.includes('week') || q.includes('heavy') || q.includes('progress') || q.includes('aesthetic') || q.includes('active')) {
    return isSahana
      ? `Your plan is built specifically to **stay fit, toned, and active — NEVER heavy!**:\n\n• Every session stays light & feel-good (35–40 min): gentle walk, mobility flow, 2–3 light toning sets (5–15 kg max, RPE 5–6), core & relaxing stretches.\n• Combined with 3.1L water + 92g veg home food/sides, you’ll naturally feel more energetic, strengthen bone health & stay active effortlessly!`
      : `Here’s your **Aesthetic Body (V-Taper) 4-Week Ramp-Up**, Akash:\n\n• Week 1 (Now · Days 1–7): Mobility & stretching FIRST + light 2-set Aesthetic Full-Body (Chest Press, Wide Row, Side Lateral Raises for shoulder width, Squat, Core) to test recovery safely.\n• Week 2 (Days 8–14): Aesthetic Full-Body graduated to 3 sets.\n• Week 3+ (Days 15+): Aesthetic Upper/Lower & V-Taper Hypertrophy Split focusing on broad side delts, upper chest, wide lats, sculpted arms & lean waist (84 → 77 kg)!`;
  }

  // 3. Soreness / pain / DOMS / skip gym / tired / rest day
  if (q.includes('sore') || q.includes('pain') || q.includes('hurt') || q.includes('doms') || q.includes('skip') || q.includes('tired') || q.includes('rest')) {
    return `Smart check-in, ${name}! Here’s the real-trainer rule for Week 1 recovery:\n\n• Mild dull muscle tightness (DOMS 3–5/10): Normal! Do today’s 5-min walk + 7-min dynamic mobility + light 2-set flow (keep weights extra light) — light blood flow actually speeds recovery.\n• High soreness (7+/10) or sharp joint pain: Do NOT lift today! Switch to Active Recovery: 20-min easy walk + 12-min static stretching + hit your ${plan.nutrition.targetProteinG}g protein & ${plan.nutrition.waterTargetLiters}L water.\n• Log your soreness level at the bottom of Train so tonight’s 10 PM planner adapts Day ${plan.dayNumber + 1}!`;
  }

  // 4. Busy machine / specific exercise swap or form check
  const matchedEx = plan.exercises.find((ex) => {
    const words = ex.name
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length >= 4 && !['machine', 'seated', 'cable', 'warm', 'light', 'ultra', 'body'].includes(w));
    return words.some((w) => q.includes(w));
  });

  if (matchedEx && (q.includes('busy') || q.includes('swap') || q.includes('alt') || q.includes('replace'))) {
    return `Easy swap at S R Bristol Fit, ${name}! If **${matchedEx.name}** is busy:\n\n• Swap to: ${matchedEx.swapOption}\n• Keep it Week-1 gentle: ${matchedEx.sets} sets × ${matchedEx.reps} at RPE 5–6 (${matchedEx.restSec}s rest)\n• Form cue: ${matchedEx.formCue}\n\nTap "Swap" on that card so your Google Drive log records it!`;
  }

  if (matchedEx) {
    return `Trainer form guide for **${matchedEx.name}** (${matchedEx.zone}):\n\n• Week 1 Load: ${matchedEx.sets} sets × ${matchedEx.reps} at ${matchedEx.targetWeight} (${matchedEx.restSec}s rest, leave 3–4 reps in reserve)\n• Muscles worked: ${matchedEx.muscleGroup}\n• How to do it: ${matchedEx.formCue}\n• Avoid: ${matchedEx.avoidCue}\n• Swap if busy: ${matchedEx.swapOption}`;
  }

  if (q.includes('busy') || q.includes('swap') || q.includes('alternate')) {
    const swaps = remainingExercises
      .slice(0, 4)
      .map((ex) => `• ${ex.name} → ${ex.swapOption}`)
      .join('\n');
    return `Quick S R Bristol Fit machine swaps:\n\n${swaps || 'All stations completed today!'}\n\nTell me which machine is occupied and I’ll guide your exact setup.`;
  }

  // 5. What to train today / workout overview
  if (q.includes('train') || q.includes('workout') || q.includes('exercise') || q.includes('plan') || q.includes('today')) {
    if (remainingExercises.length === 0) {
      return `Awesome discipline, ${name}! You finished all ${plan.exercises.length} Week-1 stations today!\n\nRecovery step: ${plan.recoveryTip.recommendation}\nMake sure meals & water are logged before 10 PM so Day ${plan.dayNumber + 1} adapts to your recovery.`;
    }
    const list = remainingExercises
      .map((ex, i) => `${i + 1}. ${ex.name} — ${ex.sets}×${ex.reps} (${ex.targetWeight})`)
      .join('\n');
    return `Here’s your **${plan.focusTitle}** (${completedExercises.length}/${plan.exercises.length} done — light Week-1 pacing):\n\n${list}\n\nKeep effort at RPE 5–6 (easy-moderate) and don’t skip the warm-up or cooldown stretches!`;
  }

  // 6. Ate out / heavy lunch / biryani / cheat meal
  if (q.includes('biryani') || q.includes('pizza') || q.includes('burger') || q.includes('ate out') || q.includes('heavy') || q.includes('cheat') || q.includes('outside')) {
    return isSahana
      ? `No stress at all, Sahana! One heavy meal never ruins progress. Smart Veg dinner reset (protecting your 1,420 kcal / 92g protein BCA goal):\n\n• Skip rice/roti tonight: have 120g grilled tofu or low-fat paneer + sautéed palak/cucumber salad + 1 cup buttermilk.\n• Add +500 ml water + a 15-min easy walk after dinner.\n• Never starve tomorrow morning — resume normal breakfast!`
      : `Totally fine, Akash! One heavy meal won’t derail your 84 kg recomp. Non-Veg dinner reset:\n\n• Skip rice/roti tonight: 180g grilled chicken breast (or 5 egg whites + 1 whole egg bhurji) + big cucumber-onion salad.\n• Add +500 ml water + a 15-min post-dinner walk.\n• Back to normal Day ${plan.dayNumber + 1} fuel tomorrow!`;
  }

  // 6b. Home cook / what to tell cook / didi / shared kitchen
  if (q.includes('cook') || q.includes('didi') || q.includes('aunty') || q.includes('kitchen') || q.includes('home food') || q.includes('household')) {
    const brief = plan.nutrition.cookBrief;
    if (brief) {
      return `Here’s the exact **Shared Home Cook Plan** for today (1 kitchen for both of you!):\n\n☀️ Morning (Breakfast + Lunch):\n${brief.morningVisit}\n\n🌙 Evening (Dinner):\n${brief.eveningVisit}\n\n⚡ What ${name} handles on the side (5 mins):\n${brief.youHandleSummary}\n\nOpen the **Eat** tab to copy this in 1 tap or view the **7-Day Home Food Variety** rotation (Rajma, Chole, Idli-Sambar, Poha, Soya-Matar, Khichdi & Home Chicken Curry)!`;
    }
  }

  // 7. Food / diet / paneer / eggs / chicken / protein / calories
  if (q.includes('eat') || q.includes('food') || q.includes('meal') || q.includes('diet') || q.includes('protein') || q.includes('calorie') || q.includes('dinner') || q.includes('lunch') || q.includes('breakfast') || q.includes('paneer') || q.includes('chicken') || q.includes('egg') || q.includes('soya') || q.includes('whey')) {
    const pendingMeals = plan.nutrition.eatToday.filter((m) => !eatenSet.has(m.id));
    const nextMeal = pendingMeals[0];
    return `${name}’s Daily Fuel (${plan.nutrition.dietType === 'veg' ? 'Vegetarian' : 'Non-Veg'}):\n\n• Logged so far: ${eatenCalories} / ${plan.nutrition.targetCalories} kcal · ${eatenProtein} / ${plan.nutrition.targetProteinG}g protein\n• Left today: ~${leftCals} kcal & ${leftProtein}g protein\n${nextMeal ? `• Next up (${nextMeal.slot.split(' (')[0]}): ${nextMeal.title} (${nextMeal.proteinG}g protein)` : '• All meals checked off today!'}\n• Reminder: ${plan.nutrition.avoidToday[0]}`;
  }

  // 8. Water / hydration
  if (q.includes('water') || q.includes('hydrat') || q.includes('drink') || q.includes('thirst') || q.includes('cramp')) {
    const leftWater = Math.max(0, plan.nutrition.waterTargetLiters - todayLog.waterLiters);
    return isSahana
      ? `Sahana Hydration Priority (Dec 7 BCA: Body Water Low at 22.8 kg):\n\n• Today: ${todayLog.waterLiters.toFixed(2)}L / ${plan.nutrition.waterTargetLiters.toFixed(1)}L\n• Remaining: ${leftWater.toFixed(2)}L (${Math.ceil(leftWater / 0.25)} glasses)\n• Tip: Sip 150 ml right before warm-up + 500 ml during gym, and tap the Bell icon 🔔 to add 6 daily iPhone water alerts!`
      : `Akash Hydration Check (84 kg target: ${plan.nutrition.waterTargetLiters.toFixed(1)}L):\n\n• Today: ${todayLog.waterLiters.toFixed(2)}L / ${plan.nutrition.waterTargetLiters.toFixed(1)}L\n• Remaining: ${leftWater.toFixed(2)}L (${Math.ceil(leftWater / 0.25)} glasses)\n• Add +500 ml with electrolytes if you use S R Bristol Fit’s Steam or Sauna.`;
  }

  // 9. BCA / body composition / weight / fat / muscle / bone
  if (q.includes('bca') || q.includes('fat') || q.includes('muscle') || q.includes('bone') || q.includes('bmr') || q.includes('weight') || q.includes('visceral')) {
    if (isSahana && profile.bca) {
      return `Sahana’s Clinical BCA Plan (Dec 7 Scan · 54 kg · 154 cm · Score ${profile.bca.score}/100):\n\n• Your BMI (23.0) is normal — NO crash dieting! Focus on gentle recomposition:\n  1. Week 1 gentle mobility + 2-set bone-safe resistance signals Skeletal Muscle (${profile.bca.skeletalMuscleKg} → 18.6+ kg) & Bone Mass (${profile.bca.boneMassKg} → 2.0+ kg) to grow\n  2. Hit 92g veg protein/day + calcium (curd/paneer/milk) at ~1,420 kcal to fix Low Protein Mass (${profile.bca.proteinMassKg} kg)\n  3. Drink 3.1L/day to fix Low Body Water (${profile.bca.bodyWaterKg} kg)\n  4. Visceral Fat (10 → <8) drops safely as lean muscle raises your 1,041 kcal BMR!`;
    }
    return `Akash’s Recomposition Plan (182 cm · 84 kg · BMI 25.4):\n\n• Week 1 focuses on mobility (countering laptop posture) + light 2-set full-body recovery testing.\n• Fuel: ~2,180 kcal · 155g Non-Veg protein · 3.8L water.\n• Target: Trim ~6–7 kg fat while adding beginner lean muscle toward a strong 77–78 kg athletic frame!`;
  }

  // 10. Budget / cost / grocery
  if (q.includes('budget') || q.includes('cost') || q.includes('price') || q.includes('money') || q.includes('grocery') || q.includes('rupee')) {
    const tier = profile.budgetTier || 'balanced';
    const ak = getTierTotal('akash', tier);
    const sa = getTierTotal('sahana', tier);
    return `Bengaluru Monthly Diet Budget (${tier} tier):\n\n• Akash (Non-Veg · 155g P): ₹${ak.toLocaleString('en-IN')}/mo\n• Sahana (Veg · 92g P): ₹${sa.toLocaleString('en-IN')}/mo\n• Combined Both: ₹${(ak + sa).toLocaleString('en-IN')}/mo (~₹${Math.round((ak + sa) / 30)}/day)\n\nOpen the Budget tab to toggle Budget / Balanced / Premium & inspect the full grocery list.`;
  }

  // 11. Sauna / steam / ice bath / red light
  if (q.includes('sauna') || q.includes('steam') || q.includes('ice') || q.includes('red light') || q.includes('recovery')) {
    return `S R Bristol Fit Recovery Guidance for ${name}:\n\n• ${plan.recoveryTip.recommendation}\n• Save the Arc Ice Bath for rest days (Days 3, 5, or 7) rather than right after strength sets so you don't blunt muscle adaptation.`;
  }

  return `Got it, ${name}! On **${plan.focusTitle}** (${completedExercises.length}/${plan.exercises.length} done · ${eatenProtein}/${plan.nutrition.targetProteinG}g protein · ${todayLog.waterLiters.toFixed(2)}/${plan.nutrition.waterTargetLiters}L water):\n\nTry asking me:\n• "Give me today's stretching routine"\n• "Why full body instead of splits in Week 1?"\n• "I'm feeling sore — should I lift or rest?"\n• "Machine is busy — give me a swap"\n• "Explain Sahana's BCA targets" or "I had a heavy lunch, fix dinner"\n\nOr switch to **Ask Mac AI / Edit App** above to send a deep custom request straight to Antigravity on your Mac!`;
}
