export const VENUES = {
  'DB/sigmod': ['SIGMOD', 'data'], 'DB/vldb': ['VLDB', 'data'],
  'DB/icde': ['ICDE', 'data'], 'DB/dasfaa': ['DASFAA', 'data'], 'DB/pods': ['PODS', 'data'],
  'DB/sigkdd': ['KDD', 'data'], 'DB/icdm': ['ICDM', 'data'],
  'DB/sigir': ['SIGIR', 'search'], 'DB/recsys': ['ACM RecSys', 'search'],
  'MX/www': ['WWW', 'search'], 'DB/wsdm': ['WSDM', 'search'],
  'DB/cikm': ['CIKM', 'search'], 'AI/aaai': ['AAAI', 'ai'],
  'AI/ijcai': ['IJCAI', 'ai'], 'AI/icml': ['ICML', 'ai'],
  'AI/iclr': ['ICLR', 'ai'], 'AI/nips': ['NeurIPS', 'ai'],
  'CG/mm': ['ACM Multimedia', 'ai']
};

// PT is a daylight-saving zone; fixed UTC-8 would shift summer deadlines by an hour.
export function parseDeadline(value, zone) {
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value || '');
  if (!match) return null;
  const parts = match.slice(1).map(part => Number(part || 0));
  const wall = Date.UTC(parts[0], parts[1] - 1, ...parts.slice(2));
  const date = new Date(wall);
  if (date.getUTCFullYear() !== parts[0] || date.getUTCMonth() + 1 !== parts[1] ||
      date.getUTCDate() !== parts[2] || parts[3] > 23 || parts[4] > 59 || parts[5] > 59) return null;
  if (zone === 'PT' || zone === 'America/Los_Angeles') {
    const format = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
    let instant = wall;
    for (let i = 0; i < 3; i++) {
      const local = Object.fromEntries(format.formatToParts(instant).map(part => [part.type, part.value]));
      const correction = wall - Date.UTC(+local.year, +local.month - 1, +local.day, +local.hour, +local.minute, +local.second);
      if (!correction) return instant;
      instant += correction;
    }
    return null;
  }
  const offsets = { AoE: -12, UTC: 0, GMT: 0, PST: -8, PDT: -7 };
  const offset = /^UTC([+-])(\d{1,2})(?::(\d{2}))?$/.exec(zone || '');
  const hours = offsets[zone] ?? (offset && +offset[2] <= 14 && +(offset[3] || 0) < 60
    ? (offset[1] === '-' ? -1 : 1) * (+offset[2] + +(offset[3] || 0) / 60) : null);
  return Number.isFinite(hours) && Math.abs(hours) <= 14 ? wall - hours * 3600000 : null;
}

export function nextSubmission(timeline, zone, now) {
  return (timeline || []).flatMap((round, index) => {
    const paper = parseDeadline(round.deadline, zone);
    const abstract = parseDeadline(round.abstract_deadline, zone);
    if (paper !== null && paper <= now) return [];
    const abstractNext = abstract !== null && abstract > now && (paper === null || abstract <= paper);
    const time = abstractNext ? abstract : paper;
    return time !== null && time > now ? [{ round, index, time, paper, abstract, abstractNext }] : [];
  }).sort((a, b) => a.time - b.time)[0] || null;
}

// Official CFPs can precede the live feed; use sourced local rounds only while absent upstream.
export function supplementRounds(conferences, fallback) {
  return conferences.map(conference => {
    const saved = fallback.find(row => row.conference_key === conference.conference_key);
    if (!saved || !Array.isArray(conference.confs)) return conference;
    return { ...conference, confs: conference.confs.map(edition => {
      const timeline = [...(edition.timeline || [])];
      const savedEdition = saved.confs.find(row => +row.year === +edition.year);
      (savedEdition?.timeline || []).forEach((round, index) => {
        const published = timeline.some(current => current.deadline === round.deadline ||
          (round.abstract_deadline && current.abstract_deadline === round.abstract_deadline));
        if (round.source && !timeline[index] && !published) timeline[index] = round;
      });
      return { ...edition, timeline };
    }) };
  });
}

export function collectEditions(conferences, now = Date.now()) {
  const today = new Date(now).toISOString().slice(0, 10);
  return conferences.flatMap(conference => {
    const venue = VENUES[conference.conference_key];
    if (!venue || !Array.isArray(conference.confs)) return [];
    const editions = conference.confs.map(edition => ({
      ...edition, name: venue[0], topic: venue[1], rank: conference.rank || {},
      description: conference.description, key: conference.conference_key,
      next: nextSubmission(edition.timeline, edition.timezone, now)
    }));
    const future = editions.filter(edition => edition.next ||
      (edition.opening ? edition.opening.slice(0, 10) >= today : +edition.year >= new Date(now).getUTCFullYear()));
    return future.length ? future : editions.sort((a, b) => +b.year - +a.year).slice(0, 1);
  }).sort((a, b) => ((a.next?.time ?? Infinity) - (b.next?.time ?? Infinity)) || a.name.localeCompare(b.name) || +a.year - +b.year);
}

export function remaining(time, now = Date.now()) {
  if (time <= now) return 'Deadline passed';
  const minutes = Math.ceil((time - now) / 60000);
  const days = Math.floor(minutes / 1440);
  return days ? `${days}d ${Math.floor(minutes % 1440 / 60)}h left` :
    minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m left` : `${minutes}m left`;
}

export function safeUrl(value) {
  try { const url = new URL(value); return /^(https?:)$/.test(url.protocol) ? url.href : null; }
  catch { return null; }
}

const hongKongDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Hong_Kong', day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function timeElement(raw, zone) {
  const instant = parseDeadline(raw, zone);
  const node = element(instant === null ? 'span' : 'time', '', instant === null
    ? (raw && raw !== 'TBD' ? `${raw} (${zone || 'zone unconfirmed'})` : 'To be announced')
    : hongKongDate.format(instant));
  node.title = raw && raw !== 'TBD' ? `Original: ${raw} (${zone || 'zone unconfirmed'})` : 'Not yet published in the data source';
  if (instant !== null) node.dateTime = new Date(instant).toISOString();
  return node;
}

function link(text, href, className) {
  const url = safeUrl(href);
  const node = element(url ? 'a' : 'span', className, text);
  if (url) node.href = url;
  return node;
}

function conferenceCard(edition) {
  const card = element('article', `ddl-card${edition.next ? ' has-deadline' : ''}`);
  const header = element('div', 'ddl-card-heading');
  const title = element('h3', '', `${edition.name} `);
  title.append(element('span', 'ddl-year', edition.year));
  const ranks = element('div', 'ddl-ranks');
  ranks.append(link(`CCF ${edition.rank.ccf === 'N' ? '—' : edition.rank.ccf || '—'}`, 'https://www.ccf.org.cn/Academic_Evaluation/By_category/'),
    link(`CORE ${edition.rank.core === 'N' ? '—' : edition.rank.core || '—'}`, 'https://portal.core.edu.au/conf-ranks/?source=ICORE2026'));
  header.append(title, ranks);
  card.append(header, element('p', 'ddl-description', edition.description));
  for (const [icon, label, value] of [['calendar', 'Conference dates', edition.date], ['map-marker', 'Location', edition.place]]) {
    const row = element('p', 'ddl-meeting');
    const symbol = element('i', `fa fa-${icon}`); symbol.setAttribute('aria-hidden', 'true');
    row.append(symbol, element('span', 'sr-only', `${label}: `), element('span', '', value || 'To be announced'));
    card.append(row);
  }
  const deadline = element('div', 'ddl-deadline');
  if (edition.next) {
    const next = edition.next;
    const heading = element('div', 'ddl-event-heading');
    const counter = element('span', 'ddl-countdown', remaining(next.time));
    counter.dataset.deadline = next.time;
    heading.append(element('span', '', next.abstractNext ? 'Abstract registration' : /short paper/i.test(next.round.comment || '') ? 'Short-paper submission' : 'Paper submission'), counter);
    const date = timeElement(next.abstractNext ? next.round.abstract_deadline : next.round.deadline, edition.timezone);
    date.className = 'ddl-main-date';
    deadline.append(heading, date);
    if (next.abstractNext && next.round.deadline) {
      const paper = element('p', 'ddl-secondary-date', 'Paper: ');
      paper.append(timeElement(next.round.deadline, edition.timezone)); deadline.append(paper);
    } else if (next.abstract !== null && next.abstract <= Date.now()) {
      deadline.append(element('p', 'ddl-registration-note', 'Abstract deadline passed — check registration eligibility.'));
    }
    if (next.round.comment) deadline.append(element('p', 'ddl-round-note', next.round.comment));
  } else {
    const hasUnpublished = !(edition.timeline || []).length || edition.timeline.some(round => !round.deadline || round.deadline === 'TBD');
    const unconfirmed = (edition.timeline || []).some(round => round.deadline && round.deadline !== 'TBD' && parseDeadline(round.deadline, edition.timezone) === null);
    deadline.append(element('span', 'ddl-inactive-label', unconfirmed ? 'Submission time needs confirmation' : hasUnpublished ? 'Submission dates to be announced' : 'No upcoming published deadline'));
    const latest = (edition.timeline || []).filter(round => parseDeadline(round.deadline, edition.timezone) !== null)
      .sort((a, b) => parseDeadline(b.deadline, edition.timezone) - parseDeadline(a.deadline, edition.timezone))[0];
    if (latest) {
      const last = element('p', 'ddl-secondary-date', 'Last published: ');
      last.append(timeElement(latest.deadline, edition.timezone)); deadline.append(last);
    }
  }
  card.append(deadline);
  if ((edition.timeline || []).length) {
    const details = element('details', 'ddl-rounds');
    details.append(element('summary', '', `Published rounds (${edition.timeline.length})`));
    const list = element('ul');
    edition.timeline.forEach((round, index) => {
      const row = element('li');
      row.append(element('strong', '', `Round ${index + 1}`));
      for (const [field, label] of [['abstract_deadline', 'Abstract'], ['deadline', 'Paper']]) {
        if (!round[field]) continue;
        const date = element('p', '', `${label}: `);
        date.append(timeElement(round[field], edition.timezone)); row.append(date);
      }
      if (round.comment) row.append(element('p', 'ddl-round-note', round.comment));
      const due = parseDeadline(round.deadline, edition.timezone);
      if (due !== null && due <= Date.now()) row.className = 'is-past';
      list.append(row);
    });
    details.append(list); card.append(details);
  }
  const links = element('div', 'ddl-card-links');
  const roundSource = edition.next?.round.source || (edition.timeline || []).find(round => round.source)?.source;
  links.append(link('Conference website ↗', edition.link), link('Data source ↗',
    roundSource || `https://github.com/ccfddl/ccf-deadlines/blob/main/conference/${edition.key.split('/').map(encodeURIComponent).join('/')}.yml`));
  card.append(links);
  return card;
}

export async function fetchConferences(url) {
  const response = await fetch(url, { credentials: 'omit', cache: 'no-cache', signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Conference source returned ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.conferences) || !collectEditions(data.conferences).length) throw new Error('Conference data is unavailable');
  return data.conferences;
}

function startDashboard(root) {
  const snapshot = JSON.parse(document.getElementById('conference-snapshot').textContent);
  let conferences = snapshot.conferences;
  let lastUpdated = snapshot.snapshot_date;
  let topic = 'all';
  const grid = root.querySelector('#ddl-cards');
  const view = root.querySelector('#ddl-view');
  const status = root.querySelector('#ddl-data-status');
  function render() {
    const all = collectEditions(conferences);
    const shown = all.filter(edition => (topic === 'all' || topic === edition.topic) && (view.value === 'all' || edition.next));
    const fragment = document.createDocumentFragment();
    shown.forEach(edition => fragment.append(conferenceCard(edition)));
    if (!shown.length) fragment.append(element('p', 'ddl-empty', 'No upcoming published deadlines in this view. Select “All tracked conferences” for pending dates and upcoming meetings.'));
    grid.replaceChildren(fragment);
    const noun = view.value === 'all' ? `conference edition${shown.length === 1 ? '' : 's'}` : `upcoming deadline${shown.length === 1 ? '' : 's'}`;
    root.querySelector('#ddl-results').textContent = `${shown.length} ${noun} · ${new Set(all.map(edition => edition.key)).size} venues tracked`;
  }
  root.querySelectorAll('[data-topic]').forEach(button => button.addEventListener('click', () => {
    topic = button.dataset.topic;
    root.querySelectorAll('[data-topic]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    render();
  }));
  view.addEventListener('change', render);
  async function refresh() {
    try {
      conferences = supplementRounds(await fetchConferences(snapshot.source), snapshot.conferences);
      render();
      lastUpdated = `${hongKongDate.format(Date.now())} HKT`;
      status.classList.remove('is-cached');
      status.textContent = `Live data · refreshed ${lastUpdated} · auto-refreshes every 15 minutes`;
    } catch {
      status.classList.add('is-cached');
      status.textContent = `Live source unavailable. Last available data: ${lastUpdated}; check each conference website for changes.`;
    }
  }
  render();
  status.textContent = `Saved snapshot · ${snapshot.snapshot_date} · checking the live source…`;
  refresh();
  setInterval(refresh, 15 * 60000);
  setInterval(() => {
    const now = Date.now();
    if ([...root.querySelectorAll('[data-deadline]')].some(node => +node.dataset.deadline <= now)) render();
    root.querySelectorAll('[data-deadline]').forEach(node => { node.textContent = remaining(+node.dataset.deadline, now); });
  }, 30000);
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('conference-ddls');
  if (root) startDashboard(root);
}
