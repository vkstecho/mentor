/* Met Train uses the Mentor language preference. */
window.MT_LANGUAGES = [{code:'en',label:'English'},{code:'hi',label:'हिन्दी'}];

function mtNormalizeLanguage(value) {
  return /^(hi(?:[-_]in)?|hindi|hin)$/i.test(String(value || '').trim()) ? 'hi' : 'en';
}
function mtGetLang() {
  try { return mtNormalizeLanguage(localStorage.getItem('mentor_lang') || localStorage.getItem('mt_lang')); }
  catch { return 'en'; }
}
function mtSetLang(value) {
  var lang=mtNormalizeLanguage(value);
  try { localStorage.setItem('mentor_lang',lang); } catch {}
  return lang;
}
