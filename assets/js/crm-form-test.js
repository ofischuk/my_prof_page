/**
 * Test mode for the CRM form, loaded only when the address ends in ?crm-test.
 * Intercepts the submit before Zoho's script sees it and lists the data.
 */
(function() {
  "use strict";

  const form = document.querySelector('#crmWebToEntityForm form');
  const panel = document.createElement('div');
  panel.id = 'crmTestPanel';
  panel.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:100000;max-height:45vh;overflow:auto;padding:12px 20px;background:#273d4e;color:#fff;font:14px/1.5 monospace;white-space:pre-wrap;overflow-wrap:anywhere';
  const HELP = 'CRM TEST MODE - nothing is sent to Zoho. Fill in either form and press Send Message.';
  panel.textContent = HELP;
  panel.addEventListener('click', () => { panel.textContent = HELP; });
  document.body.appendChild(panel);

  window.addEventListener('submit', (e) => {
    if (e.target !== form) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const lines = [...new FormData(form)].map(([name, value]) => `${name}: ${value || '(empty)'}`);
    panel.textContent = `CRM TEST MODE - NOT sent (click here to close). Would go to ${form.action}\n\n${lines.join('\n')}`;
  }, true);
})();
