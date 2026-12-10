import { BudgetTier, CookDailyBrief, MealItem, UserMode } from '../types';

export interface TieredMealBundle {
  dailyCostEstimateInr: number;
  tierLabel: string;
  cookBrief: CookDailyBrief;
  eatToday: MealItem[];
}

export const TIERED_NUTRITION: Record<UserMode, Record<BudgetTier, TieredMealBundle>> = {
  akash: {
    budget: {
      dailyCostEstimateInr: 245,
      tierLabel: 'Smart Budget (Whole Foods · No Whey)',
      cookBrief: {
        morningVisit:
          'Breakfast: Moong Dal Chilla (4–5 shared, light oil) + mint chutney. Lunch: Thick Toor/Moong Dal + Seasonal Sabzi (Bhindi/Beans) + 4 Phulkas + Rice + Cucumber-Carrot Salad + Homestyle Local Chicken Curry (3–4×/wk, 1 tsp oil).',
        eveningVisit:
          'Dinner: Palak or Lauki Sabzi + Thick Masoor/Moong Dal + 3 Phulkas (Akash 2, Sahana 1).',
        goldenRules: [
          'Zero whey needed — hits 150g+ protein purely from local eggs, KR Puram fresh chicken, thick dal & Nandini curd',
          'Max 1 tsp oil per dish · keep dal thick (not watery)',
          'Buy eggs in 30-egg trays & veggies at Hopcoms/DMart to stay under ₹7,400/mo',
        ],
        youHandleSummary:
          'Akash (Budget · 5 mins): Boil 6 local eggs in an egg boiler (4 at breakfast + 2 at 5 PM with roasted chana/peanuts) + 1 bowl Nandini curd + 150g local tawa chicken/egg bhurji.',
      },
      eatToday: [
        {
          id: 'meal-1',
          slot: 'Pre-Workout (30 min before)',
          title: '1 Yelakki/Robusta Banana + Black Coffee + 500 ml Water',
          details: 'Cheapest clean pre-workout energy (~₹10).',
          youHandle: '1 banana + instant black coffee + 500 ml water',
          proteinG: 1,
          calories: 110,
        },
        {
          id: 'meal-2',
          slot: 'Breakfast (Shared Home Base + 4 Boiled Eggs)',
          title: '2 Home Moong Dal Chillas + 4 Boiled Eggs (2 whole, 2 whites)',
          details: 'Shared home breakfast + budget tray eggs (~₹28 for 4 eggs).',
          cookMakes: 'Moong dal chilla (shared with Sahana, light oil) + green chutney',
          youHandle: '4 local tray eggs in electric egg boiler with pepper & salt',
          proteinG: 34,
          calories: 470,
        },
        {
          id: 'meal-3',
          slot: 'Lunch (Home Dal-Sabzi-Roti + Local Chicken)',
          title: 'Thick Home Dal + Sabzi + 2 Phulkas + 1 Cup Rice + 180g Home Chicken Curry + Nandini Curd',
          details: 'Fresh local KR Puram chicken breast (~₹350/kg) cooked low-oil at home.',
          cookMakes: 'Thick dal + seasonal sabzi + phulkas + rice + homestyle chicken curry (1 tsp oil)',
          youHandle: '1 bowl fresh Nandini curd + chopped cucumber-onion salad',
          proteinG: 60,
          calories: 740,
        },
        {
          id: 'meal-4',
          slot: 'Evening Snack (5 PM · Whole-Food No Whey)',
          title: '2 Boiled Eggs + 30g Roasted Chana & Peanuts + Seasonal Fruit',
          details: 'Replaces whey completely while still hitting 22g clean protein at ~₹35!',
          youHandle: '2 boiled eggs (boiled in morning batch) + handful roasted chana/peanuts + guava',
          proteinG: 22,
          calories: 300,
        },
        {
          id: 'meal-5',
          slot: 'Dinner (Home Sabzi-Dal + Budget Non-Veg)',
          title: 'Home Palak/Lauki Sabzi + Thick Dal + 2 Phulkas + 150g Tawa Chicken (or 4 Egg Bhurji)',
          details: 'Light comforting home dinner keeping total daily cost ~₹245.',
          cookMakes: 'Palak/lauki sabzi + thick dal + 2 phulkas (less oil)',
          youHandle: '150g leftover lunch chicken or quick 4-egg bhurji (2 whole, 2 whites)',
          proteinG: 38,
          calories: 560,
        },
      ],
    },
    balanced: {
      dailyCostEstimateInr: 355,
      tierLabel: 'Balanced (+1 Scoop Whey · Recommended)',
      cookBrief: {
        morningVisit:
          'Breakfast: Moong Dal Chilla (4–5 shared, light oil) + mint chutney. Lunch: Thick Toor/Moong Dal + Bhindi/Aloo-Beans Sabzi + 4 Phulkas + 1 bowl steamed rice + chopped cucumber-carrot salad. (Home-style low-oil Chicken Curry 3×/wk for Akash!)',
        eveningVisit:
          'Dinner: Palak or Lauki Sabzi + Thick Masoor/Moong Dal + 3 Phulkas (Akash 2, Sahana 1).',
        goldenRules: [
          'Use max 1 tsp oil per sabzi/dal — skip heavy cream & extra butter tadka',
          'Make dal thick (not watery) — boosts protein for both of you automatically',
          'Keep 1 bowl of washed cucumber/carrot/onion chopped in fridge daily',
        ],
        youHandleSummary:
          'Akash (Balanced · 5 mins): 4 eggs in egg boiler for breakfast, 1 scoop whey at 5 PM, and homestyle chicken curry or 8-min tawa/air-fried chicken/fish with lunch/dinner.',
      },
      eatToday: [
        {
          id: 'meal-1',
          slot: 'Pre-Workout (30 min before)',
          title: '1 Banana + Black Coffee + 500 ml Water',
          details: 'Quick self-prep before heading to S R Bristol Fit.',
          youHandle: 'Peel 1 banana + instant black coffee (no sugar) + 500 ml water',
          proteinG: 1,
          calories: 110,
        },
        {
          id: 'meal-2',
          slot: 'Breakfast (Shared Home Base + Eggs)',
          title: '2 Home Moong Dal Chillas + 4 Boiled Eggs (2 whole, 2 whites)',
          details: 'Same tasty Indian breakfast as Sahana, plus quick counter-boiled eggs.',
          cookMakes: 'Moong dal chilla (shared with Sahana, light oil) + green chutney',
          youHandle: '4 eggs in electric egg boiler (add chaat masala/pepper)',
          proteinG: 34,
          calories: 470,
        },
        {
          id: 'meal-3',
          slot: 'Lunch (Home Dal-Sabzi-Roti + Non-Veg)',
          title: 'Thick Home Dal + Sabzi + 2 Phulkas + 1 Cup Rice + 150g Home Chicken Curry/Tawa + Curd',
          details: 'Normal comforting Indian lunch with balanced protein & fiber.',
          cookMakes: 'Thick toor/moong dal + seasonal sabzi + phulkas + rice + salad (+ chicken curry 3×/wk)',
          youHandle: '1 bowl Nandini curd + 150g chicken/fish (air-fry/tawa in 8 mins on veg days)',
          proteinG: 56,
          calories: 720,
        },
        {
          id: 'meal-4',
          slot: 'Evening Snack (5–6 PM)',
          title: '1 Scoop Whey in Water + Roasted Chana/Peanuts (20g) + Guava/Apple',
          details: 'Zero-cook 2-minute snack that stops 6 PM Bengaluru cravings.',
          youHandle: 'Shake 1 scoop whey + grab fruit & roasted chana from pantry',
          proteinG: 28,
          calories: 300,
        },
        {
          id: 'meal-5',
          slot: 'Dinner (Home Sabzi-Dal + Protein Side)',
          title: 'Home Palak/Lauki Sabzi + Thick Dal + 2 Phulkas + 150g Fish/Chicken (or 4 Egg Bhurji)',
          details: 'Same light home dinner base as Sahana, boosted with clean non-veg protein.',
          cookMakes: 'Palak/lauki sabzi + thick masoor/moong dal + 2 phulkas (less oil)',
          youHandle: 'Add 150g leftover lunch chicken / pan-seared fish / quick 4-egg bhurji',
          proteinG: 38,
          calories: 570,
        },
      ],
    },
    premium: {
      dailyCostEstimateInr: 520,
      tierLabel: 'Zero-Prep Premium (Licious/Blinkit + Isolate)',
      cookBrief: {
        morningVisit:
          'Breakfast: Moong Dal Chilla or Rolled Oats (shared, olive oil/1 tsp ghee) + sautéed veggies. Lunch: Thick Dal + Broccoli/Bell-Pepper Stir-Fry + Multigrain Phulkas / Quinoa + Licious Trimmed Chicken Breast or Fish (zero cleaning needed for cook!).',
        eveningVisit:
          'Dinner: Exotic Greens/Palak Stir-Fry + Light Dal + 2 Multigrain Phulkas + Pan-Seared Licious Fish/Chicken.',
        goldenRules: [
          'Order cleaned, trimmed Licious/FreshToHome chicken & fish so cooking takes 10 mins flat',
          'Use cold-pressed olive oil / measured 1 tsp ghee + colorful Blinkit veggies (broccoli, peppers)',
          'Add 5g Creatine Monohydrate + Electrolytes for peak aesthetic recovery',
        ],
        youHandleSummary:
          'Akash (Premium · 3 mins): 4 free-range/brown eggs (AM), Epigamia Greek yogurt + Isolate Whey + 5g Creatine (5 PM), plus almonds/walnuts & ORS/electrolytes.',
      },
      eatToday: [
        {
          id: 'meal-1',
          slot: 'Pre-Workout (30 min before)',
          title: '1 Banana + Espresso/Cold Brew + Electrolytes (500 ml)',
          details: 'Premium hydration & focus before S R Bristol Fit.',
          youHandle: '1 banana + black coffee + electrolyte sachet in 500 ml water',
          proteinG: 1,
          calories: 115,
        },
        {
          id: 'meal-2',
          slot: 'Breakfast (Shared Base + Free-Range Eggs)',
          title: '2 Home Chillas (or Sourdough Toast) + 4 Free-Range Brown Eggs + Sliced Avocado/Cucumber',
          details: 'Omega-3 rich eggs + clean morning carbs.',
          cookMakes: '2 moong chillas or sautéed spinach-mushroom base (1 tsp olive oil)',
          youHandle: '4 free-range eggs (boiled/omelette) + cucumber/avocado slices',
          proteinG: 35,
          calories: 495,
        },
        {
          id: 'meal-3',
          slot: 'Lunch (Licious Trimmed Chicken/Fish + Quinoa/Roti)',
          title: '180g Licious Herb Chicken Breast + Broccoli-Pepper Stir-Fry + Dal + 2 Multigrain Phulkas + Greek Yogurt',
          details: 'Zero-prep doorstep trimmed protein + antioxidant veggies.',
          cookMakes: 'Sautéed Licious chicken breast + broccoli/bell pepper sabzi + dal + multigrain phulkas',
          youHandle: '1 cup Epigamia / Milky Mist high-protein Greek yogurt on the side',
          proteinG: 62,
          calories: 710,
        },
        {
          id: 'meal-4',
          slot: 'Evening Snack (5 PM · Isolate + Creatine)',
          title: '1 Scoop Isolate Whey + 5g Creatine + Berries/Apple + 10 Almonds & Walnuts',
          details: 'Ultra-clean lean protein & strength support with zero bloating.',
          youHandle: 'Shake 1 scoop Whole Truth/ON Isolate + 5g creatine + fruit & dry fruits',
          proteinG: 28,
          calories: 310,
        },
        {
          id: 'meal-5',
          slot: 'Dinner (Grilled Fish/Chicken + Home Greens)',
          title: '160g Licious Basa/Salmon or Chicken + Home Palak/Zucchini Stir-Fry + 1–2 Multigrain Phulkas',
          details: 'Light gourmet high-protein dinner for deep sleep & aesthetic leanness.',
          cookMakes: 'Pan-seared Licious fish/chicken + palak/zucchini stir-fry + 1–2 multigrain phulkas',
          youHandle: 'Squeeze fresh lemon + pinch of black pepper & olive oil drizzle',
          proteinG: 38,
          calories: 550,
        },
      ],
    },
  },
  sahana: {
    budget: {
      dailyCostEstimateInr: 208,
      tierLabel: 'Smart Budget (Whole Veg Foods · No Whey)',
      cookBrief: {
        morningVisit:
          'Breakfast: 2 Moong Dal Chillas stuffed with 50g grated Nandini paneer (less oil) + mint chutney. Lunch: Thick Toor/Moong Dal + 50g Nutrela Soya Chunks Curry + 1.5 Phulkas + Cucumber Salad.',
        eveningVisit:
          'Dinner: Palak or Lauki Sabzi + 80g Nandini Paneer Bhurji + 1 Bowl Dal + 1 Phulka.',
        goldenRules: [
          'Zero whey needed! Soya chunks (₹220/kg) + Nandini paneer (₹90/200g) + thick dal + Nandini curd hit 88–92g veg protein for ~₹208/day!',
          'Max 1 tsp oil per dish to stay right around ~1,420 kcal',
          'Soak 1 bowl moong sprouts every 2 days for instant zero-cost evening protein',
        ],
        youHandleSummary:
          'Sahana (Budget · 3 mins): 250 ml toned Nandini milk + soaked almonds (AM), 1 bowl thick Nandini curd (Lunch), 1 bowl sprouts chaat + roasted peanuts/buttermilk (5 PM), and 3.1L water!',
      },
      eatToday: [
        {
          id: 's-meal-1',
          slot: 'Pre-Workout (30 min before)',
          title: '1 Small Banana + 4 Soaked Almonds + 500 ml Water',
          details: 'Gentle energy + morning hydration for Low 22.8 kg BCA Body Water.',
          youHandle: '4 soaked almonds + 1 banana + 500 ml water',
          proteinG: 3,
          calories: 120,
        },
        {
          id: 's-meal-2',
          slot: 'Breakfast (Shared Chilla + Paneer + Milk · No Whey)',
          title: '2 Moong Dal Chillas stuffed with 50g Nandini Paneer + 250 ml Toned Milk',
          details: 'Whole-food veg protein + natural calcium for Low Bone Mass (1.7 kg) — no supplement cost!',
          cookMakes: '2 moong dal chillas stuffed with 50g grated Nandini paneer (light oil) + chutney',
          youHandle: '1 glass (250 ml) chilled/warm Nandini toned milk',
          proteinG: 26,
          calories: 390,
        },
        {
          id: 's-meal-3',
          slot: 'Lunch (Home Dal + Soya Chunks + Curd)',
          title: '50g Nutrela Soya Chunks Curry + 1 Bowl Thick Home Dal + 1.5 Phulkas + Nandini Curd',
          details: 'Budget veg protein powerhouse (50g dry soya = 26g pure protein for ~₹11!).',
          cookMakes: '50g boiled soya chunks sabzi/curry + thick home dal + 1.5 phulkas + salad',
          youHandle: '1 bowl fresh Nandini curd on the side',
          proteinG: 34,
          calories: 440,
        },
        {
          id: 's-meal-4',
          slot: 'Evening Snack (5 PM · Budget Sprouts & Buttermilk)',
          title: '1 Bowl Moong Sprouts Chaat + Roasted Makhana/Chana (15g) + Spiced Buttermilk',
          details: 'Crunchy, filling, gut-friendly & costs under ₹20!',
          youHandle: 'Toss fridge sprouts with onion, tomato, lemon + 1 glass chaas + 500 ml water',
          proteinG: 11,
          calories: 160,
        },
        {
          id: 's-meal-5',
          slot: 'Dinner (Home Sabzi + Nandini Paneer Bhurji)',
          title: 'Home Palak/Lauki Sabzi + 80g Nandini Paneer Bhurji + 1 Phulka',
          details: 'Cozy low-oil home dinner hitting ~92g veg protein at ~1,420 kcal without whey.',
          cookMakes: 'Palak/lauki sabzi + quick 80g grated paneer bhurji + 1 phulka',
          youHandle: 'Keep Nandini 200g paneer packs stocked in fridge (₹90 each)',
          proteinG: 20,
          calories: 320,
        },
      ],
    },
    balanced: {
      dailyCostEstimateInr: 320,
      tierLabel: 'Balanced (+1 Scoop Whey/Plant · Recommended)',
      cookBrief: {
        morningVisit:
          'Breakfast: Moong Dal Chilla (2 for Sahana, less oil) + mint chutney. Lunch: Thick Toor/Moong Dal + Bhindi/Aloo-Beans Sabzi + 1.5 Phulkas + chopped cucumber-carrot salad. (Rotate Rajma, Chole, Soya-Matar, Kadhi across the week!)',
        eveningVisit:
          'Dinner: Palak or Lauki Sabzi + Thick Masoor/Moong Dal + 1 Phulka (ask cook to toss 80g tofu/low-fat paneer into your sabzi/bhurji!).',
        goldenRules: [
          'Use max 1 tsp oil per dish — keeps calories cleanly around ~1,420 kcal without starving',
          'Always cook dal thick (adds +10–12g natural veg protein & fiber)',
          'Keep 1 bowl of sprouts / boiled soya chunks / fresh salad ready in fridge',
        ],
        youHandleSummary:
          'Sahana (Balanced · 3 mins): 1 scoop whey/plant protein in toned milk (hits 28g protein + calcium for Low 1.7 kg Bone Mass!), 1 cup Greek yogurt/curd, and 3.1L water!',
      },
      eatToday: [
        {
          id: 's-meal-1',
          slot: 'Pre-Workout (30 min before)',
          title: '1 Small Banana + 4 Soaked Almonds + 500 ml Water',
          details: 'Gentle energy + immediate hydration start (fixes Low 22.8 kg BCA Body Water).',
          youHandle: 'Soak 4 almonds overnight + 1 small banana + 500 ml water',
          proteinG: 3,
          calories: 120,
        },
        {
          id: 's-meal-2',
          slot: 'Breakfast (Shared Home Base + Shake)',
          title: '2 Home Moong Dal Chillas + 1 Scoop Whey/Plant Protein in 150 ml Toned Milk',
          details: 'Normal tasty Indian breakfast from cook + 1-min protein-calcium boost.',
          cookMakes: '2 Moong dal chillas (shared batter with Akash, light oil) + mint chutney',
          youHandle: 'Mix 1 scoop whey/plant protein in 150 ml chilled toned milk (or iced coffee)',
          proteinG: 32,
          calories: 380,
        },
        {
          id: 's-meal-3',
          slot: 'Lunch (Home Dal-Sabzi-Roti + Veg Protein)',
          title: '1 Large Bowl Thick Home Dal + Sabzi + 1.5 Phulkas + 1 Bowl Curd + Sprouts/Soya Side',
          details: 'Regular home lunch shared with Akash — larger dal portion + curd + soya/sprouts!',
          cookMakes: 'Thick toor/moong dal + seasonal sabzi + 1.5 phulkas + cucumber salad',
          youHandle: 'Add 1 bowl Nandini curd + 30g boiled soya chunks or sprouts chaat from fridge',
          proteinG: 26,
          calories: 430,
        },
        {
          id: 's-meal-4',
          slot: 'Evening Snack (5 PM)',
          title: '1 Cup Epigamia Greek Yogurt (or Hung Curd) + Roasted Makhana (15g) + 500 ml Water',
          details: 'Zero-cook creamy high-protein snack with calcium — replaces chai biscuits cleanly.',
          youHandle: 'Open 1 cup Greek yogurt + handful roasted makhana + 500 ml water',
          proteinG: 11,
          calories: 170,
        },
        {
          id: 's-meal-5',
          slot: 'Dinner (Home Sabzi-Dal + Tofu/Paneer)',
          title: 'Home Palak/Lauki Sabzi + 80g Tofu or Low-Fat Paneer Bhurji + 1 Bowl Dal + 1 Phulka',
          details: 'Light, comforting home dinner shared with Akash.',
          cookMakes: 'Palak/lauki sabzi + thick dal + 1 phulka (+ quick 80g paneer/tofu bhurji)',
          youHandle: 'Keep Nandini low-fat paneer or firm tofu stocked in fridge',
          proteinG: 22,
          calories: 330,
        },
      ],
    },
    premium: {
      dailyCostEstimateInr: 438,
      tierLabel: 'Zero-Prep Premium (Skyr, Organic Tofu & Clean Isolate)',
      cookBrief: {
        morningVisit:
          'Breakfast: 2 Moong/Ragi Chillas or Rolled Oats (shared, 1 tsp olive oil/ghee). Lunch: Thick Dal + Broccoli/Zucchini Stir-Fry + 100g Milky Mist High-Protein Paneer or Briyas Organic Tofu + 1.5 Multigrain Phulkas / Quinoa.',
        eveningVisit:
          'Dinner: Palak/Bell-Pepper Stir-Fry + 100g Tawa Organic Tofu + Light Moong Dal + 1 Multigrain Phulka.',
        goldenRules: [
          'Use Milky Mist High-Protein Paneer (25g P/100g!) & Briyas Organic Tofu for leaner calories',
          'Add antioxidant-rich Blinkit greens (broccoli, zucchini, berries, pomegranate) for skin & recovery',
          'Zero-prep Epigamia Skyr / Clean Whole Truth or Cosmix protein makes hitting 95g veg protein effortless',
        ],
        youHandleSummary:
          'Sahana (Premium · 2 mins): 1 scoop Whole Truth/Cosmix clean protein + chia & berries (AM), 1 cup Epigamia Skyr (12g P) + pumpkin/sunflower seed mix (5 PM), and 3.1L water!',
      },
      eatToday: [
        {
          id: 's-meal-1',
          slot: 'Pre-Workout (30 min before)',
          title: '5 Soaked Almonds + 2 Dates + 500 ml Water with Lemon',
          details: 'Clean natural pre-session energy & hydration.',
          youHandle: 'Soaked almonds + 2 dates + 500 ml lemon water',
          proteinG: 2,
          calories: 110,
        },
        {
          id: 's-meal-2',
          slot: 'Breakfast (Shared Base + Clean Protein & Berries)',
          title: '1–2 Home Ragi/Moong Chillas + 1 Scoop Clean Plant/Isolate Whey in Milk + Chia & Berries',
          details: 'Gut-friendly zero-artificial-sweetener protein + calcium & antioxidants.',
          cookMakes: '1–2 light moong or ragi chillas (shared morning cook base)',
          youHandle: 'Blend/shake 1 scoop Whole Truth or Cosmix protein in milk + 1 tsp chia & berries',
          proteinG: 31,
          calories: 380,
        },
        {
          id: 's-meal-3',
          slot: 'Lunch (High-Protein Paneer/Tofu + Quinoa/Roti)',
          title: '100g Milky Mist High-Protein Paneer + Broccoli-Zucchini Sabzi + Thick Dal + 1 Multigrain Phulka',
          details: 'Lean gourmet veg lunch hitting 32g protein with half the fat of regular paneer.',
          cookMakes: '100g high-protein paneer bhurji/tikka + broccoli-zucchini stir-fry + thick dal + 1 phulka',
          youHandle: 'Add pomegranate / cucumber salad bowl on the side',
          proteinG: 32,
          calories: 430,
        },
        {
          id: 's-meal-4',
          slot: 'Evening Snack (5 PM · Skyr + Seed Mix)',
          title: '1 Cup Epigamia Skyr / High-Protein Greek Yogurt + Pumpkin & Chia Seed Mix (15g)',
          details: '12g protein zero-prep snack rich in zinc & magnesium for sleep & bone health.',
          youHandle: 'Open 1 cup Skyr + top with roasted pumpkin seeds & berries + 500 ml water',
          proteinG: 14,
          calories: 185,
        },
        {
          id: 's-meal-5',
          slot: 'Dinner (Organic Tofu + Exotic Greens)',
          title: '100g Tawa Organic Tofu + Palak/Bell-Pepper Stir-Fry + 1 Multigrain Phulka',
          details: 'Ultra-light, high-iron, zero-bloating vegetarian dinner.',
          cookMakes: '100g Briyas organic tofu tawa toss + palak/bell-pepper stir-fry + 1 phulka',
          youHandle: 'Sprinkle roasted sesame seeds (extra calcium for bone mass!)',
          proteinG: 18,
          calories: 315,
        },
      ],
    },
  },
};
