// The 900+ Testosterone Accelerator program, turned into a daily system.
// Source: ../program-spec.md (built from the 13 module PDFs).

export const TZ = "Asia/Kolkata";
export const START = "2026-12-06"; // Day 1
export const GOAL = "2027-03-28"; // Birthday: shredded
export const TOTAL_DAYS = 112;

export type Phase = "morning" | "day" | "discipline" | "night";

export type Habit = {
  id: string;
  label: string;
  why: string;
  phase: Phase;
  trainingOnly?: boolean;
};

export const PHASES: { id: Phase; label: string; hint: string }[] = [
  { id: "morning", label: "Morning", hint: "Win the first 2 hours" },
  { id: "day", label: "Day", hint: "Fuel, move, sun" },
  { id: "discipline", label: "Zero tolerance", hint: "Non-negotiables" },
  { id: "night", label: "Night", hint: "Set up tomorrow" },
];

export const HABITS: Habit[] = [
  // Morning
  { id: "wake", label: "Up at fixed wake time", why: "Same sleep/wake time 6+ days a week (M7)", phase: "morning" },
  { id: "no_phone_am", label: "No screens first hour", why: "0 screens within an hour of waking (M6)", phase: "morning" },
  { id: "am_sun", label: "Morning sun on face, 2-5 min", why: "Sets circadian rhythm, lowers cortisol; ideally 7-9am (M6)", phase: "morning" },
  { id: "grounding", label: "Grounding barefoot, 20 min", why: "Feet on the earth every day (M6 #9)", phase: "morning" },
  { id: "salt_water", label: "0.5-1L water + sea salt", why: "Electrolyte hydration on waking, never tap (M6, N4)", phase: "morning" },
  { id: "breakfast", label: "Breakfast ≥50g protein by 10am", why: "Paneer, greek yogurt, whey + carbs; never skip (M5, M6)", phase: "morning" },
  { id: "coffee_rules", label: "Coffee: ≤2 cups, with food, not first 90 min", why: "Never fasted (M6, M4.1)", phase: "morning" },
  { id: "am_supps", label: "AM supps", why: "Alpha Hormone, D3 5,000 IU, K2 200mcg, multi, Vit C 500mg (M9)", phase: "morning" },

  // Day
  { id: "workout", label: "Workout done (1-2 RIR)", why: "Module 8 split", phase: "day", trainingOnly: true },
  { id: "pre_gym", label: "Pre-gym: 30-60g carbs + supps", why: "Creatine 5g, L-carnitine 2g, L-theanine 200mg (M5, M9)", phase: "day", trainingOnly: true },
  { id: "intra", label: "Intra drink: 1L water, ½ lemon, salt, honey", why: "Training-day hydration (M9)", phase: "day", trainingOnly: true },
  { id: "full_sun", label: "20+ min full-body sun", why: "No sunscreen; zinc oxide/coconut oil ok (M6, M7)", phase: "day" },
  { id: "walks", label: "15-min walk after meals", why: "Blood sugar control (M4.1)", phase: "day" },
  { id: "meal_plan", label: "Meal plan followed, no snacking", why: "No mindless eating (M6 #8, M9)", phase: "day" },
  { id: "clean_food", label: "Zero seed oils / processed food", why: "No PUFAs, packaged food (M4.1, N1)", phase: "day" },
  { id: "fats", label: "Ghee / butter + full-fat dairy", why: "Dietary fat + cholesterol for T, the veg way (M6 #16)", phase: "day" },
  { id: "no_stim_pm", label: "No caffeine/nicotine after 12pm", why: "Protects deep + REM sleep (M7)", phase: "day" },
  { id: "no_estrogen", label: "No tap water, plastics, soy", why: "Xenoestrogen avoidance (M4.2)", phase: "day" },

  // Discipline
  { id: "no_alcohol", label: "Zero alcohol", why: "Completely off for the whole run (M6 #4)", phase: "discipline" },
  { id: "no_pmo", label: "No porn / masturbation", why: "Motivation + zinc (M6 #5)", phase: "discipline" },
  { id: "no_scroll", label: "No social media scrolling", why: "Unless it makes you money (M6 #12)", phase: "discipline" },

  // Night
  { id: "yogurt", label: "Greek yogurt + 1 tbsp honey", why: "Night snack: protein + carbs lower cortisol (M5, M6 #13)", phase: "night" },
  { id: "last_meal", label: "Last meal ≥2h before bed", why: "M7", phase: "night" },
  { id: "no_screens_pm", label: "No screens 1h before bed, phone out", why: "Blue light kills REM; bed is for sleep (M7)", phase: "night" },
  { id: "pm_supps", label: "PM supps", why: "Mag glycinate 400mg, Pomegranate Complete, boron 6mg (M9)", phase: "night" },
  { id: "lights_out", label: "Lights out on time, room cool + dark", why: "Fixed bedtime, 65°F, never past 12am (M7)", phase: "night" },
];

export type MetricKey = "weight" | "calories" | "protein" | "steps" | "sleep" | "water";

export const METRICS: { key: MetricKey; label: string; unit: string; step: number }[] = [
  { key: "weight", label: "Weight", unit: "kg", step: 0.1 },
  { key: "calories", label: "Calories", unit: "kcal", step: 10 },
  { key: "protein", label: "Protein", unit: "g", step: 1 },
  { key: "steps", label: "Steps", unit: "", step: 100 },
  { key: "sleep", label: "Sleep", unit: "h", step: 0.25 },
  { key: "water", label: "Water", unit: "L", step: 0.25 },
];

export const STEPS_TARGET = 12000;
export const STEPS_MIN = 8000;
export const SLEEP_TARGET = 7;
export const DEFAULT_WEIGHT_KG = 75;

// M4.1: maintenance = lb × 15, cut 300-500. Protein ≥ 1g/lb.
export function targetsFor(weightKg: number) {
  const lb = weightKg * 2.2046;
  return {
    calories: Math.round((lb * 15 - 400) / 10) * 10,
    protein: Math.round(lb),
  };
}

// ---------- Training (Module 8) ----------
export type Exercise = { name: string; sets: string; rir: string; rest: string };
export type Workout = { id: string; name: string; focus: string; exercises: Exercise[] };

export const WORKOUTS: Record<string, Workout> = {
  push: {
    id: "push",
    name: "Upper, Push",
    focus: "Chest, shoulders, triceps",
    exercises: [
      { name: "Incline DB Press", sets: "1×8, 2×10, 1×12", rir: "1-2", rest: "3m" },
      { name: "Neutral-grip Pull-ups", sets: "3 × 80% of max reps", rir: "-", rest: "3m" },
      { name: "Flat DB Press", sets: "3×10", rir: "1-2", rest: "3m" },
      { name: "1-Arm DB Row", sets: "3×10", rir: "1-2", rest: "3m" },
      { name: "DB Lateral Raise", sets: "2×15", rir: "1-2", rest: "2m" },
      { name: "Incline DB Curl", sets: "1×8, 2×10-12", rir: "1-2", rest: "2m" },
      { name: "Tricep Pushdown", sets: "2×10, 1×12-15", rir: "1-2", rest: "2m" },
      { name: "Overhead DB Tricep Ext.", sets: "2×10, 1×12", rir: "1-2", rest: "2m" },
    ],
  },
  lower1: {
    id: "lower1",
    name: "Lower #1",
    focus: "Quads, hamstrings, glutes",
    exercises: [
      { name: "Leg Curl", sets: "1×12, 2×15, 1×20", rir: "2-3", rest: "2m" },
      { name: "Goblet Squat", sets: "1×10 (heaviest), 2×20", rir: "1-2", rest: "3m" },
      { name: "DB Romanian Deadlift", sets: "3×10-12", rir: "2-3", rest: "3m" },
      { name: "Bulgarian Split Squat", sets: "3×10 each leg", rir: "1-2", rest: "3m" },
      { name: "Single-leg Calf Raise", sets: "3×15-20", rir: "1-2", rest: "2m" },
      { name: "Ab Crunch", sets: "3×AMRAP", rir: "0-1", rest: "2m" },
      { name: "Plank", sets: "2× max hold", rir: "-", rest: "2m" },
    ],
  },
  pull: {
    id: "pull",
    name: "Upper, Pull",
    focus: "Back, shoulders, arms",
    exercises: [
      { name: "1-Arm DB Row (bench)", sets: "1×8, 2×10, 1×12", rir: "1-2", rest: "3m" },
      { name: "Flat DB Bench Press", sets: "3×10", rir: "1-2", rest: "3m" },
      { name: "Machine Row", sets: "1×10, 2×12", rir: "1-2", rest: "3m" },
      { name: "Seated DB Shoulder Press", sets: "1×8, 2×10", rir: "1-2", rest: "3m" },
      { name: "Rear Delt Raise", sets: "2×15, 1×20", rir: "1-2", rest: "3m" },
      { name: "Incline DB Curl", sets: "1×8, 3×10-12", rir: "1-2", rest: "3m" },
      { name: "Overhead DB Tricep Ext.", sets: "2×10, 1×12", rir: "1-2", rest: "3m" },
    ],
  },
  lower2: {
    id: "lower2",
    name: "Lower #2",
    focus: "High-rep legs",
    exercises: [
      { name: "Leg Curl", sets: "1×12, 2×15, 1×20", rir: "2-3", rest: "2m" },
      { name: "Leg Press", sets: "1×15, 3×20", rir: "1-2", rest: "3m" },
      { name: "Glute-Ham Raise", sets: "3×AMRAP", rir: "0-1", rest: "3m" },
      { name: "Leg Extension", sets: "3×15", rir: "1-2", rest: "2m" },
      { name: "Seated Calf Raise", sets: "3×15-20", rir: "1-2", rest: "2m" },
      { name: "Ab Crunch", sets: "3×AMRAP", rir: "0-1", rest: "2m" },
      { name: "Plank", sets: "2× max hold", rir: "-", rest: "2m" },
    ],
  },
};

// 0 = Sunday. Lower #2 has no day in the PDF; Saturday by default.
export const SCHEDULE: Record<number, string | null> = {
  0: null,
  1: "push",
  2: null,
  3: "lower1",
  4: null,
  5: "pull",
  6: "lower2",
};

// ---------- Meals (Module 9 structure, 100% vegetarian: no meat, fish or eggs) ----------
export type MealDay = { id: number; type: "Training" | "Rest"; meals: { name: string; items: string }[] };

const NIGHT = { name: "Night snack", items: "1-2 cups non-fat greek yogurt + 1 tbsp honey + berries" };
const INTRA = { name: "Intra-workout", items: "1L water + ½ lemon + 1 tsp salt + 1 tbsp honey" };

export const MEAL_DAYS: MealDay[] = [
  {
    id: 1,
    type: "Training",
    meals: [
      { name: "Breakfast", items: "150g paneer bhurji in ghee, 1 scoop whey in 300ml milk, 2-3 rice cakes, berries, fresh OJ" },
      INTRA,
      { name: "Lunch", items: "150g paneer tikka, 1 cup moong dal, 100g basmati rice, 1 cup steamed cruciferous veg, an apple" },
      { name: "Dinner", items: "200g paneer tikka in ghee, 1 large boiled potato, cucumber-onion salad" },
      NIGHT,
    ],
  },
  {
    id: 2,
    type: "Rest",
    meals: [
      { name: "Breakfast", items: "2 paneer-filled moong dal chillas, 3-4 brazil nuts/walnuts, 10g pumpkin seeds, greek yogurt + honey + berries" },
      { name: "Lunch", items: "1 cup soaked rajma or chole, 100g paneer, 1 cup basmati rice, 1 cup steamed cruciferous veg" },
      { name: "Dinner", items: "250g paneer tikka in ghee, 1 large baked or boiled potato" },
      NIGHT,
    ],
  },
  {
    id: 3,
    type: "Training",
    meals: [
      { name: "Breakfast", items: "2 besan chillas stuffed with 50g paneer, sourdough toast with butter, whey in milk, berries, fresh OJ" },
      INTRA,
      { name: "Lunch (post-gym)", items: "200g paneer roasted with garlic + 1 diced onion, 1 cup white basmati rice mixed in" },
      { name: "Dinner", items: "1.5 cups masoor/moong dal, 100g paneer, 1 cup basmati rice, 1 cup steamed cruciferous veg" },
      NIGHT,
    ],
  },
  {
    id: 4,
    type: "Rest",
    meals: [
      { name: "Breakfast", items: "150g paneer with honey + seasonal fruit, 1 cup greek yogurt, 2-3 rice cakes" },
      { name: "Lunch", items: "150g tandoori paneer in 1 tbsp butter, steamed cruciferous veg, 1-2 apples + berries" },
      { name: "Dinner", items: "200g hung-curd paneer tikka, 1 cup moong dal, ½ cup basmati rice" },
      NIGHT,
    ],
  },
];

// Mon→D1, Wed→D3, Fri→D1, Sat→D3; rest days alternate D2/D4.
const MEAL_BY_DOW: Record<number, number> = { 0: 4, 1: 1, 2: 2, 3: 3, 4: 4, 5: 1, 6: 3 };

// ---------- Weekly targets ----------
export const WEEKLY = [
  { id: "sauna", label: "Sauna", target: 3, hint: "2-3×/week (M4.2)" },
  { id: "cardio", label: "Intense cardio", target: 2, hint: "20-30 min, 2-3×/week, not more (M4.1)" },
  { id: "zone2", label: "Zone 2 (×30 min)", target: 2, hint: "1-1.5 h/week, incline walk (N1)" },
  { id: "fight", label: "Fight training", target: 1, hint: "1h bag/pads: jab, cross, hook (M6 #6)" },
  { id: "prep", label: "Meal prep", target: 2, hint: "Paneer, dal, curd ready, so the plan holds" },
  { id: "photo", label: "Progress photo", target: 1, hint: "Same light, same time, every week" },
] as const;

export function nutritionRules(weightKg: number) {
  const t = targetsFor(weightKg);
  return [
    `Calories ≤ ${t.calories} kcal, every day`,
    `Protein ≥ ${t.protein} g, every day`,
    "Breakfast ≥ 50 g protein by 10am",
    "Meal plan only: no snacking",
    "Zero seed oils and processed food",
    "Pure veg: no meat, fish or eggs. Protein from paneer, greek yogurt, whey, dal",
    "Ghee, butter and full-fat dairy daily",
    "No caffeine or nicotine after 12pm; coffee ≤ 2 cups, with food",
    "Training days: 30-60 g carbs + supps pre-gym, intra drink",
    "Last meal ≥ 2h before bed",
    "No tap water, plastics or soy",
  ];
}

// ---------- Date helpers (all in IST) ----------
export function todayIST(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: TZ });
}

function toUTC(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return Date.UTC(y, m - 1, day);
}

export function addDays(d: string, n: number): string {
  return new Date(toUTC(d) + n * 86400000).toISOString().slice(0, 10);
}

export function diffDays(a: string, b: string): number {
  return Math.round((toUTC(b) - toUTC(a)) / 86400000);
}

export function dow(d: string): number {
  return new Date(toUTC(d)).getUTCDay();
}

export function dayNumber(d: string): number {
  return diffDays(START, d) + 1;
}

export function weekStart(d: string): string {
  const w = dow(d);
  return addDays(d, w === 0 ? -6 : 1 - w); // Monday
}

export function workoutFor(d: string): Workout | null {
  const id = SCHEDULE[dow(d)];
  return id ? WORKOUTS[id] : null;
}

export function mealDayFor(d: string): MealDay {
  return MEAL_DAYS[MEAL_BY_DOW[dow(d)] - 1];
}

export function habitsFor(d: string): Habit[] {
  const training = !!workoutFor(d);
  return HABITS.filter((h) => training || !h.trainingOnly);
}

export function prettyDate(d: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Date(toUTC(d)).toLocaleDateString("en-IN", { ...opts, timeZone: "UTC" });
}

export function allProgramDays(): string[] {
  return Array.from({ length: TOTAL_DAYS }, (_, i) => addDays(START, i));
}
