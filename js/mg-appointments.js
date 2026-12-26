(function (MG) {
'use strict';
const zone = 'Asia/Kolkata';
const dayMs = 86400000;
const iso = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' });
const clock = new Intl.DateTimeFormat('en-IN', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const dateFormat = locale => new Intl.DateTimeFormat(locale, { timeZone:zone, weekday:'short', day:'numeric', month:'short' });
const weekdays = { en:dateFormat('en-IN'), hi:dateFormat('hi-IN') };
const local = label => MG.launchText?.(label) || label;
const weekdayOf = date => (weekdays[document.documentElement?.lang] || weekdays.en).format(date);
const monthName = new Intl.DateTimeFormat('en-IN', { timeZone: zone, month: 'long', year: 'numeric' });
const dateOf = time => iso.format(time);
const midnight = date => Date.parse(date + 'T00:00:00+05:30');
const shift = (date, days) => dateOf(midnight(date) + days * dayMs);
const timeOf = timestamp => clock.format(timestamp);
const range = (start, end) => timeOf(start) + '–' + timeOf(end) + ' IST';
const stamp = (start, end) => weekdayOf(start) + ' · ' + range(start, end);
MG.formatAppointment = stamp;

const putLabel = (node, label) => {
  if (window.MentorLocale) node.replaceChildren(window.MentorLocale.label(label));
  else node.textContent = label;
};
const element = (tag, label, classes) => {
  const node = document.createElement(tag);
  if (label != null) putLabel(node, label);
  if (classes) node.className = classes;
  return node;
};
const button = (label, action, classes = 'av-control') => {
  const node = element('button', label, classes);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
};
const live = () => {
  const node = element('p', '', 'av-live');
  node.setAttribute('role', 'status');
  return node;
};
const field = (host, label, type) => {
  const wrapper = element('label', label, 'av-field');
  const input = element('input', null, 'av-input');
  input.type = type;
  wrapper.appendChild(input);
  host.appendChild(wrapper);
  return input;
};
const api = (name, data) => window.MentorFB.callSecure(name, data);
const errorText = (error, fallback) => error?.code?.startsWith('functions/') && error.message ? error.message : fallback;

MG.createAppointmentPicker = function(host, getHours, options = {}) {
  if (!host) return null;
  if (host.appointmentPicker) return host.appointmentPicker;
  host.classList.add('av-picker');
  const dates = element('div', null, 'av-dates');
  const times = element('div', null, 'av-groups');
  const controls = element('div', null, 'av-controls');
  const today = () => dateOf(Date.now());
  const date = field(controls, 'Select Session Date', 'date');
  date.value = today();
  date.min = date.value;
  const previous = button('‹ Week', () => navigate(-7));
  const next = button('Week ›', () => navigate(7));
  controls.append(previous, next);
  const status = live();
  const selection = element('p', 'Choose an available time.', 'av-selection');
  selection.setAttribute('aria-live', 'polite');
  const allTimes=options.compact ? element('details',null,'av-more-times') : null;
  const recommended=options.compact ? element('div',null,'av-recommended') : null;
  if (allTimes) {
    allTimes.append(element('summary','Full calendar and more times','av-group-title'),controls,dates,times);
    host.append(recommended,allTimes,selection,status);
  } else host.append(controls, dates, element('h4', 'Select Available Time Slot', 'av-subtitle'), times, selection, status);
  let chosen, hold, timer, countdown, serial = 0, busy = false, pending;

  function renderSelection() {
    host.querySelectorAll('[data-slot]').forEach(item => item.setAttribute('aria-pressed', String(Number(item.dataset.slot) === chosen?.startsAt)));
    if (chosen) {
      putLabel(selection,'Selected');
      selection.append(' · ' + stamp(chosen.startsAt,chosen.endsAt));
    }
    else putLabel(selection, 'Choose an available time.');
    options.onSelection?.(chosen?.startsAt || null);
  }

  function setHold(appointment) {
    clearTimeout(timer);
    clearInterval(countdown);
    hold = appointment;
    if (hold?.status === 'held' && hold.expiresAt > Date.now()) {
      const tick = () => {
        const seconds = Math.max(0, Math.ceil((hold.expiresAt - Date.now()) / 1000));
        status.textContent = local('Slot held for') + ' ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') +
          ' · ' + local('Expires at') + ' ' + timeOf(hold.expiresAt) + ' IST.';
      };
      tick();
      countdown = setInterval(tick, 1000);
      timer = setTimeout(() => {
        clearInterval(countdown);
        hold = null;
        chosen = null;
        refresh('Your slot hold expired. Choose an available time.');
      }, hold.expiresAt - Date.now() + 20);
    } else if (hold?.status === 'payment_pending') {
      putLabel(status, 'This slot is reserved while payment is resolved.');
    }
  }

  function navigate(days) {
    const target = shift(date.value || today(), days);
    date.value = target < today() ? today() : target;
    refresh();
  }

  async function refresh(message = '') {
    const request = ++serial;
    date.min = today();
    if (!date.value || date.value < date.min) date.value = date.min;
    const selectedDate = date.value;
    const hours = getHours();
    previous.disabled = busy || selectedDate <= today();
    putLabel(status, 'Checking availability…');
    times.setAttribute('aria-busy', 'true');
    try {
      const key=selectedDate+':'+hours;
      if (!pending || pending.key!==key) {
        const entry={key};
        entry.result=api('getAppointmentAvailability', {date:selectedDate,hours,
          ...(options.bookingId ? {asAdmin:true,bookingId:options.bookingId} : {})})
          .finally(()=>{ if (pending===entry) pending=null; });
        pending=entry;
      }
      const model=await pending.result;
      if (request !== serial) return;
      const old = chosen;
      const isOwn = slot => hold?.startsAt === slot.startsAt && (hold.status === 'payment_pending' || hold.expiresAt > Date.now());
      const allowed = slot => slot.available || isOwn(slot);
      const slots = model.groups.flatMap(group => group.slots);
      chosen = chosen && slots.find(slot => slot.startsAt === chosen.startsAt && allowed(slot));
      if (!chosen && old) setHold(null);
      dates.replaceChildren(...model.days.map(day => {
        const item = button(weekdayOf(midnight(day.date)), () => { date.value = day.date; refresh(); });
        item.disabled = busy || (!day.available && day.date !== selectedDate);
        item.setAttribute('aria-pressed', String(day.date === selectedDate));
        item.setAttribute('aria-label', item.textContent + ', ' + local(day.available ? 'Available' : 'No available slots'));
        return item;
      }));
      function slotButton(slot) {
        const control=button(range(slot.startsAt,slot.endsAt),()=>{
          if (chosen?.startsAt!==slot.startsAt) setHold(null);
          chosen=slot;
          renderSelection();
          if (!hold) status.textContent='';
        });
        control.dataset.slot=slot.startsAt;
        control.disabled=busy || !allowed(slot);
        return control;
      }
      if (recommended) {
        const short=slots.filter(allowed).slice(0,3);
        const row=element('div',null,'av-time-grid');
        row.append(...short.map(slotButton));
        recommended.replaceChildren(element('h4','Recommended times','av-subtitle'),row);
        if (!short.length) {
          recommended.append(element('p','Choose another date to see more times.','av-muted'));
          allTimes.open=true;
        }
      }
      const selectedGroup = model.groups.find(group=>group.slots.some(slot=>slot.startsAt===chosen?.startsAt)) ||
        model.groups.find(group=>group.slots.some(allowed)) || model.groups[0];
      times.replaceChildren(...model.groups.map(group => {
        const section = element('details', null, 'av-group');
        section.open = group === selectedGroup;
        const grid = element('div', null, 'av-time-grid');
        section.append(element('summary', group.label + ' Sessions', 'av-group-title'), grid);
        grid.append(...group.slots.map(slotButton));
        if (!group.slots.length) grid.appendChild(element('p', 'No times for this duration.', 'av-muted'));
        return section;
      }));
      renderSelection();
      putLabel(status, message || (old && !chosen ? 'That time is no longer available. Choose another slot.'
        : !slots.some(allowed) ? 'No slots available on this date.' : ''));
      if (hold && chosen && !message) setHold(hold);
    } catch (error) {
      if (request !== serial) return;
      dates.replaceChildren();
      recommended?.replaceChildren();
      if (allTimes) allTimes.open=true;
      times.replaceChildren(button('Retry availability', () => refresh()));
      putLabel(status,errorText(error,'Availability could not load. Try again.'));
    } finally {
      if (request === serial) times.removeAttribute('aria-busy');
    }
  }

  date.addEventListener('change', () => refresh());
  host.appointmentPicker = {
    refresh,
    restore(timestamp) {
      if (Number.isSafeInteger(timestamp) && timestamp > Date.now()) {
        date.value = dateOf(timestamp);
        chosen = { startsAt:timestamp };
      }
      return refresh();
    },
    getSelection: () => chosen?.startsAt > Date.now() ? chosen.startsAt : null,
    busy(value) {
      busy = value;
      date.disabled = next.disabled = value;
      previous.disabled = value || date.value <= today();
      [dates,times,recommended].filter(Boolean).forEach(node => { node.inert=value; });
      if (!value) refresh();
    },
    setHold,
    clear() { chosen = null; setHold(null); renderSelection(); }
  };
  return host.appointmentPicker;
};

const states = {
  available: 'Available', partially_booked: 'Partially booked', fully_booked: 'Fully booked',
  full_off: 'Full day off', partial_off: 'Partial time off', past: 'Past date'
};
const toMinutes = text => {
  if (!text) return NaN;
  const [hours, minutes] = text.split(':').map(Number);
  return hours * 60 + minutes;
};
const toClock = minutes => String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
const offLabel = item => item.startMinute === 0 && item.endMinute === 1440
  ? (item.from === item.to ? item.from + ' · Full day' : item.from + ' to ' + item.to + ' · Inclusive')
  : item.from + ' · ' + toClock(item.startMinute) + '–' + toClock(item.endMinute) + ' IST';


function scheduleEditor(reload, openBooking) {
  const host = element('details',null,'av-admin-list');
  const form = element('form',null,'av-form');
  const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const weekly=[];
  const dates=element('div',null,'av-admin-list');
  const result=live();
  const preview=element('div',null,'av-conflicts');
  const duration=element('select');
  const length=element('label','Preview session duration','av-field');
  for (const hours of [.25,.5,1,2,3,5]) {
    const option=element('option',MG.formatBookingDuration(hours)); option.value=hours; duration.append(option);
  }
  length.append(duration);
  const previewDate=field(form,'Preview date','date'); previewDate.required=true;
  const parse = value => value.trim() ? value.trim().split(/\s*,\s*/).map(pair => {
    const time=/^(\d{2}:\d{2})\s*[-–]\s*(\d{2}:\d{2})$/.exec(pair);
    if (!time || time.slice(1).some(t=>Number(t.slice(3))>59)) throw new Error(local('Use HH:MM–HH:MM for each working window.'));
    return {start:toMinutes(time[1]),end:toMinutes(time[2])};
  }) : [];
  const format = rows => (rows || []).map(row=>toClock(row.start)+'–'+toClock(row.end)).join(', ');
  for (const day of days) {
    const row=element('div',null,'av-form-fields');
    const open=field(row,day,'checkbox'), hours=field(row,'Working windows (IST)','text');
    hours.placeholder='07:00–12:00, 14:00–19:00';
    open.addEventListener('change',()=>{hours.disabled=!open.checked;});
    weekly.push({open,hours});
    form.append(row);
  }
  function add(item={}) {
    const row=element('div',null,'av-form-fields');
    const date=field(row,'Override date','date'), hours=field(row,'Working windows (IST)','text');
    date.required=true;
    date.min=dateOf(Date.now());
    date.value=item.date || '';
    hours.value=format(item.windows);
    hours.placeholder=local('Leave blank for a holiday');
    row.append(button('Remove',()=>row.remove()));
    row.values=()=>({date:date.value,windows:parse(hours.value)});
    dates.append(row);
  }
  form.append(dates,button('Add date override',()=>add()),length);
  const show=element('button','Preview schedule changes','av-primary');
  show.type='submit';
  const reset=button('Preview default schedule',()=>change({action:'reset_schedule',preview:true,date:previewDate.value,hours:Number(duration.value)}));
  form.append(show,reset,preview,result);
  let revision;
  host.setSchedule = (model,today) => {
    previewDate.min=today;
    if (!previewDate.value) previewDate.value=today;
    if (!model || model.revision===revision) return;
    revision=model.revision;
    model.weekly.forEach((rows,i)=>{
      weekly[i].open.checked=Boolean(rows.length);
      weekly[i].hours.disabled=!rows.length;
      weekly[i].hours.value=format(rows);
    });
    dates.replaceChildren();
    model.overrides.forEach(add);
  };
  host.hidden=true;
  host.append(element('summary','Edit weekly working hours'),form);
  form.addEventListener('input',()=>preview.replaceChildren());
  form.addEventListener('submit',event=>{
    event.preventDefault();
    try {
      const rows=weekly.map(row=>row.open.checked ? parse(row.hours.value) : []);
      if (rows.some((row,i)=>weekly[i].open.checked && !row.length)) throw new Error(local('Enter working hours for every selected day.'));
      change({action:'schedule',preview:true,date:previewDate.value,hours:Number(duration.value),
        weekly:rows,overrides:Array.from(dates.children,row=>row.values())});
    } catch (error) { result.textContent=error.message; }
  });
  async function change(data) {
    show.disabled=reset.disabled=true;
    Array.from(form.elements).forEach(control=>{if (control.type==='submit') control.disabled=true;});
    preview.replaceChildren();
    try {
      const answer=await api('updateMentorAvailability',data);
      if (answer.ok) {
        putLabel(result,'Working schedule saved.');
        await reload();
        return;
      }
      preview.append(element('strong',answer.canConfirm ? 'Affected bookings stay in place.' : 'Active holds or proposed appointments block this change.'));
      if (!answer.conflicts.length) preview.append(element('p','No current bookings are affected.'));
      answer.conflicts.forEach(row=>preview.append(button(stamp(row.startsAt,row.endsAt)+' · '+row.id,()=>openBooking(row.id))));
      if (answer.availableSlots) {
        const ranges=answer.availableSlots.map(slot=>range(slot.startsAt,slot.endsAt)).join(', ');
        preview.append(element('h4','Preview available appointments'),element('p',ranges || local('No slots available on this date.')));
      }
      if (answer.canConfirm) preview.append(button('Save working schedule',()=>change({...data,preview:false,confirmation:answer.confirmation}),'av-primary'));
    } catch (error) { result.textContent=local(errorText(error,'The calendar change could not be saved.')); }
    finally { show.disabled=reset.disabled=false; }
  }
  return host;
}

MG.openMentorAvailability = function(section = 'availability') {
  const host = document.getElementById('mentorAvailability');
  if (!host) return;
  if (host.loadCalendar) {
    host.showAvailabilitySection?.(section);
    return host.loadCalendar();
  }
  const controls = element('div', null, 'av-calendar-nav');
  const heading = element('h4');
  const grid = element('div', null, 'av-calendar-grid');
  const legend = element('div', null, 'av-legend');
  Object.entries(states).forEach(([state, title]) => legend.appendChild(element('span', title, 'av-state av-' + state)));
  legend.appendChild(element('span', 'Today', 'av-today'));
  const appointments = element('section', null, 'av-admin-list');
  const dayCapacity = element('section', null, 'av-admin-list');
  const upcoming = element('section', null, 'av-admin-list');
  const timeOff = element('section', null, 'av-admin-list');
  const status = live();
  const conflicts = element('div', null, 'av-conflicts');
  const form = element('form', null, 'av-form');
  const formTitle = element('h4', 'Add time off');
  const fields = element('div', null, 'av-form-fields');
  const from = field(fields, 'From date', 'date');
  const to = field(fields, 'Through date', 'date');
  const full = field(fields, 'Full day', 'checkbox');
  const start = field(fields, 'Start time (IST)', 'time');
  const end = field(fields, 'End time (IST)', 'time');
  const reason = field(fields, 'Private reason (optional)', 'text');
  reason.maxLength = 300;
  from.required = to.required = true;
  const save = element('button', 'Save time off', 'av-primary');
  save.type = 'submit';
  const reset = button('Clear form', () => edit());
  form.append(formTitle, fields, save, reset);
  const settings = element('form', null, 'av-controls');
  const hold = field(settings, 'Checkout hold (minutes)', 'number');
  hold.min = 1;
  hold.max = 120;
  hold.required = true;
  const saveHold = element('button', 'Save hold duration', 'av-control');
  saveHold.type = 'submit';
  settings.appendChild(saveHold);
  let current = dateOf(Date.now()), editing, sequence = 0;
  controls.append(button('‹', () => month(-1)), heading, button('›', () => month(1)), button('Today', () => {
    current = dateOf(Date.now());
    load();
  }));
  controls.firstChild.setAttribute('aria-label', local('Previous month'));
  window.MentorLocale?.attribute(controls.firstChild, 'aria-label', 'Previous month');
  controls.children[2].setAttribute('aria-label', local('Next month'));
  window.MentorLocale?.attribute(controls.children[2], 'aria-label', 'Next month');
  const title = element('h3', 'Availability & Time Off', 'av-admin-title');
  const schedule = scheduleEditor(load,openBooking);
  const calendarSection=element('section',null,'av-admin-list');
  const week=element('div',null,'ma-week');
  const monthView=element('details',null,'ma-tools');
  monthView.append(element('summary','Calendar'),controls,grid,legend);
  const links=element('div',null,'ma-calendar-links');
  for (const [tab,caption,glyph] of [['working-hours','Weekly hours','clock'],['time-off','Time off','plane']]) {
    const link=button(caption,()=>MG.openPricingAdmin(tab),'ma-shortcut');
    link.prepend(MG.workspaceUi.icon(glyph));
    link.append(MG.workspaceUi.icon('next'));
    links.append(link);
  }
  calendarSection.append(week,monthView,dayCapacity,links,appointments,upcoming);
  const timeOffSection=element('details',null,'av-admin-list');
  timeOffSection.append(element('summary','Time off','av-group-title'),form,conflicts,timeOff);
  const holdSection=element('details',null,'av-admin-list');
  holdSection.append(element('summary','Checkout reservation settings','av-group-title'),settings);
  host.append(title,element('p','All times are IST. Sessions have a 15-minute gap.','av-muted'),
    status,calendarSection,schedule,timeOffSection,holdSection);
  host.showAvailabilitySection = tab => {
    calendarSection.hidden = tab !== 'availability';
    schedule.hidden = tab !== 'working-hours';
    schedule.open = tab === 'working-hours';
    timeOffSection.hidden = tab !== 'time-off';
    timeOffSection.open = tab === 'time-off';
    holdSection.hidden = tab !== 'availability';
    const heading=document.getElementById('pricingAdminTitle');
    const caption={ 'working-hours':'Weekly working hours', 'time-off':'Time off' }[tab];
    putLabel(title,caption || 'Availability calendar');
    if (heading) putLabel(heading,caption || 'Availability');
  };
  host.showAvailabilitySection(section);
  function month(offset) {
    const [year, period] = current.slice(0, 7).split('-').map(Number);
    current = dateOf(Date.UTC(year, period - 1 + offset, 1, 12));
    load();
  }
  function timeFields() {
    start.parentElement.hidden = end.parentElement.hidden = full.checked;
    start.required = end.required = !full.checked;
    to.readOnly = !full.checked;
    if (!full.checked || to.value < from.value) to.value = from.value;
    to.min = from.value;
  }
  full.addEventListener('change', timeFields);
  from.addEventListener('change', timeFields);
  form.addEventListener('input', () => conflicts.replaceChildren());
  function edit(item) {
    editing = item?.id;
    putLabel(formTitle, item ? 'Edit time off' : 'Add time off');
    from.min = item?.from < dateOf(Date.now()) ? item.from : dateOf(Date.now());
    from.value = item?.from || (current < from.min ? from.min : current);
    to.value = item?.to || from.value;
    full.checked = !item || (item.startMinute === 0 && item.endMinute === 1440);
    start.value = !full.checked ? toClock(item.startMinute) : '';
    end.value = !full.checked ? toClock(item.endMinute) : '';
    reason.value = item?.reason || '';
    conflicts.replaceChildren();
    timeFields();
  }
  function openBooking(id) {
    document.getElementById('closePricingAdmin')?.click();
    return MG.openSessionBooking?.(id);
  }
  function list(section, title, items, render, empty) {
    section.replaceChildren(element('h4', title));
    if (!items.length) section.appendChild(element('p', empty, 'av-muted'));
    items.forEach(item => section.appendChild(render(item)));
  }
  async function load(message = '') {
    const request = ++sequence;
    putLabel(status, 'Loading availability…');
    try {
      const model = await api('getMentorAvailability', { date: current });
      if (request !== sequence) return;
      const month=midnight(current);
      heading.textContent = monthName.format(month);
      window.MentorLocale?.bindPair(heading.firstChild,heading.textContent,
        new Intl.DateTimeFormat('hi-IN',{timeZone:zone,month:'long',year:'numeric'}).format(month));
      const firstDay=shift(current,-((new Date(current+'T12:00:00Z').getUTCDay()+6)%7));
      week.replaceChildren(...['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((label,i)=>{
        const date=shift(firstDay,i);
        const pick=button(null,()=>{
          if (date===current) return;
          current=date;
          if (!editing) edit();
          load();
        },'ma-week-day');
        pick.append(element('span',label),element('strong',Number(date.slice(-2))));
        pick.setAttribute('aria-label',weekdayOf(midnight(date)));
        pick.setAttribute('aria-pressed',String(date===current));
        if(date===model.today) pick.setAttribute('aria-current','date');
        return pick;
      }));
      hold.value = model.holdMinutes;
      schedule.setSchedule(model.schedule,model.today);
      grid.replaceChildren(...['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => element('span', day, 'av-day-head')));
      const first = new Date(model.days[0].date + 'T12:00:00Z').getUTCDay();
      for (let blank = 0; blank < (first + 6) % 7; blank++) grid.appendChild(element('span'));
      model.days.forEach(day => {
        const node = button(Number(day.date.slice(-2)), () => {
          current = day.date;
          if (!editing) edit();
          load();
        }, 'av-day av-state av-' + day.state);
        node.setAttribute('aria-label', day.date + ', ' + local(states[day.state]));
        node.setAttribute('aria-pressed', String(day.date === current));
        if (day.date === model.today) node.setAttribute('aria-current', 'date');
        grid.appendChild(node);
      });
      list(appointments, 'Appointments', model.appointments, item => {
        const box = element('article', null, 'av-record');
        const track = MG.TRACKS?.[item.track]?.name || item.track;
        box.append(element('strong', range(item.startsAt, item.endsAt) + ' · ' + item.studentName),
          element('p', [track, item.topic, MG.formatBookingDuration(item.hours)].filter(Boolean).join(' · ')),
          element('p', [item.paymentStatus, item.bookingStatus, item.proposed ? 'Replacement proposed' : item.sessionStatus].join(' · ')),
          button('Open booking', () => openBooking(item.id)));
        const reference = element('details', null, 'av-muted');
        reference.append(element('summary', 'Booking reference'), element('p', item.id));
        box.append(reference);
        if (item.meetingLink && /^https:\/\//i.test(item.meetingLink)) {
          const link = element('a', 'Open meeting link', 'av-control');
          link.href = item.meetingLink;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          box.appendChild(link);
        }
        return box;
      }, 'No appointments for this date.');
      const selectedDate=midnight(current);
      const dateText=document.createTextNode(' · '+weekdayOf(selectedDate));
      window.MentorLocale?.bindPair(dateText,' · '+weekdays.en.format(selectedDate),' · '+weekdays.hi.format(selectedDate));
      appointments.firstElementChild.append(dateText);
      list(dayCapacity, 'Available working windows', model.workingWindows, item => {
        const entry=element('article',null,'ma-window');
        const slots=element('div');
        slots.append(element('strong',item.label));
        if (!item.open.length) slots.append(element('p','Unavailable'));
        for (const slot of item.open) slots.append(element('p',range(slot.startsAt,slot.endsAt)));
        entry.append(MG.workspaceUi.icon('calendar'),slots);
        return entry;
      },'No working windows for this date.');
      if (model.selectedDayTimeOff.length) {
        dayCapacity.appendChild(element('h4', 'Blocked time'));
        model.selectedDayTimeOff.forEach(item => dayCapacity.appendChild(element('p', offLabel(item) + (item.reason ? ' · ' + item.reason : ''))));
      }
      list(upcoming, 'Upcoming appointments', model.upcoming, item => button(stamp(item.startsAt, item.endsAt) +
        ' · ' + item.status.replaceAll('_', ' '), () => openBooking(item.id), 'av-record av-clickable'), 'No upcoming appointments.');
      list(timeOff, 'Upcoming time off', model.timeOff, item => {
        const box = element('article', null, 'av-record');
        box.append(element('strong', offLabel(item)));
        if (item.reason) box.appendChild(element('p', item.reason, 'av-muted'));
        box.append(button('Edit', () => { timeOffSection.open=true; edit(item); from.focus(); }),
          button('Remove', () => change({ action: 'remove', id: item.id })));
        return box;
      }, 'No upcoming time off.');
      status.textContent = message;
    } catch (error) {
      if (request === sequence) putLabel(status,errorText(error,'The Mentor calendar could not load.'));
    }
  }
  async function change(data) {
    save.disabled = saveHold.disabled = true;
    conflicts.replaceChildren();
    try {
      const result = await api('updateMentorAvailability', data);
      if (!result.ok) {
        conflicts.appendChild(element('strong', result.canConfirm
          ? 'These appointments overlap. They will remain booked.'
          : 'An active reservation or rescheduling proposal overlaps this time off.'));
        result.conflicts.forEach(item => conflicts.appendChild(button(stamp(item.startsAt, item.endsAt) + ' · ' + item.id,
          () => openBooking(item.id), 'av-record av-clickable')));
        if (result.canConfirm) conflicts.appendChild(button('Save time off and keep bookings',
          () => change({ ...data, confirmation: result.confirmation }), 'av-primary'));
        return;
      }
      if (data.action !== 'hold') edit();
      await load(data.action === 'remove' ? 'Time off removed.' : data.action === 'hold' ? 'Hold duration saved.' : 'Time off saved.');
    } catch (error) {
      conflicts.appendChild(element('p', errorText(error, 'The calendar change could not be saved.')));
    } finally {
      save.disabled = saveHold.disabled = false;
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    change({ action: 'save', ...(editing ? { id: editing } : {}), from: from.value, to: to.value, fullDay: full.checked,
      ...(full.checked ? {} : { startMinute: toMinutes(start.value), endMinute: toMinutes(end.value) }), reason: reason.value });
  });
  settings.addEventListener('submit', event => {
    event.preventDefault();
    change({ action: 'hold', holdMinutes: Number(hold.value) });
  });
  edit();
  host.loadCalendar = load;
  return load();
};
})(window.MG = window.MG || {});
