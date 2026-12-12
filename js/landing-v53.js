(() => {
  'use strict';
  const language = document.getElementById('landingLanguage');
  const labels = [...document.querySelectorAll('[data-hi]')].map(node => [node, node.textContent]);
  function setLanguage(value) {
    const hi = value === 'hi';
    document.documentElement.lang = hi ? 'hi' : 'en';
    for (const link of document.querySelectorAll('[data-resume-standalone]')) {
      const target = new URL(link.href);
      target.searchParams.set('lang', hi ? 'hi' : 'en');
      link.href = target.href;
    }
    for (const [node, english] of labels) node.textContent = hi ? node.dataset.hi : english;
    language.textContent = hi ? 'English' : 'हिन्दी';
    language.setAttribute('aria-label', hi ? 'अंग्रेज़ी में देखें' : 'Read in Hindi');
    try { localStorage.setItem('mentor_lang', hi ? 'hi' : 'en'); } catch {}
    document.dispatchEvent(new Event('mentor-language-changed'));
  }
  let locale = 'en';
  try { locale = localStorage.getItem('mentor_lang') || 'en'; } catch {}
  setLanguage(locale);
  language.addEventListener('click', () => setLanguage(document.documentElement.lang === 'hi' ? 'en' : 'hi'));

  const incoming = new URLSearchParams(location.search);
  for (const link of document.querySelectorAll('a[href^="mentor.html"]')) {
    const target = new URL(link.href);
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content']) {
      const value = incoming.get(key);
      if (value && /^[A-Za-z0-9 ._~-]{1,120}$/.test(value)) target.searchParams.set(key, value);
    }
    if (incoming.get('from') === 'mp') {
      target.searchParams.set('from', 'mp');
      if (/^[6-9][0-9]{9}$/.test(incoming.get('mobile') || '')) target.searchParams.set('mobile', incoming.get('mobile'));
    }
    link.href = target.href;
  }
  const legacyAnchors = { tracks: 'mentoring', platform: 'free', 'learning-goals': 'modules', contact: 'site-contact', who: 'mentor-profile' };
  const restoreAnchor = () => {
    const target = legacyAnchors[location.hash.slice(1)];
    if (target) document.getElementById(target)?.scrollIntoView();
  };
  restoreAnchor();
  window.addEventListener('hashchange', restoreAnchor);
  document.getElementById('footerYear').textContent = new Date().getFullYear();
  window.MentorShowcase?.observe(document.getElementById('landingVideoShowcase'));
  window.MentorShowcase?.feedback(document.getElementById('landingTestimonials'), document.getElementById('testimonials'));
  if ('serviceWorker' in navigator) {
    const register = () => navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }
})();
