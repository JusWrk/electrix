import { gatewayOrigin, turnstileSiteKey } from './quote-notifications-config.js';
import { verify } from './quote-notifications.js?v=webnest-click';

const form = document.querySelector('#interest');
const status = document.querySelector('#selection-status');
const button = form.querySelector('button[type="submit"]');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  const data = new FormData(form);
  const interests = data.getAll('interest');
  if (!interests.length) {
    status.textContent = 'Choose at least one checkbox.';
    form.querySelector('input[type="checkbox"]').focus();
    return;
  }
  button.disabled = true;
  status.textContent = 'Submitting your enquiry…';
  try {
    if (!gatewayOrigin || !turnstileSiteKey) throw new Error('Enquiries unavailable');
    const endpoint = new URL('/webnest-enquiry', gatewayOrigin);
    if (endpoint.protocol !== 'https:') throw new Error('Enquiries unavailable');
    const turnstile_token = await verify(undefined, document.querySelector('#enquiry-verification'), 'webnest-enquiry');
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        interests, name: data.get('name').trim(),
        email: data.get('email').trim(), message: data.get('message').trim(),
        turnstile_token
      }),
      signal: AbortSignal.timeout(30000)
    });
    if (response.status !== 202 || !(await response.json()).accepted) throw new Error('Enquiry not accepted');
    form.reset();
    status.textContent = 'Thank you. Your enquiry was submitted.';
  } catch {
    status.textContent = 'We could not confirm your enquiry. Your details are still here. Please try again.';
  } finally {
    button.disabled = false;
  }
});
