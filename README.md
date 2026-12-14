# Electrix email integration

Copy the four site files into the existing JusWrk/electrix publishing directory. In quote-notifications-config.js enter the existing Worker HTTPS origin and public Turnstile widget site key. The integration is disabled until both are supplied. The Turnstile widget must allow juswrk.github.io. Keep all secrets in Cloudflare and the existing private GitHub workflow.

Test with a dummy quote. View it, save a PDF, copy the project link, and make a change. Check the private Actions workflow and Gmail. A gateway HTTP 202 means queued. The first view reaching 90% sends the quote-ready event.
