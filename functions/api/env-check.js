/**
 * Cloudflare Pages Function: GET /api/env-check
 * Returns visitor edge ASN, organization, region, timezone, IPv6 usage flag, and masked IP.
 */

const UNSUPPORTED_COUNTRIES = ['CN', 'HK', 'MO', 'RU', 'BY', 'IR', 'KP', 'CU', 'SY', 'VE'];

const DATACENTER_KEYWORDS = [
  'amazon', 'aws', 'google cloud', 'gcp', 'microsoft', 'azure', 'digitalocean',
  'vultr', 'choopa', 'hetzner', 'ovh', 'linode', 'akamai', 'oracle', 'alibaba',
  'aliyun', 'tencent', 'dmit', 'bandwagon', 'it7', 'gthost', 'leaseweb', 'm247',
  'datacamp', 'contabo', 'hostinger', 'fastly', 'cloudflare', 'zenlayer', 'cogent',
  'psychz', 'multacom', 'sharktech', 'eonix', 'quadranet', 'packethub', 'tzulo',
  'xtom', 'cera', 'netcup', 'scaleway', 'kamatera', 'akari', 'misaka', 'virmach',
  'cloudcone', 'hostdare', 'buyvm', 'frantech', 'reliablesite', 'hivelocity', 'fdcservers',
  'hosting', 'datacenter', 'data center', 'vps', 'cloud', 'server', 'colocation', 'colo'
];

function matchKeyword(lowerOrg, kw) {
  if (kw.length <= 4 || kw === 'cloud' || kw === 'server') {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(?:^|[^a-z0-9])' + escaped + '(?:$|[^a-z0-9])', 'i').test(lowerOrg);
  }
  return lowerOrg.indexOf(kw) !== -1;
}

const ISP_KEYWORDS = [
  'at&t', 'att', 'comcast', 'xfinity', 'verizon', 'charter', 'spectrum',
  't-mobile', 'frontier', 'cox', 'centurylink', 'lumen', 'sonic', 'optimum',
  'altice', 'windstream', 'starry', 'google fiber', 'cablevision', 'mediacom',
  'chinatelecom', 'china telecom', 'china unicom', 'china mobile', 'chinanet',
  'cmnet', 'unicom', 'residential', 'broadband', 'telecom', 'communications'
];

function maskIp(ip) {
  if (!ip) return '';
  if (ip.indexOf(':') !== -1) {
    const parts = ip.split(':').filter(Boolean);
    return (parts.slice(0, 2).join(':') || 'ipv6') + ':*:*';
  }
  const octets = ip.split('.');
  if (octets.length === 4) {
    return octets[0] + '.' + octets[1] + '.*.*';
  }
  return ip;
}

function classifyNetwork(asOrg, country) {
  const lower = (asOrg || '').toLowerCase();
  const isDc = DATACENTER_KEYWORDS.some((kw) => matchKeyword(lower, kw));
  const isIsp = ISP_KEYWORDS.some((kw) => matchKeyword(lower, kw));

  if (!country || UNSUPPORTED_COUNTRIES.includes(country.toUpperCase())) {
    return {
      networkType: 'unsupported_region',
      networkLabel: '非支持地区出口（' + (country || '未知') + '）',
      riskHint: '当前浏览器出口归属 ' + (country || '未知地区') + '，不在 Anthropic 官方支持服务地区内，直接登录或注册极易拦截或触发验证。'
    };
  }
  if (isDc && !isIsp) {
    return {
      networkType: 'datacenter',
      networkLabel: '疑似机房 / 云主机 ASN',
      riskHint: 'ASN 归属数据中心或云厂商，注册/付费阶段触发手机验证与 KYC 概率高，不建议用于开号。'
    };
  }
  if (isIsp) {
    return {
      networkType: 'isp_likely',
      networkLabel: '运营商家宽 / 蜂窝 ASN（初筛）',
      riskHint: 'ASN 属于常见运营商宽带/电信归属；边缘初筛不代表 0 欺诈分，开号前仍建议用 IPPure 与 IPQS 交叉复核。'
    };
  }
  return {
    networkType: 'unknown',
    networkLabel: '非常见 ASN（需人工复核）',
    riskHint: '边缘库无法直接断定是否为纯净住宅家宽，建议点击下方 IPPure + IPQS 核验真实归属与欺诈分。'
  };
}

export async function onRequest(context) {
  const { request } = context;
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  const cf = request.cf || {};
  const rawIp = request.headers.get('CF-Connecting-IP') || '';
  const isIpv6 = rawIp.indexOf(':') !== -1;
  const asOrg = cf.asOrganization || 'Unknown';
  const country = cf.country || '';
  const classification = classifyNetwork(asOrg, country);

  const payload = {
    ok: true,
    checkedAt: new Date().toISOString(),
    maskedIp: maskIp(rawIp),
    isIpv6,
    asn: cf.asn ? 'AS' + cf.asn : 'Unknown',
    asOrganization: asOrg,
    country,
    region: cf.region || '',
    city: cf.city || '',
    timezone: cf.timezone || '',
    colo: cf.colo || '',
    networkType: classification.networkType,
    networkLabel: classification.networkLabel,
    riskHint: classification.riskHint
  };

  return new Response(JSON.stringify(payload), { status: 200, headers });
}
