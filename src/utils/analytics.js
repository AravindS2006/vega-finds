const ANALYTICS_KEY = 'vega_finds_analytics_v1';

const EMPTY = {
  outboundClicks: {},
  shares: {},
  copies: {},
  cardDownloads: {},
  pageViews: {},
  recentEvents: []
};

function readStore() {
  try {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    if (!raw) return { ...EMPTY };
    const parsed = JSON.parse(raw);
    return {
      outboundClicks: parsed.outboundClicks || {},
      shares: parsed.shares || {},
      copies: parsed.copies || {},
      cardDownloads: parsed.cardDownloads || {},
      pageViews: parsed.pageViews || {},
      recentEvents: Array.isArray(parsed.recentEvents) ? parsed.recentEvents : []
    };
  } catch {
    return { ...EMPTY };
  }
}

function writeStore(data) {
  try {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues
  }
}

export function trackEvent(type, slug, label = '') {
  if (!slug) return;
  const store = readStore();
  const bucketMap = {
    outbound_click: 'outboundClicks',
    share: 'shares',
    copy: 'copies',
    card_download: 'cardDownloads',
    page_view: 'pageViews'
  };
  const bucket = bucketMap[type];
  if (bucket) {
    store[bucket][slug] = (store[bucket][slug] || 0) + 1;
  }
  store.recentEvents.unshift({
    type,
    slug,
    label,
    at: new Date().toISOString()
  });
  store.recentEvents = store.recentEvents.slice(0, 40);
  writeStore(store);
}

export function getAnalyticsSummary() {
  const store = readStore();
  const sum = (obj) => Object.values(obj).reduce((a, b) => a + Number(b || 0), 0);
  return {
    ...store,
    totals: {
      outboundClicks: sum(store.outboundClicks),
      shares: sum(store.shares),
      copies: sum(store.copies),
      cardDownloads: sum(store.cardDownloads),
      pageViews: sum(store.pageViews)
    }
  };
}

export function resetAnalytics() {
  writeStore({ ...EMPTY });
}
