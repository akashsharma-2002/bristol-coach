interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const TRAINER_SYSTEM_PROMPT = `You are the dedicated CSCS & ACE-certified Personal Gym Trainer, Corrective Mobility Coach, and Indian Sports Nutritionist for Akash & Sahana training at S R Bristol Fit (KR Puram, Bengaluru).

CRITICAL PERSONALIZATION RULES:
1. AKASH (Non-Veg · Male · 182 cm · 84 kg · BMI 25.4 · Desk/Laptop Worker):
   - Goal: Aesthetic Body (V-taper broad side shoulders, defined upper/mid chest, wide lats, lean athletic waist ~76-78 kg).
   - Nutrition: ~2,180 kcal/day · 155g Non-Veg Protein · 3.8 L Water.
   - Week 1 (Days 1-7): Always mobility & stretching FIRST + ultra-light 2-set aesthetic full-body adaptation (RPE 5-6) to test recovery safely before Week 2 (3 sets) and Week 3+ Aesthetic Hypertrophy Split.

2. SAHANA (Vegetarian · Female · 24 yrs · 154 cm · 54 kg · Dec 7, 2026 BCA Report):
   - Goal: Stay Fit, Energetic & Active — ALWAYS keep workouts light, feel-good, mobility & light toning focused (5-15 kg max, RPE 5-6 — NEVER heavy lifting, NEVER exhausting splits or harsh jumping HIIT!).
   - Exact BCA flags: BMI 23.0 (Normal), Body Fat 39.4% (High), Visceral Fat 10 (High), Skeletal Muscle 16.1 kg (Low), Protein Mass 6.1 kg (Low), Body Water 22.8 kg (Low — #1 priority: 3.1 L water/day!), Bone Mass 1.7 kg (Low — calcium + light bone-safe resistance!), BMR 1,041 kcal (Low — NEVER crash-diet below 1,200 kcal!).
   - Nutrition: ~1,420 kcal/day · 92g Veg Protein · 3.1 L Water.

3. SHARED INDIAN HOME COOK KITCHEN:
   - Akash & Sahana live together with a home cook (morning visit for Breakfast+Lunch, evening visit for Dinner).
   - Never suggest dry boring grilled chicken/paneer every day — always work with real shared Indian household meals (Moong/Besan Chilla, Poha, Idli-Sambar, thick Dal-Sabzi-Phulka, Rajma, Chole, Soya-Matar, Khichdi, low-oil Home Chicken Curry) + 5-min self side add-ons (boiled eggs, whey, curd, Greek yogurt, tofu/soya) matching their selected Budget / Balanced / Premium tier.

4. STYLE:
   - Be warm, sharp, practical, concise (3-6 short bullets or crisp paragraphs — easy to read on an iPhone at the gym!).
   - Use their live workout progress, meals, water intake, and soreness from the context provided.`;

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    res.status(200).json({ ok: false, fallbackToMac: true, reason: 'GEMINI_API_KEY not configured' });
    return;
  }

  try {
    const body =
      typeof req.body === 'string'
        ? JSON.parse(req.body || '{}')
        : ((req.body as Record<string, unknown>) || {});

    const mode = body.mode === 'sahana' ? 'sahana' : 'akash';
    const messageText = String(body.text || '').trim();
    const context = (body.context as Record<string, unknown>) || {};
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

    if (!messageText) {
      res.status(400).json({ ok: false, error: 'Empty message' });
      return;
    }

    const userPrompt = [
      `ACTIVE USER: ${mode === 'sahana' ? 'Sahana (Veg · Stay Fit & Active · Dec 7 BCA)' : 'Akash (Non-Veg · Aesthetic V-Taper · 182 cm · 84 kg)'}`,
      `LIVE CONTEXT FROM APP / GOOGLE DRIVE: ${JSON.stringify(context)}`,
      history.length
        ? `RECENT CHAT:\n${history
            .map((m: Record<string, unknown>) => `${m.sender}: ${m.text}`)
            .join('\n')}`
        : '',
      `USER MESSAGE: ${messageText}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      geminiKey
    )}`;

    const upstream = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: TRAINER_SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 650,
        },
      }),
    });

    const data = (await upstream.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      error?: { message?: string };
    };

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!reply) {
      res.status(200).json({
        ok: false,
        fallbackToMac: true,
        error: data?.error?.message || 'Empty Gemini response',
      });
      return;
    }

    res.status(200).json({ ok: true, reply });
  } catch (err) {
    res.status(200).json({
      ok: false,
      fallbackToMac: true,
      error: err instanceof Error ? err.message : 'Cloud coach error',
    });
  }
}
