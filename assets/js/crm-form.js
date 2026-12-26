/**
 * Zoho CRM form, shared by all pages:
 * - the "Call for Bids" button in the header opens it in a popup
 * - a page with <div id="crmFormSlot"></div> also shows it there (Contact section)
 * Zoho's script finds the form by id, so each page holds one form that is moved
 * between the two places instead of two copies.
 */
(function() {
  "use strict";

  const FORM_HTML = `
<div id="crmWebToEntityForm" class="crmWebToEntityForm crm-form">
  <form id="webform1061236000000570546" action="https://crm.zoho.eu/crm/WebToLeadForm" name="WebToLeads1061236000000570546" method="POST" data-wf-submit="checkMandatory1061236000000570546" accept-charset="UTF-8">
    <!-- Do not remove: required by Zoho -->
    <input type="text" style="display:none;" name="xnQsjsdp" value="7b7305d5a379cf1b5c8fc4b3a08e2fb5eccdd12a8a24d1696146fb97857c65d2">
    <input type="hidden" name="zc_gad" id="zc_gad" value="">
    <input type="text" style="display:none;" name="xmIwtLD" value="4477d03b5cd69246b813deaf199bad313fd543a694e77438ce5e6ca0376e0c57b16cba6499cef7b4a3ab961cd2416f3d">
    <input type="text" style="display:none;" name="actionType" value="TGVhZHM=">
    <input type="text" style="display:none;" name="returnURL" value="https://goldenpath-software.eu/#contact">
    <!-- Spam trap: must stay empty -->
    <input type="text" style="display:none;" name="aG9uZXlwb3Q" value="" tabindex="-1" autocomplete="off">
    <!-- Set by this script depending on where the form was opened -->
    <select id="Lead_Source" name="Lead Source" data-wf-change="addAriaSelected1061236000000570546" aria-label="Lead Source" style="display:none;">
      <option value="Website - Call for Bids">Website - Call for Bids</option>
      <option value="Website - Contact" selected>Website - Contact</option>
    </select>

    <div class="row gy-4">

      <div class="col-md-6">
        <input type="text" id="Last_Name" name="Last Name" class="form-control" placeholder="Your Name *" aria-label="Your Name" maxlength="80" autocomplete="name" required>
      </div>

      <div class="col-md-6">
        <input type="email" ftype="email" id="Email" name="Email" class="form-control" placeholder="Your Email" aria-label="Your Email" maxlength="100" autocomplete="email">
      </div>

      <div class="col-md-6">
        <input type="text" inputmode="tel" id="Phone" name="Phone" class="form-control" placeholder="Phone" aria-label="Phone" maxlength="30" autocomplete="tel">
      </div>

      <div class="col-md-6">
        <input type="text" id="Company" name="Company" class="form-control" placeholder="Company" aria-label="Company" maxlength="200" autocomplete="organization">
      </div>

      <div class="col-md-12">
        <textarea id="Description" name="Description" class="form-control" rows="4" placeholder="Message" aria-label="Message"></textarea>
      </div>

      <div class="col-md-12 text-center">
        <div class="sent-message" role="status">Your message has been sent. Thank you!</div>
        <button type="submit" id="formsubmit" class="formsubmit">Send Message</button>
      </div>

    </div>

    <!-- Do not remove: Zoho form settings -->
    <span id="wfConfig1061236000000570546" class="wfaWebformConfigAnchor" data-wf-config='{&#34;formId&#34;:&#34;1061236000000570546&#34;,&#34;actiononsubmit&#34;:0,&#34;msgs&#34;:{&#34;validEmail&#34;:&#34;Please enter a valid email address.&#34;,&#34;cannotEmpty&#34;:&#34;cannot be empty.&#34;,&#34;fileUpload&#34;:&#34;Please select a file to upload.&#34;,&#34;cannotNone&#34;:&#34;cannot be none.&#34;},&#34;mndFields&#34;:[{&#34;name&#34;:&#34;Last Name&#34;,&#34;label&#34;:&#34;Name&#34;}],&#34;isReCaptchaEnabled&#34;:false,&#34;isNumberFieldUsed&#34;:false,&#34;isCheckboxPresent&#34;:false,&#34;isPrivacyTool&#34;:false,&#34;isInvFieldUsed&#34;:true,&#34;isDateFieldUsed&#34;:false,&#34;type&#34;:0,&#34;bindCaptchaFocusListener&#34;:false,&#34;isCookieConsentFlowEnabled&#34;:true,&#34;isCaptcha&#34;:false,&#34;isfileUp&#34;:false,&#34;isWebformsActionEnabled&#34;:true,&#34;htmlFormName&#34;:&#34;WebToLeads1061236000000570546&#34;,&#34;picklistPresent&#34;:true,&#34;isZLiveDeskTracking&#34;:false}' data-ajax-replace-pending="true"></span>
  </form>
</div>
`;

  const MODAL_HTML = `
<div class="modal fade crm-modal" id="bidsModal" tabindex="-1" aria-labelledby="bidsModalTitle" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title" id="bidsModalTitle">Get The Offer</h2>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body"></div>
    </div>
  </div>
</div>
`;

  // Do not remove: Zoho form script and analytics
  const ZOHO_SCRIPTS = [
    { src: 'https://crm.zoho.eu/crm/javascript/webform-runtime.js' },
    { id: 'wf_anal', src: 'https://crm.zohopublic.eu/crm/WebFormAnalyticsServeServlet?rid=b44f20d9e8826140270a99fc0c71a282c274397ce8ed2f8ce57aa1af660e0a7f08677e1d6d7d97e21a393a17cae81880gid5eef3ed5bf1eb82ea05abca244d9482b474b6289862f27f0d235978b11c3468bgid0a86aa01744d6626fb4127c24d49867506fb9ce21dc4714304352eb3e15edcf9gid9115bd5ecee933d661dd6826af3fd9a06f9586d4606325cdfcffc247d646bca9&tw=63f79c04f9e643d5d9f079766c020a8685ffb3301048031ebf7319e7c810b333&version=v2' }
  ];

  const SENT_KEY = 'crmFormSentAt';
  const slot = document.querySelector('#crmFormSlot');
  const openButton = document.querySelector('.header .cta-btn');

  document.body.insertAdjacentHTML('beforeend', MODAL_HTML);
  const modal = document.querySelector('#bidsModal');
  const modalBody = modal.querySelector('.modal-body');
  (slot || modalBody).insertAdjacentHTML('beforeend', FORM_HTML);
  const wrapper = document.querySelector('#crmWebToEntityForm');

  if (openButton) {
    openButton.dataset.bsToggle = 'modal';
    openButton.dataset.bsTarget = '#bidsModal';
  }

  const form = wrapper.querySelector('form');
  const button = form.querySelector('#formsubmit');
  const leadSource = form.querySelector('#Lead_Source');
  const sentMessage = form.querySelector('.sent-message');

  leadSource.value = slot ? 'Website - Contact' : 'Website - Call for Bids';

  modal.addEventListener('show.bs.modal', () => {
    if (!slot) return;
    slot.style.minHeight = slot.offsetHeight + 'px'; // keep the page from jumping behind the popup
    sentMessage.classList.remove('d-block');
    modalBody.appendChild(wrapper);
    leadSource.value = 'Website - Call for Bids';
  });

  modal.addEventListener('shown.bs.modal', () => form.querySelector('#Last_Name').focus());

  modal.addEventListener('hidden.bs.modal', () => {
    if (!slot) return;
    slot.appendChild(wrapper);
    slot.style.minHeight = '';
    leadSource.value = 'Website - Contact';
  });

  /**
   * After saving the lead, Zoho sends the visitor back to /#contact.
   * Remember the submit so the thank-you message can be shown on return.
   */
  document.addEventListener('submit', (e) => { // on document, so it runs after Zoho's own handler
    if (e.target !== form || e.defaultPrevented) return; // rejected by Zoho's validation
    try { sessionStorage.setItem(SENT_KEY, Date.now()); } catch (e) { /* storage blocked */ }
  });

  function showThankYouOnReturn() {
    let sentAt = 0;
    try {
      sentAt = Number(sessionStorage.getItem(SENT_KEY));
      sessionStorage.removeItem(SENT_KEY);
    } catch (e) { /* storage blocked */ }
    const nav = performance.getEntriesByType('navigation')[0];
    const wentBack = nav && nav.type === 'back_forward';
    if (!wentBack && location.hash === '#contact' && Date.now() - sentAt < 5 * 60 * 1000) {
      sentMessage.classList.add('d-block');
    }
  }
  if (slot) showThankYouOnReturn();

  // Browser "Back" can restore the page with the button still disabled by Zoho's script
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) button.disabled = false;
  });

  ZOHO_SCRIPTS.forEach((attributes) => {
    const script = Object.assign(document.createElement('script'), attributes);
    script.async = false; // keep the order
    form.appendChild(script);
  });

  /**
   * Test mode (any page with ?crm-test, e.g. index.html?crm-test): shows what would be sent, sends nothing.
   * The button stays disabled until the test script has loaded.
   */
  if (new URLSearchParams(location.search).has('crm-test')) {
    button.disabled = true;
    const script = document.createElement('script');
    script.src = 'assets/js/crm-form-test.js';
    script.onload = () => { button.disabled = false; };
    document.body.appendChild(script);
  }
})();
