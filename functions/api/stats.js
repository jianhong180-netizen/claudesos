/**
 * Cloudflare Pages Function: GET / POST /api/stats
 * Authenticated read-only Web Analytics endpoint backed by Cloudflare GraphQL API.
 * All credentials and identifiers are read exclusively from Cloudflare Pages environment secrets.
 */

const GRAPHQL_ENDPOINT = 'https://api.cloudflare.com/client/v4/graphql';

const RUM_QUERY = `
query($accountTag: String!, $siteTag: String!, $todayStart: Time!, $h24Start: Time!, $d7Start: Time!, $end: Time!) {
  viewer {
    accounts(filter: { accountTag: $accountTag }) {
      todayTotals: rumPageloadEventsAdaptiveGroups(
        limit: 1
        filter: { siteTag: $siteTag, datetime_geq: $todayStart, datetime_leq: $end, bot: 0 }
      ) {
        count
        sum { visits }
      }
      todayReferers: rumPageloadEventsAdaptiveGroups(
        limit: 10
        orderBy: [count_DESC]
        filter: { siteTag: $siteTag, datetime_geq: $todayStart, datetime_leq: $end, bot: 0 }
      ) {
        count
        sum { visits }
        dimensions { refererHost }
      }
      todayPaths: rumPageloadEventsAdaptiveGroups(
        limit: 10
        orderBy: [count_DESC]
        filter: { siteTag: $siteTag, datetime_geq: $todayStart, datetime_leq: $end, bot: 0 }
      ) {
        count
        sum { visits }
        dimensions { requestPath }
      }
      h24Totals: rumPageloadEventsAdaptiveGroups(
        limit: 1
        filter: { siteTag: $siteTag, datetime_geq: $h24Start, datetime_leq: $end, bot: 0 }
      ) {
        count
        sum { visits }
      }
      d7Totals: rumPageloadEventsAdaptiveGroups(
        limit: 1
        filter: { siteTag: $siteTag, datetime_geq: $d7Start, datetime_leq: $end, bot: 0 }
      ) {
        count
        sum { visits }
      }
    }
  }
}
`;

function baseHeaders(contentType = 'application/json; charset=utf-8') {
  return {
    'Content-Type': contentType,
    'Cache-Control': 'no-store, max-age=0',
    'X-Robots-Tag': 'noindex, nofollow',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Stats-Key'
  };
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: baseHeaders('application/json; charset=utf-8')
  });
}

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const enc = new TextEncoder();
  const bufA = enc.encode(a);
  const bufB = enc.encode(b);
  if (bufA.length !== bufB.length) return false;
  let diff = 0;
  for (let i = 0; i < bufA.length; i++) {
    diff |= bufA[i] ^ bufB[i];
  }
  return diff === 0;
}

function extractKey(request, url) {
  const auth = request.headers.get('Authorization') || '';
  if (auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  const headerKey = request.headers.get('X-Stats-Key');
  if (headerKey) return headerKey.trim();
  return (url.searchParams.get('key') || '').trim();
}

function computeWindows() {
  const now = new Date();
  const offsetMs = 8 * 3600 * 1000;
  const bjtNow = new Date(now.getTime() + offsetMs);
  const y = bjtNow.getUTCFullYear();
  const m = String(bjtNow.getUTCMonth() + 1).padStart(2, '0');
  const d = String(bjtNow.getUTCDate()).padStart(2, '0');
  const hh = String(bjtNow.getUTCHours()).padStart(2, '0');
  const mm = String(bjtNow.getUTCMinutes()).padStart(2, '0');
  const ss = String(bjtNow.getUTCSeconds()).padStart(2, '0');

  const todayMidnightUtcMs = Date.UTC(y, bjtNow.getUTCMonth(), bjtNow.getUTCDate(), 0, 0, 0) - offsetMs;
  return {
    generatedAtBjt: `${y}-${m}-${d} ${hh}:${mm}:${ss} +08:00`,
    todayStartBjt: `${y}-${m}-${d} 00:00:00 +08:00`,
    todayStart: new Date(todayMidnightUtcMs).toISOString(),
    h24Start: new Date(now.getTime() - 24 * 3600 * 1000).toISOString(),
    d7Start: new Date(now.getTime() - 7 * 24 * 3600 * 1000).toISOString(),
    end: now.toISOString()
  };
}

function normalizeTotals(arr) {
  const item = Array.isArray(arr) && arr[0] ? arr[0] : null;
  return {
    visits: item && item.sum ? Number(item.sum.visits || 0) : 0,
    pageViews: item ? Number(item.count || 0) : 0
  };
}

async function fetchSiteStats(token, accountTag, siteTag, windows) {
  const res = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'claudesos-stats-worker'
    },
    body: JSON.stringify({
      query: RUM_QUERY,
      variables: {
        accountTag,
        siteTag,
        todayStart: windows.todayStart,
        h24Start: windows.h24Start,
        d7Start: windows.d7Start,
        end: windows.end
      }
    })
  });

  if (!res.ok) {
    throw new Error(`Cloudflare API HTTP ${res.status}`);
  }
  const payload = await res.json();
  if (payload.errors && payload.errors.length) {
    throw new Error(payload.errors[0].message || 'Cloudflare GraphQL error');
  }
  const acc = payload?.data?.viewer?.accounts?.[0] || {};
  const referers = (acc.todayReferers || [])
    .map((r) => ({
      host: (r.dimensions && r.dimensions.refererHost) || '(direct)',
      pageViews: Number(r.count || 0),
      visits: Number(r.sum?.visits || 0)
    }));
  const paths = (acc.todayPaths || [])
    .map((p) => ({
      path: (p.dimensions && p.dimensions.requestPath) || '/',
      pageViews: Number(p.count || 0),
      visits: Number(p.sum?.visits || 0)
    }));

  return {
    today: {
      ...normalizeTotals(acc.todayTotals),
      topReferers: referers,
      topPaths: paths
    },
    last24h: normalizeTotals(acc.h24Totals),
    last7d: normalizeTotals(acc.d7Totals)
  };
}

function formatTextReport(data) {
  const lines = [
    `ClaudeSOS 实时流量看板（${data.generatedAtBjt} · 已排除爬虫）`,
    `今日统计起点：${data.todayStartBjt}`,
    ''
  ];
  for (const [domain, stats] of Object.entries(data.sites)) {
    lines.push(`【${domain}】`);
    lines.push(`- 今日：${stats.today.visits} Visits / ${stats.today.pageViews} Page views`);
    lines.push(`- 近 24h：${stats.last24h.visits} Visits / ${stats.last24h.pageViews} Page views`);
    lines.push(`- 近 7d：${stats.last7d.visits} Visits / ${stats.last7d.pageViews} Page views`);
    const extRefs = stats.today.topReferers.filter((r) => r.host !== domain && r.host !== '(direct)');
    const refText = extRefs.length
      ? extRefs.map((r) => `${r.host}(${r.pageViews}PV/${r.visits}V)`).join(' · ')
      : '暂无外部来源';
    const pathText = stats.today.topPaths.slice(0, 5).map((p) => `${p.path}(${p.pageViews})`).join(' · ') || '暂无';
    lines.push(`- 今日外链来源：${refText}`);
    lines.push(`- 今日热门页面：${pathText}`);
    lines.push('');
  }
  return lines.join('\n');
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: baseHeaders() });
  }
  if (request.method !== 'GET' && request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const requiredVars = [
    'CF_ANALYTICS_TOKEN',
    'CF_ACCOUNT_ID',
    'CF_SITE_TAG_CLAUDESOS',
    'CF_SITE_TAG_86AI',
    'STATS_ACCESS_KEY'
  ];
  const missing = requiredVars.filter((k) => !env[k]);
  if (missing.length) {
    return jsonResponse({ error: 'Server stats configuration incomplete', missing }, 503);
  }

  const url = new URL(request.url);
  const suppliedKey = extractKey(request, url);
  if (!timingSafeEqualStr(suppliedKey, env.STATS_ACCESS_KEY)) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  try {
    const windows = computeWindows();
    const [claudesosStats, ai86Stats] = await Promise.all([
      fetchSiteStats(env.CF_ANALYTICS_TOKEN, env.CF_ACCOUNT_ID, env.CF_SITE_TAG_CLAUDESOS, windows),
      fetchSiteStats(env.CF_ANALYTICS_TOKEN, env.CF_ACCOUNT_ID, env.CF_SITE_TAG_86AI, windows)
    ]);

    const report = {
      generatedAtBjt: windows.generatedAtBjt,
      todayStartBjt: windows.todayStartBjt,
      excludeBots: true,
      sites: {
        'claudesos.com': claudesosStats,
        '86ai.net': ai86Stats
      }
    };

    if ((url.searchParams.get('format') || '').toLowerCase() === 'text') {
      return new Response(formatTextReport(report), {
        status: 200,
        headers: baseHeaders('text/plain; charset=utf-8')
      });
    }
    return jsonResponse(report, 200);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Failed to fetch analytics' }, 502);
  }
}
