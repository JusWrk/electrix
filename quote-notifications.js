import { gatewayOrigin, turnstileSiteKey } from './quote-notifications-config.js';

const enabled = Boolean(gatewayOrigin && turnstileSiteKey);
let apiPromise;
let queue = Promise.resolve();

function loadTurnstile() {
  if (globalThis.turnstile) return Promise.resolve(globalThis.turnstile);
  return apiPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    const timer = setTimeout(() => fail(new Error('Verification script timed out')), 12000);
    function fail(error) {
      clearTimeout(timer);
      script.remove();
      apiPromise = undefined;
      reject(error);
    }
    script.onload = () => {
      if (!globalThis.turnstile) return fail(new Error('Verification script unavailable'));
      clearTimeout(timer);
      resolve(globalThis.turnstile);
    };
    script.onerror = () => fail(new Error('Verification script could not load'));
    document.head.append(script);
  });
}

export async function verify(reference, mount, action = 'quote-event') {
  const api = await loadTurnstile();
  const host = document.createElement('div');
  mount.append(host);
  let widget, timer;
  try {
    return await new Promise((resolve, reject) => {
      const fail = () => reject(new Error('Quote verification did not complete'));
      timer = setTimeout(fail, 45000);
      widget = api.render(host, {
        sitekey: turnstileSiteKey, action, ...(reference ? {cData: reference} : {}),
        execution: 'execute', appearance: 'interaction-only', retry: 'never',
        callback: resolve, 'error-callback': fail, 'expired-callback': fail,
        'timeout-callback': fail,
      });
      if (!widget) throw new Error('Could not render quote verification');
      api.execute(widget);
    });
  } finally {
    clearTimeout(timer);
    try { if (widget) api.remove(widget); } finally { host.remove(); }
  }
}

export function quoteNotificationsEnabled() {
  return enabled;
}

export function queueQuoteEvent(quote, mount) {
  if (!enabled) return Promise.resolve(false);
  async function send() {
    const endpoint = new URL('/quote-events', gatewayOrigin);
    if (endpoint.protocol !== 'https:') throw new Error('Quote gateway requires HTTPS');
    const turnstile_token = await verify(quote.reference, mount());
    const body = JSON.stringify({...quote, turnstile_token});
    if (quote.quote_text.length > 20000 || new TextEncoder().encode(body).length > 60000) {
      throw new Error('Quote exceeds gateway size limit');
    }
    const response = await fetch(endpoint, {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body, signal: AbortSignal.timeout(30000),
    });
    if (response.status !== 202 || !(await response.json()).accepted) {
      throw new Error('Quote notification was not queued');
    }
    return true;
  }
  const result = queue.then(send);
  queue = result.catch(() => {});
  return result;
}

