import { gatewayOrigin, turnstileSiteKey } from './quote-notifications-config.js';
import { verify } from './quote-notifications.js?v=webnest-click';

if (location.hash === '#webnest-click') {
  history.replaceState(null, '', location.pathname + location.search);
  if (gatewayOrigin && turnstileSiteKey) sendClickAlert().catch(() => {});
}

async function sendClickAlert() {
  const endpoint = new URL('/webnest-click', gatewayOrigin);
  if (endpoint.protocol !== 'https:') return;
  const token = await verify(undefined, document.querySelector('#click-verification'), 'webnest-click');
  await fetch(endpoint, {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({turnstile_token: token}), signal: AbortSignal.timeout(30000),
  });
}

