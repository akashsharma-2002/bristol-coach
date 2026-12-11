interface ApiRequest {
  method?: string;
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

function firstParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] || '';
  return val || '';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  const bridgeUrl = process.env.DRIVE_BRIDGE_URL;
  const pin = process.env.DRIVE_ACCESS_PIN || 'bristol2026';

  if (!bridgeUrl) {
    res.status(503).json({
      ok: false,
      error: 'Vercel DRIVE_BRIDGE_URL environment variable is not configured yet.',
    });
    return;
  }

  try {
    if (req.method === 'GET') {
      const action = firstParam(req.query.action) || 'sync_all';
      const key = firstParam(req.query.key);
      const qs = new URLSearchParams({ action, pin });
      if (key) qs.set('key', key);

      const upstream = await fetch(`${bridgeUrl}?${qs.toString()}`, {
        method: 'GET',
        redirect: 'follow',
      });
      const text = await upstream.text();
      try {
        res.status(200).json(JSON.parse(text));
      } catch {
        res.status(502).json({ ok: false, error: 'Non-JSON response from Google Drive bridge' });
      }
      return;
    }

    if (req.method === 'POST') {
      const parsedBody =
        typeof req.body === 'string'
          ? JSON.parse(req.body || '{}')
          : ((req.body as Record<string, unknown>) || {});

      const payload = { ...parsedBody, pin };

      const upstream = await fetch(bridgeUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      const text = await upstream.text();
      try {
        res.status(200).json(JSON.parse(text));
      } catch {
        res.status(502).json({ ok: false, error: 'Non-JSON write response from Google Drive bridge' });
      }
      return;
    }

    res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Drive proxy error',
    });
  }
}
