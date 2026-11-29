(function (window) {
'use strict';
const allowed = new Set(['landing_view','free_registration','module_start','booking_start','verified_payment_capture','repeat_booking']);
const emitted = new Set();

function campaign(source = window.location.search) {
  const safe = {};
  for (const [key,value] of new URLSearchParams(source)) {
    if (/^utm_(source|medium|campaign|term|content|id)$/.test(key) &&
        /^[a-z0-9][a-z0-9 ._+-]{0,63}$/i.test(value) && value.replace(/\D/g,'').length < 8) {
      safe[key] = value;
    }
  }
  return safe;
}

function record(name, deduplicationKey) {
  const settings = window.MentorMeasurement;
  if (!allowed.has(name) || settings?.consent !== true || typeof settings.receive !== 'function') return;
  const key = deduplicationKey && name + ':' + deduplicationKey;
  if (key && emitted.has(key)) return;
  if (key) {
    if (emitted.size >= 100) emitted.delete(emitted.values().next().value);
    emitted.add(key);
  }
  try {
    settings.receive(Object.freeze({ name, campaign:Object.freeze(campaign()) }));
  } catch {
    if (key) emitted.delete(key);
  }
}

window.MentorFunnel = Object.freeze({ campaign, record });
function landing() {
  if (!document.getElementById('landingHeroActions')) return;
  record('landing_view','current-page');
  document.getElementById('free')?.addEventListener('click',event => {
    const link = event.target.closest('a');
    if (link && link.origin === window.location.origin && /\/(?:modules|Met_Train_Pro|MR_Skill)\//.test(link.pathname)) record('module_start');
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',landing,{ once:true });
else landing();
})(window);
