/**
 * Cloudflare Pages Function: POST /api/track
 * Privacy-preserving product & conversion funnel telemetry with strict allowlist.
 * Persists aggregate/event counts if ANALYTICS (Workers Analytics Engine) or TRACK_KV
 * binding is attached, and emits sanitized structured JSON logs with zero PII.
 * Never logs or persists IP, email, keys, tokens, logs, paths, or report text.
 */

const ALLOWED_EVENTS = new Set([
  'online_check_start',
  'online_check_complete',
  'online_check_error',
  'local_check_view',
  'local_command_copy',
  'ai_report_preview',
  'ai_report_copy',
  'group_report_preview',
  'group_report_copy',
  'lite_download_click',
  'skill_download_click',
  'github_click',
  'rescue_guide_click',
  'solution_section_view',
  'solution_ip_click',
  'solution_subscription_click',
  'solution_contact_click',
  'wechat_open',
  'wechat_copy',
  'qq_copy',
  'telegram_click',
  'affiliate_click',
  'report_solution_click'
]);

const UTM_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
const SAFE_UTM_RE = /^[a-zA-Z0-9._-]{1,48}$/;

function sanitizeUtmValue(val) {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  return SAFE_UTM_RE.test(trimmed) ? trimmed : '';
}

const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store'
};

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: HEADERS });
}

export async function onRequestPost(context) {
  try {
    const raw = await context.request.text();
    const parsed = raw ? JSON.parse(raw) : {};
    const event = typeof parsed.event === 'string' ? parsed.event.trim() : '';
    if (!ALLOWED_EVENTS.has(event)) {
      return new Response(JSON.stringify({ ok: false }), {
        status: 400,
        headers: { ...HEADERS, 'Content-Type': 'application/json; charset=utf-8' }
      });
    }

    const utm = {};
    for (const key of UTM_FIELDS) {
      const clean = sanitizeUtmValue(parsed[key]);
      if (clean) utm[key] = clean;
    }

    const payload = {
      type: 'claudesos_track',
      event,
      ...utm,
      ts: new Date().toISOString().slice(0, 10)
    };
    console.log(JSON.stringify(payload));

    const env = context.env || {};
    if (env.ANALYTICS && typeof env.ANALYTICS.writeDataPoint === 'function') {
      try {
        env.ANALYTICS.writeDataPoint({
          indexes: [event],
          blobs: [
            utm.utm_source || 'direct',
            utm.utm_medium || 'none',
            utm.utm_campaign || '',
            utm.utm_content || ''
          ],
          doubles: [1]
        });
      } catch (_) {}
    }

    if (env.TRACK_KV && typeof env.TRACK_KV.get === 'function' && typeof env.TRACK_KV.put === 'function') {
      const day = payload.ts;
      const src = utm.utm_source || 'direct';
      const kvKey = `agg:${day}:${event}:${src}`;
      context.waitUntil(
        env.TRACK_KV.get(kvKey)
          .then((v) => {
            const next = (parseInt(v || '0', 10) || 0) + 1;
            return env.TRACK_KV.put(kvKey, String(next), { expirationTtl: 60 * 60 * 24 * 90 });
          })
          .catch(() => {})
      );
    }

    return new Response(null, { status: 204, headers: HEADERS });
  } catch {
    return new Response(null, { status: 400, headers: HEADERS });
  }
}
