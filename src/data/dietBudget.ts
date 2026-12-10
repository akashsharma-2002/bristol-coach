import { BudgetLineItem, BudgetTier, UserMode } from '../types';

/**
 * Realistic Bengaluru (KR Puram / Hoodi) monthly grocery & fitness nutrition estimates
 * based on local Nandini, FreshToHome/Licious/local butcher, DMart/Blinkit/Zepto prices.
 */
export const MONTHLY_BUDGET_DATA: Record<UserMode, Record<BudgetTier, BudgetLineItem[]>> = {
  akash: {
    budget: [
      {
        item: 'Eggs (6/day · local tray)',
        qtyMonthly: '180 eggs (6 trays)',
        monthlyInr: 1260,
        category: 'protein',
        note: '₹7/egg — cheapest, highest-bioavailability protein',
      },
      {
        item: 'Chicken Breast (200g/day · local shop)',
        qtyMonthly: '6 kg / month',
        monthlyInr: 2100,
        category: 'protein',
        note: '₹350/kg boneless breast in KR Puram local meat shops',
      },
      {
        item: 'Nandini Curd & Toned Milk',
        qtyMonthly: '12 kg curd + 15L milk',
        monthlyInr: 1350,
        category: 'protein',
        note: 'Gut health + extra calcium & casein protein',
      },
      {
        item: 'Rice, Atta, Oats & Moong/Toor Dal',
        qtyMonthly: '5 kg grains + 2 kg dal',
        monthlyInr: 950,
        category: 'carbs',
        note: 'DMart / Reliance Smart staples',
      },
      {
        item: 'Bananas, Seasonal Fruits & Fresh Veggies',
        qtyMonthly: 'Weekly Hopcoms / local market',
        monthlyInr: 1200,
        category: 'produce',
        note: 'Yelakki bananas, cucumber, spinach, carrots, tomatoes',
      },
      {
        item: 'Peanuts, Roasted Chana & Cooking Oil',
        qtyMonthly: '1 kg peanuts + 1L cold-pressed oil',
        monthlyInr: 540,
        category: 'healthy_fats',
        note: 'Budget healthy fats & evening crunch',
      },
    ],
    balanced: [
      {
        item: 'Eggs (5/day)',
        qtyMonthly: '150 eggs (5 trays)',
        monthlyInr: 1125,
        category: 'protein',
        note: '3 whole + 2 egg whites daily',
      },
      {
        item: 'Chicken Breast / Fish (250g/day)',
        qtyMonthly: '7.5 kg / month',
        monthlyInr: 2850,
        category: 'protein',
        note: 'Mix of local fresh chicken & occasional fish',
      },
      {
        item: 'Whey Protein (1 scoop/day)',
        qtyMonthly: '1 kg tub (~30 scoops)',
        monthlyInr: 2100,
        category: 'supplement',
        note: 'Nakpro / As-It-Is / MuscleBlaze raw or flavored',
      },
      {
        item: 'Nandini Curd, Milk & Black Coffee',
        qtyMonthly: '10 kg curd + 12L milk + coffee',
        monthlyInr: 1300,
        category: 'protein',
        note: 'Daily pre-workout coffee & lunch/snack curd',
      },
      {
        item: 'Oats, Multigrain Atta, Rice & Dals',
        qtyMonthly: 'Monthly staples share',
        monthlyInr: 1050,
        category: 'carbs',
        note: 'Clean steady workout energy',
      },
      {
        item: 'Fruits (Banana, Guava, Apple) & Salad Veggies',
        qtyMonthly: 'Weekly fresh basket',
        monthlyInr: 1450,
        category: 'produce',
        note: 'Fiber, potassium & micronutrients',
      },
      {
        item: 'Almonds, Peanut Butter & Ghee/Oil',
        qtyMonthly: '500g almonds + 1 kg PB + oil',
        monthlyInr: 825,
        category: 'healthy_fats',
        note: 'Hormone health & joint support',
      },
    ],
    premium: [
      {
        item: 'Licious/FreshToHome Chicken Breast & Fish (300g/day)',
        qtyMonthly: '9 kg / month',
        monthlyInr: 4300,
        category: 'protein',
        note: 'Cleaned, trimmed, zero-prep doorstep delivery',
      },
      {
        item: 'Free-Range / Brown Eggs (5/day)',
        qtyMonthly: '150 eggs',
        monthlyInr: 1650,
        category: 'protein',
        note: 'Higher omega-3 quality eggs',
      },
      {
        item: 'Isolate Whey + Creatine Monohydrate',
        qtyMonthly: '1 kg whey + 150g creatine',
        monthlyInr: 3200,
        category: 'supplement',
        note: 'Optimum Nutrition / The Whole Truth + 5g/day creatine',
      },
      {
        item: 'Greek Yogurt (Epigamia/Milky Mist) & Milk',
        qtyMonthly: '20 cups + milk',
        monthlyInr: 1700,
        category: 'protein',
        note: 'High-protein snack convenience',
      },
      {
        item: 'Quinoa, Rolled Oats, Basmati & Multigrain',
        qtyMonthly: 'Premium carb staples',
        monthlyInr: 1350,
        category: 'carbs',
        note: 'Easy digestion & variety',
      },
      {
        item: 'Exotic + Local Fruits, Broccoli, Bell Peppers & Greens',
        qtyMonthly: 'Weekly Blinkit/BigBasket produce',
        monthlyInr: 2100,
        category: 'produce',
        note: 'High-antioxidant recovery produce',
      },
      {
        item: 'Almonds, Walnuts, Olive Oil & Electrolytes',
        qtyMonthly: 'Dry fruits + EVOO + ORS/electrolytes',
        monthlyInr: 1300,
        category: 'healthy_fats',
        note: 'Ideal for sauna/steam hydration at S R Bristol Fit',
      },
    ],
  },
  sahana: {
    budget: [
      {
        item: 'Low-Fat / Regular Paneer (100g/day · Nandini)',
        qtyMonthly: '3 kg / month',
        monthlyInr: 1350,
        category: 'protein',
        note: 'Nandini Paneer ~₹90 per 200g pack — best value in Bengaluru',
      },
      {
        item: 'Soya Chunks (Nutrela · 50g/day)',
        qtyMonthly: '1.5 kg / month',
        monthlyInr: 330,
        category: 'protein',
        note: '52g protein per 100g dry — mega budget veg protein',
      },
      {
        item: 'Moong Dal, Masoor, Chana & Sprouts',
        qtyMonthly: '3.5 kg assorted dals & legumes',
        monthlyInr: 620,
        category: 'protein',
        note: 'Chillas, sprouts chaat & thick home dal',
      },
      {
        item: 'Nandini Curd & Toned Milk',
        qtyMonthly: '12 kg curd + 15L milk',
        monthlyInr: 1350,
        category: 'protein',
        note: 'Hung curd / buttermilk + oats base',
      },
      {
        item: 'Oats, Atta, Rice & Poha/Dalia',
        qtyMonthly: '4.5 kg staples',
        monthlyInr: 750,
        category: 'carbs',
        note: 'DMart monthly staples share',
      },
      {
        item: 'Bananas, Seasonal Fruits & Fresh Greens/Veggies',
        qtyMonthly: 'Weekly local market / Hopcoms',
        monthlyInr: 1200,
        category: 'produce',
        note: 'Palak, cucumber, carrots, guava, papaya, apples',
      },
      {
        item: 'Peanuts, Roasted Makhana, Dates & Oil',
        qtyMonthly: 'Healthy fats & light pre-workout',
        monthlyInr: 650,
        category: 'healthy_fats',
        note: 'Sustained energy & hormone health',
      },
    ],
    balanced: [
      {
        item: 'Paneer + Firm Tofu (150g combined/day)',
        qtyMonthly: '2.5 kg paneer + 2 kg tofu',
        monthlyInr: 2050,
        category: 'protein',
        note: 'Tofu keeps calories leaner at dinner while hitting protein',
      },
      {
        item: 'Soya Chunks, Moong Dal, Rajma & Sprouts',
        qtyMonthly: '1 kg soya + 3 kg dals/sprouts',
        monthlyInr: 820,
        category: 'protein',
        note: 'High-fiber Indian vegetarian staples',
      },
      {
        item: 'Whey or Plant Protein (Optional · 1/2 to 1 scoop/day)',
        qtyMonthly: '750g–1 kg tub',
        monthlyInr: 1950,
        category: 'supplement',
        note: 'Effortlessly hits 80g+ veg protein without excess carbs',
      },
      {
        item: 'High-Protein Greek Yogurt / Hung Curd & Milk',
        qtyMonthly: '15 cups Greek yogurt + curd + milk',
        monthlyInr: 1450,
        category: 'protein',
        note: 'Creamy evening snack + smoothies',
      },
      {
        item: 'Rolled Oats, Multigrain Atta, Rice & Quinoa',
        qtyMonthly: 'Monthly grains share',
        monthlyInr: 950,
        category: 'carbs',
        note: 'Balanced low-GI carbs',
      },
      {
        item: 'Fruits, Berries/Pomegranate & Colorful Veggies',
        qtyMonthly: 'Weekly fresh basket',
        monthlyInr: 1450,
        category: 'produce',
        note: 'Skin glow, iron & recovery micronutrients',
      },
      {
        item: 'Almonds, Chia Seeds, Makhana & Cold-Pressed Oil',
        qtyMonthly: '500g almonds + chia + makhana',
        monthlyInr: 980,
        category: 'healthy_fats',
        note: 'Omega-3s, crunch & pre-workout fuel',
      },
    ],
    premium: [
      {
        item: 'High-Protein Low-Fat Paneer + Organic Tofu (180g/day)',
        qtyMonthly: '3 kg paneer + 2.5 kg tofu',
        monthlyInr: 2950,
        category: 'protein',
        note: 'Milky Mist High-Protein Paneer / Briyas Tofu',
      },
      {
        item: 'Clean Plant / Isolate Whey (Cosmix / Whole Truth)',
        qtyMonthly: '1 kg tub / month',
        monthlyInr: 2850,
        category: 'supplement',
        note: 'Gut-friendly clean ingredients, zero artificial sweeteners',
      },
      {
        item: 'Epigamia / Milky Mist Skyr & Greek Yogurt (Daily)',
        qtyMonthly: '30 cups + almond/toned milk',
        monthlyInr: 2200,
        category: 'protein',
        note: '12g protein per cup, zero prep',
      },
      {
        item: 'Sprouts, Quinoa, Dals, Chickpeas & Edamame',
        qtyMonthly: 'Premium legumes & grains',
        monthlyInr: 1400,
        category: 'carbs',
        note: 'Diverse amino acids & gut fiber',
      },
      {
        item: 'Avocado, Blueberries, Broccoli, Zucchini & Greens',
        qtyMonthly: 'Weekly Blinkit/BigBasket gourmet basket',
        monthlyInr: 2300,
        category: 'produce',
        note: 'Antioxidant-rich recovery nutrition',
      },
      {
        item: 'Almonds, Walnuts, Chia, Pumpkin Seeds & Makhana',
        qtyMonthly: 'Seed cycling & dry fruit mix',
        monthlyInr: 1450,
        category: 'healthy_fats',
        note: 'Micronutrients, zinc & magnesium for sleep',
      },
    ],
  },
};

export function getTierTotal(mode: UserMode, tier: BudgetTier): number {
  return MONTHLY_BUDGET_DATA[mode][tier].reduce((sum, line) => sum + line.monthlyInr, 0);
}

export const TIER_META: Record<
  BudgetTier,
  { label: string; tagline: string; wheyIncluded: boolean }
> = {
  budget: {
    label: 'Smart Budget',
    tagline: 'Whole foods only · local KR Puram & DMart prices · no whey needed',
    wheyIncluded: false,
  },
  balanced: {
    label: 'Balanced (Recommended)',
    tagline: 'Best mix of taste, protein targets & convenience (+ 1 scoop whey)',
    wheyIncluded: true,
  },
  premium: {
    label: 'Zero-Prep Premium',
    tagline: 'Doorstep Licious/Blinkit, Greek yogurt, isolate whey & exotic produce',
    wheyIncluded: true,
  },
};
