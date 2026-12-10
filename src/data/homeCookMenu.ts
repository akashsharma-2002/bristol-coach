export interface HomeCookDayMenu {
  day: string;
  breakfastCook: string;
  lunchCook: string;
  dinnerCook: string;
  akashSide: string;
  sahanaSide: string;
}

/**
 * Shared 7-Day Indian Home Cook Menu for Akash (Non-Veg) & Sahana (Veg) living together.
 * One shared kitchen base cooked with minimal oil + zero-fuss 5-min protein add-ons on the side!
 */
export const WEEKLY_HOME_COOK_MENU: HomeCookDayMenu[] = [
  {
    day: 'Mon',
    breakfastCook: 'Moong Dal Chilla (less oil) + mint chutney',
    lunchCook: 'Thick Toor Dal + Bhindi/Beans Sabzi + Phulkas + Rice + Salad',
    dinnerCook: 'Palak Sabzi + Thick Masoor Dal + Phulkas',
    akashSide: '4 boiled eggs (AM) · Homestyle Chicken Curry or air-fry chicken (Lunch/Dinner) · 1 whey',
    sahanaSide: '1 whey/plant scoop in milk (AM) · Curd + 30g soya/sprouts (Lunch) · 80g tofu/paneer (Dinner)',
  },
  {
    day: 'Tue',
    breakfastCook: 'Poha with peas & roasted peanuts (light oil)',
    lunchCook: 'Rajma Masala (low oil) + Steamed Rice + Cucumber Raita',
    dinnerCook: 'Lauki Chana Dal + Jeera Aloo/Matar + Phulkas',
    akashSide: '4 egg omelette (AM) · 150g Tawa Fish/Chicken (Lunch/Dinner) · 1 whey',
    sahanaSide: '1 whey/plant scoop (AM) · Extra thick rajma + curd (Lunch) · Greek yogurt + 75g paneer bhurji',
  },
  {
    day: 'Wed',
    breakfastCook: 'Idli / Ragi Dosa + Thick Sambar (extra dal)',
    lunchCook: 'Soya-Matar Curry + Mix Veg + Phulkas + Curd',
    dinnerCook: 'Moong Dal Khichdi (thick) + Roasted Papad + Curd',
    akashSide: '4 boiled eggs (AM) · Home Chicken Curry (cook makes 1 pot!) · 1 whey',
    sahanaSide: '1 whey/plant scoop in milk (AM) · Soya-matar hits 30g protein naturally! · 80g grilled tofu (Dinner)',
  },
  {
    day: 'Thu',
    breakfastCook: 'Besan Chilla stuffed with onion/coriander + curd',
    lunchCook: 'Chole (light oil) + 1.5 Phulkas + Rice + Kachumber Salad',
    dinnerCook: 'Tinda/Gobhi Sabzi + Thick Arhar Dal + Phulkas',
    akashSide: '4 egg bhurji (AM) · 150g Pepper Chicken (Lunch/Dinner) · 1 whey',
    sahanaSide: '1 whey/plant scoop (AM) · Chole + curd + sprouts (Lunch) · 80g low-fat paneer tikka (Dinner)',
  },
  {
    day: 'Fri',
    breakfastCook: 'Vegetable Dalia / Oats Upma with peanuts',
    lunchCook: 'Punjabi Kadhi (baked/no-fry) or Dal Tadka + Aloo-Methi + Rice/Roti',
    dinnerCook: 'Matar-Paneer / Palak-Tofu (light gravy) + Phulkas',
    akashSide: '4 boiled eggs (AM) · Homestyle Egg Curry or Fish Fry (Lunch/Dinner) · 1 whey',
    sahanaSide: '1 whey/plant scoop in milk (AM) · Greek yogurt + sprouts (Lunch) · Matar-Paneer/Tofu (Dinner)',
  },
  {
    day: 'Sat',
    breakfastCook: '1–2 Stuffed Gobhi/Methi Paratha (1 tsp ghee) + Curd',
    lunchCook: 'Black Chana Curry + Jeera Rice + Salad + Curd',
    dinnerCook: 'Veg Pulao (with soya chunks) + Boondi/Cucumber Raita',
    akashSide: '4 egg whites + 2 whole (AM) · Home Chicken Curry (Lunch/Dinner) · 1 whey',
    sahanaSide: '1 whey/plant scoop (AM) · Black chana + curd (Lunch) · Soya Pulao + Greek yogurt (Dinner)',
  },
  {
    day: 'Sun',
    breakfastCook: 'Rava Utappam / Upma + Sambar (relaxed Sunday)',
    lunchCook: 'Dal Fry + Seasonal Sabzi + Phulkas + Rice (Akash: Sunday Chicken/Mutton light oil)',
    dinnerCook: 'Light Soup / Moong Dal + Stir-Fry Veggies + 1–2 Phulkas',
    akashSide: '3–4 eggs (AM) · Sunday Home Chicken Curry · 1 whey if short on protein',
    sahanaSide: '1 whey/plant scoop (AM) · Paneer/Tofu bhurji + curd (Lunch) · Sprouts + Greek yogurt (Snack)',
  },
];
