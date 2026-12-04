/* Mentor resume editor and the supplied sixteen template renderers. */
const defaultData = {
  fullName: '',
  jobTitle: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  portfolio: '',
  includePhoto: false,
  photoData: null,
  summary: '',
  experiences: [],
  education: [],
  certifications: [],
  techSkills: '',
  softSkills: '',
  languages: '',
  projects: [],
  template: 'ats',
  compact: false
};

let data = structuredClone(defaultData);
let owner = null;
let profile = null;
let saveWarning = false;
const language = (english, hindi) => document.documentElement.lang === 'hi' ? hindi : english;
const themeKey = 'mentor-resume-theme';
const draftKey = uid => 'mentor-resume-draft:v52:' + uid;
const templates = new Set(['ats','executive','minimalist','classic','fresher','technical','manager','academic',
  'modern','elegant','creative','twocolumn','sidebar','compact','navy','timeline']);
let currentStep = 1;
const totalSteps = 6;

// ========== DOM Refs ==========
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function refreshForm() {
  renderExperienceList();
  renderEducationList();
  renderCertificationList();
  renderProjectList();
  populateForm();
  showStep(1, false);
}

export function openResume(uid, account) {
  owner = uid;
  profile = account;
  saveWarning = false;
  data = loadData(uid);
  $('#resumeEditor').classList.remove('preview-mode');
  refreshForm();
}

export function clearResume() {
  owner = profile = null;
  data = structuredClone(defaultData);
  clearTimeout(toastTimer);
  $('#toast').classList.remove('show');
  $('#toast').textContent = '';
  $('#photoInput').value = $('#importJsonInput').value = '';
  refreshForm();
  $('#resumePaper').replaceChildren();
}

// ========== Theme ==========
function applyTheme(theme) {
  const html = document.documentElement;
  if (theme === 'dark') {
    html.classList.add('dark');
  } else {
    html.classList.remove('dark');
  }
  try { localStorage.setItem(themeKey, theme); } catch {}
}

function toggleTheme() {
  const isDark = document.documentElement.classList.contains('dark');
  applyTheme(isDark ? 'light' : 'dark');
}

// ========== Persistence ==========
const lengths = { fullName:120, jobTitle:120, email:254, phone:40, location:120,
  linkedin:300, portfolio:300, summary:6000, techSkills:1200, softSkills:1200, languages:1200 };
const lists = {
  experiences:{title:150,company:150,location:120,start:50,end:50,bullets:8000},
  education:{degree:150,school:150,location:120,start:50,end:50,details:5000},
  certifications:{name:200,issuer:200},
  projects:{title:200,meta:200,desc:8000}
};
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function validateStrings(value, fields) {
  const result = {};
  for (const [field, limit] of Object.entries(fields)) {
    const member = value[field] ?? '';
    if (typeof member !== 'string' || member.length > limit) throw new Error('Invalid field');
    result[field] = member;
  }
  return result;
}

function photoBytes(value) {
  if (typeof value !== 'string' || value.length > 2900000) throw new Error('Photo too large');
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) throw new Error('Unsupported photo');
  const bytes = Uint8Array.from(atob(match[2]), char => char.charCodeAt(0));
  const type = match[1];
  const sig = String.fromCharCode(...bytes.slice(0,12));
  const valid = type === 'jpeg' ? bytes[0]===255 && bytes[1]===216 && bytes[2]===255
    : type === 'png' ? sig.startsWith('\x89PNG\r\n\x1a\n')
    : sig.startsWith('RIFF') && sig.slice(8,12)==='WEBP';
  if (!valid || bytes.length>2*1024*1024) throw new Error('Invalid photo');
  return new Blob([bytes], {type:'image/'+type});
}

function validateDraft(value) {
  if (!isObject(value)) throw new Error('Invalid draft');
  const next = { ...structuredClone(defaultData), ...validateStrings(value, lengths) };
  for (const [field, structure] of Object.entries(lists)) {
    const rows = value[field] ?? [];
    if (!Array.isArray(rows) || rows.length > 40 || rows.some(row => !isObject(row))) throw new Error('Invalid list');
    next[field] = rows.map(row => validateStrings(row, structure));
  }
  for (const flag of ['compact','includePhoto']) {
    if (value[flag] !== undefined && typeof value[flag] !== 'boolean') throw new Error('Invalid setting');
    next[flag] = value[flag] ?? false;
  }
  if (value.template !== undefined && !templates.has(value.template)) throw new Error('Invalid template');
  next.template = value.template ?? 'ats';
  if (value.photoData != null) {
    photoBytes(value.photoData);
    if (next.includePhoto) next.photoData = value.photoData;
  }
  return next;
}

function loadData(uid) {
  try {
    const raw = localStorage.getItem(draftKey(uid));
    return raw ? validateDraft(JSON.parse(raw)) : structuredClone(defaultData);
  } catch {
    showToast(language('The saved draft could not be opened.', 'सहेजा गया ड्राफ़्ट खुल नहीं सका।'), true);
    return structuredClone(defaultData);
  }
}

function saveData() {
  if (!owner) return;
  collectFormData();
  try { localStorage.setItem(draftKey(owner), JSON.stringify(data)); }
  catch {
    if (!saveWarning) showToast(language('Browser storage is unavailable. Download a JSON backup.',
      'ब्राउज़र में सहेजना संभव नहीं है। JSON बैकअप डाउनलोड करें।'), true);
    saveWarning = true;
  }
}

function readFile(file) {
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function normalizePhoto(blob) {
  const bitmap = await createImageBitmap(blob);
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width*bitmap.height>24000000) throw new Error('Image dimensions');
    const scale = Math.min(1,600/Math.max(bitmap.width,bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width*scale));
    canvas.height = Math.max(1, Math.round(bitmap.height*scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/jpeg',0.86);
  } finally { bitmap.close(); }
}

function collectFormData() {
  data.fullName = $('#fullName')?.value || '';
  data.jobTitle = $('#jobTitle')?.value || '';
  data.email = $('#email')?.value || '';
  data.phone = $('#phone')?.value || '';
  data.location = $('#location')?.value || '';
  data.linkedin = $('#linkedin')?.value || '';
  data.portfolio = $('#portfolio')?.value || '';
  data.includePhoto = $('#includePhoto')?.checked || false;
  data.summary = $('#summary')?.value || '';
  data.techSkills = $('#techSkills')?.value || '';
  data.softSkills = $('#softSkills')?.value || '';
  data.languages = $('#languages')?.value || '';
  data.compact = $('#compactSpacing')?.checked || false;
}

function populateForm() {
  $('#fullName').value = data.fullName;
  $('#jobTitle').value = data.jobTitle;
  $('#email').value = data.email;
  $('#phone').value = data.phone;
  $('#location').value = data.location;
  $('#linkedin').value = data.linkedin;
  $('#portfolio').value = data.portfolio;
  $('#includePhoto').checked = data.includePhoto;
  $('#summary').value = data.summary;
  $('#techSkills').value = data.techSkills;
  $('#softSkills').value = data.softSkills;
  $('#languages').value = data.languages;
  $('#compactSpacing').checked = data.compact;

  $('#photoUploadArea').classList.toggle('hidden', !data.includePhoto);
  $('#photoPreview').classList.toggle('hidden', !data.photoData);
  if (data.photoData) $('#photoImg').src = data.photoData;
  else $('#photoImg').removeAttribute('src');
  $('#templateSelect').value = data.template;

  updateSummaryCount();
}

// ========== Wizard Navigation ==========
function showStep(step, focus = true) {
  currentStep = step;
  $$('.wizard-step').forEach(node => node.classList.toggle('hidden', node.id !== 'step-' + step));
  $('#prevBtn').disabled = step === 1;
  $('#nextBtn').textContent = step === totalSteps ? language('Preview resume','रिज़्यूमे देखें') : language('Next','आगे');
  $('#progressBar').style.width = String(step/totalSteps*100) + '%';
  $('#currentStepNum').textContent = step;
  const titles = [
    ['Personal and contact details','व्यक्तिगत और संपर्क जानकारी'],
    ['Professional summary','पेशेवर सारांश'],['Work experience','कार्य अनुभव'],
    ['Education and certifications','शिक्षा और प्रमाणपत्र'],['Skills and languages','कौशल और भाषाएँ'],
    ['Projects and additional information','प्रोजेक्ट और अन्य जानकारी']
  ];
  const title = $('#stepTitle');
  title.textContent = language(...titles[step - 1]);
  if (focus) { title.tabIndex = -1; title.focus(); }
  renderResume();
}

// ========== Dynamic Lists ==========
function renderExperienceList() {
  const list = $('#experienceList');
  list.innerHTML = '';
  if (!data.experiences.length) {
    data.experiences.push(emptyExperience());
  }
  data.experiences.forEach((exp, idx) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <button type="button" class="remove-btn" data-idx="${idx}" aria-label="Remove" data-remove>×</button>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
        <div>
          <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="पद">Job Title</label>
          <input type="text" class="form-input exp-title" data-idx="${idx}" value="${esc(exp.title)}" placeholder="Senior Developer" />
        </div>
        <div>
          <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="कंपनी">Company</label>
          <input type="text" class="form-input exp-company" data-idx="${idx}" value="${esc(exp.company)}" placeholder="Acme Corp" />
        </div>
        <div>
          <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="स्थान">Location</label>
          <input type="text" class="form-input exp-location" data-idx="${idx}" value="${esc(exp.location)}" placeholder="Remote / City" />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="शुरुआत">Start</label>
            <input type="text" class="form-input exp-start" data-idx="${idx}" value="${esc(exp.start)}" placeholder="Jan 2020" />
          </div>
          <div>
            <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="समाप्ति">End</label>
            <input type="text" class="form-input exp-end" data-idx="${idx}" value="${esc(exp.end)}" placeholder="Present" />
          </div>
        </div>
      </div>
      <div>
        <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="उपलब्धियाँ (एक पंक्ति में एक)">Achievements (one per line)</label>
        <textarea class="form-input exp-bullets resize-none" data-idx="${idx}" rows="3" placeholder="• Led team of 5 engineers&#10;• Increased performance by 40%">${esc(exp.bullets)}</textarea>
      </div>
    `;
    list.appendChild(card);
  });

  // Bind remove & inputs
  localizeRows(list);
  list.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx, 10);
      data.experiences.splice(idx, 1);
      if (!data.experiences.length) data.experiences.push(emptyExperience());
      renderExperienceList();
      saveData();
      renderResume();
    });
  });

  list.querySelectorAll('input, textarea').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = parseInt(e.target.dataset.idx, 10);
      const field = e.target.className.match(/exp-(\w+)/)?.[1];
      if (field && data.experiences[idx]) {
        data.experiences[idx][field] = e.target.value;
        saveData();
        renderResume();
      }
    });
  });
}

function emptyExperience() {
  return { title: '', company: '', location: '', start: '', end: '', bullets: '' };
}

function renderEducationList() {
  const list = $('#educationList');
  list.innerHTML = '';
  if (!data.education.length) data.education.push(emptyEducation());
  data.education.forEach((edu, idx) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <button type="button" class="remove-btn" data-idx="${idx}" aria-label="Remove" data-remove>×</button>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
        <div>
          <label class="block text-xs font-medium mb-1 text-slate-500">Degree / Program</label>
          <input type="text" class="form-input edu-degree" data-idx="${idx}" value="${esc(edu.degree)}" placeholder="B.S. Computer Science" />
        </div>
        <div>
          <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="संस्थान">Institution</label>
          <input type="text" class="form-input edu-school" data-idx="${idx}" value="${esc(edu.school)}" placeholder="Stanford University" />
        </div>
        <div>
          <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="स्थान">Location</label>
          <input type="text" class="form-input edu-location" data-idx="${idx}" value="${esc(edu.location)}" placeholder="CA, USA" />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="शुरुआत">Start</label>
            <input type="text" class="form-input edu-start" data-idx="${idx}" value="${esc(edu.start)}" placeholder="2016" />
          </div>
          <div>
            <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="समाप्ति">End</label>
            <input type="text" class="form-input edu-end" data-idx="${idx}" value="${esc(edu.end)}" placeholder="2020" />
          </div>
        </div>
      </div>
      <div>
        <label class="block text-xs font-medium mb-1 text-slate-500">Details (GPA, honors, etc.)</label>
        <input type="text" class="form-input edu-details" data-idx="${idx}" value="${esc(edu.details)}" placeholder="GPA 3.8, Dean's List" />
      </div>
    `;
    list.appendChild(card);
  });

  localizeRows(list);
  list.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx, 10);
      data.education.splice(idx, 1);
      if (!data.education.length) data.education.push(emptyEducation());
      renderEducationList();
      saveData();
      renderResume();
    });
  });

  list.querySelectorAll('input').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = parseInt(e.target.dataset.idx, 10);
      const field = e.target.className.match(/edu-(\w+)/)?.[1];
      if (field && data.education[idx]) {
        data.education[idx][field] = e.target.value;
        saveData();
        renderResume();
      }
    });
  });
}

function emptyEducation() {
  return { degree: '', school: '', location: '', start: '', end: '', details: '' };
}

function renderCertificationList() {
  const list = $('#certificationList');
  list.innerHTML = '';
  data.certifications.forEach((cert, idx) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <button type="button" class="remove-btn" data-idx="${idx}" aria-label="Remove" data-remove>×</button>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
        <div>
          <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="प्रमाणपत्र का नाम">Certification Name</label>
          <input type="text" class="form-input cert-name" data-idx="${idx}" value="${esc(cert.name)}" placeholder="AWS Solutions Architect" />
        </div>
        <div>
          <label class="block text-xs font-medium mb-1 text-slate-500">Issuer / Year</label>
          <input type="text" class="form-input cert-issuer" data-idx="${idx}" value="${esc(cert.issuer)}" placeholder="Amazon – 2023" />
        </div>
      </div>
    `;
    list.appendChild(card);
  });

  localizeRows(list);
  list.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx, 10);
      data.certifications.splice(idx, 1);
      renderCertificationList();
      saveData();
      renderResume();
    });
  });

  list.querySelectorAll('input').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = parseInt(e.target.dataset.idx, 10);
      const field = e.target.className.match(/cert-(\w+)/)?.[1];
      if (field && data.certifications[idx]) {
        data.certifications[idx][field] = e.target.value;
        saveData();
        renderResume();
      }
    });
  });
}

function renderProjectList() {
  const list = $('#projectList');
  list.innerHTML = '';
  if (!data.projects.length) data.projects.push(emptyProject());
  data.projects.forEach((proj, idx) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <button type="button" class="remove-btn" data-idx="${idx}" aria-label="Remove" data-remove>×</button>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
        <div>
          <label class="block text-xs font-medium mb-1 text-slate-500">Title</label>
          <input type="text" class="form-input proj-title" data-idx="${idx}" value="${esc(proj.title)}" placeholder="Project / Publication Name" />
        </div>
        <div>
          <label class="block text-xs font-medium mb-1 text-slate-500">Link / Year</label>
          <input type="text" class="form-input proj-meta" data-idx="${idx}" value="${esc(proj.meta)}" placeholder="github.com/... or 2024" />
        </div>
      </div>
      <div>
        <label class="block text-xs font-medium mb-1 text-slate-500" data-hi="विवरण">Description</label>
        <textarea class="form-input proj-desc resize-none" data-idx="${idx}" rows="2" placeholder="Brief description of impact and tech used">${esc(proj.desc)}</textarea>
      </div>
    `;
    list.appendChild(card);
  });

  localizeRows(list);
  list.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx, 10);
      data.projects.splice(idx, 1);
      if (!data.projects.length) data.projects.push(emptyProject());
      renderProjectList();
      saveData();
      renderResume();
    });
  });

  list.querySelectorAll('input, textarea').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = parseInt(e.target.dataset.idx, 10);
      const field = e.target.className.match(/proj-(\w+)/)?.[1];
      if (field && data.projects[idx]) {
        data.projects[idx][field] = e.target.value;
        saveData();
        renderResume();
      }
    });
  });
}

function emptyProject() {
  return { title: '', meta: '', desc: '' };
}

// ========== Resume Rendering ==========
function renderResume() {
  collectFormData();
  const paper = $('#resumePaper');
  const tpl = data.template || 'executive';

  // Reset classes
  paper.className = `resume-paper template-${tpl}`;
  // Photo only when toggle ON and image present (all 16 layouts supported via unified CSS)
  if (data.includePhoto && data.photoData) paper.classList.add('with-photo');
  if (data.compact || tpl === 'compact' || tpl === 'ats') paper.classList.add('compact');
  if (tpl === 'twocolumn' || tpl === 'sidebar' || tpl === 'technical') {
    paper.innerHTML = renderTwoColumn();
  } else if (tpl === 'creative' || tpl === 'modern') {
    paper.innerHTML = renderCreative();
  } else {
    paper.innerHTML = renderSingleColumn();
  }
}

function contactItems() {
  const items = [];
  if (data.email) items.push(`<span><i class="fas fa-envelope"></i> ${esc(data.email)}</span>`);
  if (data.phone) items.push(`<span><i class="fas fa-phone"></i> ${esc(data.phone)}</span>`);
  if (data.location) items.push(`<span><i class="fas fa-map-marker-alt"></i> ${esc(data.location)}</span>`);
  if (data.linkedin) items.push(`<span><i class="fab fa-linkedin"></i> ${esc(data.linkedin.replace(/^https?:\/\//, ''))}</span>`);
  if (data.portfolio) items.push(`<span><i class="fas fa-globe"></i> ${esc(data.portfolio.replace(/^https?:\/\//, ''))}</span>`);
  return items.join('');
}

function photoHTML() {
  if (data.includePhoto && data.photoData) {
    return `<div class="photo-wrap"><img src="${data.photoData}" alt="Photo" /></div>`;
  }
  return '<div class="photo-wrap"></div>';
}

function summarySection() {
  if (!data.summary.trim()) return '';
  return `
    <div class="section">
      <div class="section-title">Professional Summary</div>
      <div class="item-desc">${esc(data.summary).replace(/\n/g, '<br>')}</div>
    </div>`;
}

const hasContent = row => Object.values(row).some(value => value.trim());

function experienceSection() {
  const items = data.experiences.filter(hasContent);
  if (!items.length) return '';
  return `
    <div class="section resume-experience">
      <div class="section-title">Work Experience</div>
      ${items.map(e => `
        <div class="item">
          <div class="item-header">
            <div>
              <div class="item-title">${esc(e.title)}${e.company ? ' · ' + esc(e.company) : ''}</div>
              ${e.location ? `<div class="item-subtitle">${esc(e.location)}</div>` : ''}
            </div>
            <div class="item-date">${[e.start, e.end].filter(Boolean).map(esc).join(' – ')}</div>
          </div>
          ${e.bullets ? `<div class="item-desc"><ul>${e.bullets.split('\n').filter(Boolean).map(b => `<li>${esc(b.replace(/^[•\-\*]\s*/, ''))}</li>`).join('')}</ul></div>` : ''}
        </div>
      `).join('')}
    </div>`;
}

function educationSection() {
  const items = data.education.filter(hasContent);
  if (!items.length) return '';
  return `
    <div class="section">
      <div class="section-title">Education</div>
      ${items.map(e => `
        <div class="item">
          <div class="item-header">
            <div>
              <div class="item-title">${esc(e.degree)}</div>
              <div class="item-subtitle">${esc(e.school)}${e.location ? ' · ' + esc(e.location) : ''}</div>
            </div>
            <div class="item-date">${[e.start, e.end].filter(Boolean).map(esc).join(' – ')}</div>
          </div>
          ${e.details ? `<div class="item-desc">${esc(e.details)}</div>` : ''}
        </div>
      `).join('')}
    </div>`;
}

function certSection() {
  const items = data.certifications.filter(hasContent);
  if (!items.length) return '';
  return `
    <div class="section">
      <div class="section-title">Certifications</div>
      ${items.map(c => `
        <div class="item">
          <div class="item-header">
            <div class="item-title">${esc(c.name)}</div>
            <div class="item-date">${esc(c.issuer)}</div>
          </div>
        </div>
      `).join('')}
    </div>`;
}

function skillsSection(forSidebar = false) {
  const tech = data.techSkills.split(',').map(s => s.trim()).filter(Boolean);
  const soft = data.softSkills.split(',').map(s => s.trim()).filter(Boolean);
  const langs = data.languages.split(',').map(s => s.trim()).filter(Boolean);
  if (!tech.length && !soft.length && !langs.length) return '';

  if (forSidebar) {
    let html = '';
    if (tech.length) {
      html += `<div class="sidebar-section"><div class="sidebar-title">Technical Skills</div>${tech.map(s => `<div class="skill-tag">${esc(s)}</div>`).join('')}</div>`;
    }
    if (soft.length) {
      html += `<div class="sidebar-section"><div class="sidebar-title">Soft Skills</div>${soft.map(s => `<div class="skill-tag">${esc(s)}</div>`).join('')}</div>`;
    }
    if (langs.length) {
      html += `<div class="sidebar-section"><div class="sidebar-title">Languages</div>${langs.map(s => `<div class="skill-tag">${esc(s)}</div>`).join('')}</div>`;
    }
    return html;
  }

  const skillGroup = (title, skills) => skills.length ?
    `<div class="section"><div class="section-title">${title}</div><div class="skills-list">
      ${skills.map(skill => `<span class="skill-tag">${esc(skill)}</span>`).join('')}
    </div></div>` : '';
  const languages = langs.length ?
    `<div class="section"><div class="section-title">Languages</div><div class="item-desc">${langs.map(esc).join(' · ')}</div></div>` : '';
  return skillGroup('Technical Skills', tech) + skillGroup('Soft Skills', soft) + languages;
}

function projectsSection() {
  const items = data.projects.filter(hasContent);
  if (!items.length) return '';
  return `
    <div class="section">
      <div class="section-title">Projects & Publications</div>
      ${items.map(p => `
        <div class="item">
          <div class="item-header">
            <div class="item-title">${esc(p.title)}</div>
            <div class="item-date">${esc(p.meta)}</div>
          </div>
          ${p.desc ? `<div class="item-desc">${esc(p.desc)}</div>` : ''}
        </div>
      `).join('')}
    </div>`;
}


function renderSingleColumn() {
  return `
    <div class="header">
      ${photoHTML()}
      <div class="header-text">
        <h1 class="header-name">${esc(data.fullName) || 'Your Name'}</h1>
        ${data.jobTitle ? `<div class="header-title">${esc(data.jobTitle)}</div>` : ''}
        <div class="header-contact">${contactItems()}</div>
      </div>
    </div>
    ${summarySection()}
    ${experienceSection()}
    ${educationSection()}
    ${certSection()}
    ${skillsSection(false)}
    ${projectsSection()}
  `;
}

function renderCreative() {
  return `
    <div class="header">
      ${photoHTML()}
      <div class="header-text">
        <h1 class="header-name">${esc(data.fullName) || 'Your Name'}</h1>
        ${data.jobTitle ? `<div class="header-title">${esc(data.jobTitle)}</div>` : ''}
        <div class="header-contact">${contactItems()}</div>
      </div>
    </div>
    <div class="body">
      ${summarySection()}
      ${experienceSection()}
      ${educationSection()}
      ${certSection()}
      ${skillsSection(false)}
      ${projectsSection()}
    </div>
  `;
}

function renderTwoColumn() {
  const contactHTML = [];
  if (data.email) contactHTML.push(`<div><i class="fas fa-envelope fa-fw"></i> ${esc(data.email)}</div>`);
  if (data.phone) contactHTML.push(`<div><i class="fas fa-phone fa-fw"></i> ${esc(data.phone)}</div>`);
  if (data.location) contactHTML.push(`<div><i class="fas fa-map-marker-alt fa-fw"></i> ${esc(data.location)}</div>`);
  if (data.linkedin) contactHTML.push(`<div><i class="fab fa-linkedin fa-fw"></i> ${esc(data.linkedin.replace(/^https?:\/\//, ''))}</div>`);
  if (data.portfolio) contactHTML.push(`<div><i class="fas fa-globe fa-fw"></i> ${esc(data.portfolio.replace(/^https?:\/\//, ''))}</div>`);

  return `
    <div class="sidebar">
      ${photoHTML()}
      <h1 class="header-name">${esc(data.fullName) || 'Your Name'}</h1>
      ${data.jobTitle ? `<div class="header-title">${esc(data.jobTitle)}</div>` : ''}
      <div class="sidebar-section">
        <div class="sidebar-title">Contact</div>
        <div class="sidebar-contact">${contactHTML.join('')}</div>
      </div>
      ${skillsSection(true)}
    </div>
    <div class="main">
      ${summarySection()}
      ${experienceSection()}
      ${educationSection()}
      ${certSection()}
      ${projectsSection()}
    </div>
  `;
}

// ========== Helpers ==========
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, symbol => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[symbol]);
}

let toastTimer;
function showToast(message, isError = false) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.toggle('resume-error',isError);
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove('show'),3200);
}

function updateSummaryCount() {
  const el = $('#summaryCount');
  if (el) el.textContent = ($('#summary')?.value || '').length;
}

function localizeRows(list) {
  const rows = [...list.children];
  const schema = lists[({experienceList:'experiences',educationList:'education',
    certificationList:'certifications',projectList:'projects'})[list.id]];
  for (const [index,row] of rows.entries()) {
    row.querySelectorAll('input,textarea').forEach((input,n) => {
      const field = input.className.match(/(?:exp|edu|cert|proj)-(\w+)/)?.[1];
      input.maxLength = schema[field] || 8000;
      input.id = list.id + '-' + index + '-' + n;
      const label = input.previousElementSibling;
      if (label?.tagName === 'LABEL') label.htmlFor = input.id;
    });
  }
  if (document.documentElement.lang !== 'hi') return;
  list.querySelectorAll('[data-hi]').forEach(label => { label.textContent=label.dataset.hi; });
  list.querySelectorAll('[data-remove]').forEach(button => { button.setAttribute('aria-label','हटाएँ'); });
}

function previewMode(show) {
  $('#resumeEditor').classList.toggle('preview-mode',show);
  const focus = $(show ? '#templateSelect' : '#stepTitle');
  focus.tabIndex = show ? 0 : -1;
  focus.focus();
  focus.scrollIntoView({block:'nearest'});
}

async function importResume(file) {
  const uid = owner;
  if (!uid || !file) return;
  try {
    if (file.size > 3500000) throw new Error('Size');
    const next = validateDraft(JSON.parse(await file.text()));
    if (next.photoData) next.photoData = await normalizePhoto(photoBytes(next.photoData));
    if (owner !== uid) return;
    if (!confirm(language('Replace the current draft with this JSON backup?','मौजूदा ड्राफ़्ट की जगह यह JSON बैकअप खोलें?'))) return;
    data = next;
    refreshForm();
    saveData();
    showToast(language('Resume imported.','रिज़्यूमे इम्पोर्ट किया गया।'));
  } catch {
    if (owner===uid) showToast(language('This JSON backup could not be read.','यह JSON बैकअप पढ़ा नहीं जा सका।'),true);
  }
}

function exportResume() {
  if (!owner) return;
  collectFormData();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  link.download = 'mentor-resume.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
}

function printResume() {
  if (!owner) return;
  renderResume();
  window.print();
}

function preparePrint() {
  const paper = $('#resumePaper');
  paper.classList.remove('print-flow');
  if (!owner || !['technical','twocolumn','sidebar'].includes(data.template)) return;
  const probe = paper.cloneNode(true);
  probe.removeAttribute('id');
  probe.classList.add('resume-print-measure');
  document.body.append(probe);
  const needsFlow = probe.getBoundingClientRect().height > 267 * 96 / 25.4;
  probe.remove();
  paper.classList.toggle('print-flow',needsFlow);
}

function bindEvents() {
  $('#themeToggle').addEventListener('click',toggleTheme);
  $('#printBtn').addEventListener('click',printResume);
  $('#mobilePrintBtn').addEventListener('click',printResume);
  $('#resumePreviewMode').addEventListener('click',()=>previewMode(true));
  $('#resumeEditMode').addEventListener('click',()=>previewMode(false));
  $('#prevBtn').addEventListener('click',()=>showStep(currentStep - 1));
  $('#nextBtn').addEventListener('click',()=>{
    if (currentStep < totalSteps) showStep(currentStep+1);
    else previewMode(true);
  });
  $('#resumePrefill').addEventListener('click',()=>{
    if (!owner || !profile || !confirm(language('Fill empty name and contact fields from your Mentor account?',
      'Mentor खाते से नाम और संपर्क के खाली फ़ील्ड भरें?'))) return;
    for (const field of ['fullName','email','phone']) {
      if (!$('#'+field).value && profile[field]) $('#'+field).value = profile[field].slice(0,lengths[field]);
    }
    saveData(); renderResume();
  });
  for (const field of Object.keys(lengths)) $('#'+field).addEventListener('input',()=>{
    if (field==='summary') updateSummaryCount();
    saveData(); renderResume();
  });
  $('#includePhoto').addEventListener('change',()=>{
    if (!$('#includePhoto').checked) { data.photoData=null; $('#photoInput').value=''; }
    collectFormData(); populateForm(); saveData(); renderResume();
  });
  $('#photoInput').addEventListener('change',async event=>{
    const file=event.target.files[0], uid=owner;
    if (!file || !uid) return;
    try {
      if (file.size>2*1024*1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Format');
      const image=await normalizePhoto(photoBytes(await readFile(file)));
      if (uid!==owner || !$('#includePhoto').checked) return;
      data.photoData=image; populateForm(); saveData(); renderResume();
    } catch {
      if (uid===owner) showToast(language('Choose a valid JPEG, PNG or WebP photo under 2 MB.',
        '2 MB से छोटी वैध JPEG, PNG या WebP फ़ोटो चुनें।'),true);
    } finally { if (uid===owner) event.target.value=''; }
  });
  $('#removePhoto').addEventListener('click',()=>{
    data.photoData=null; populateForm(); saveData(); renderResume();
  });
  $('#templateSelect').addEventListener('change',event=>{
    if (templates.has(event.target.value)) data.template=event.target.value;
    saveData(); renderResume();
  });
  $('#compactSpacing').addEventListener('change',()=>{ saveData(); renderResume(); });
  for (const [button,field,empty,render] of [
    ['addExperience','experiences',emptyExperience,renderExperienceList],
    ['addEducation','education',emptyEducation,renderEducationList],
    ['addCertification','certifications',()=>({name:'',issuer:''}),renderCertificationList],
    ['addProject','projects',emptyProject,renderProjectList]
  ]) $('#'+button).addEventListener('click',()=>{
    if (data[field].length>=40) return showToast(language('Up to 40 entries in this section.',
      'इस भाग में अधिकतम 40 एंट्री जोड़ सकते हैं।'),true);
    data[field].push(empty()); render(); saveData(); renderResume();
  });
  $('#exportJsonBtn').addEventListener('click',exportResume);
  $('#importJsonInput').addEventListener('change',event=>{
    void importResume(event.target.files[0]);
    event.target.value='';
  });
  $('#clearAllBtn').addEventListener('click',()=>{
    if (!owner || !confirm(language('Permanently clear this account’s local resume draft?',
      'इस खाते का स्थानीय रिज़्यूमे ड्राफ़्ट हमेशा के लिए मिटाएँ?'))) return;
    try { localStorage.removeItem(draftKey(owner)); }
    catch { return showToast(language('The browser could not clear the saved draft.','ब्राउज़र सहेजा गया ड्राफ़्ट मिटा नहीं सका।'),true); }
    data=structuredClone(defaultData);
    $('#photoInput').value='';
    refreshForm();
    showToast(language('Draft cleared.','ड्राफ़्ट मिटा दिया गया।'));
  });
  window.addEventListener('beforeprint',preparePrint);
  window.addEventListener('afterprint',()=>$('#resumePaper').classList.remove('print-flow'));
  document.addEventListener('keydown',event=>{
    if (!owner || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase()!=='s') return;
    event.preventDefault(); saveData();
  });
}

bindEvents();
try { applyTheme(localStorage.getItem(themeKey) || 'light'); } catch { applyTheme('light'); }
