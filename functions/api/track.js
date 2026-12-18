/**
 * Cloudflare Pages Function: POST /api/track
 * Privacy-preserving product behavior telemetry with strict event-name allowlist.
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
  'rescue_guide_click'
]);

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
    return new Response(null, { status: 204, headers: HEADERS });
  } catch {
    return new Response(null, { status: 400, headers: HEADERS });
  }
}
