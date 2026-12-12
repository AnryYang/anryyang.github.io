// Run: node --test _tests/conference_deadlines_test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VENUES, parseDeadline, nextSubmission, supplementRounds, collectEditions, remaining, safeUrl, fetchConferences } from '../assets/js/conference-deadlines.mjs';

const snapshot = JSON.parse(readFileSync(new URL('../_data/conference_deadlines.json', import.meta.url), 'utf8'));
const now = Date.parse('2026-11-03T04:00:00Z');

test('AoE, fixed offsets and Pacific daylight saving resolve to actual instants', () => {
  assert.equal(parseDeadline('2026-11-17 23:59:59', 'AoE'), Date.parse('2026-11-18T11:59:59Z'));
  assert.equal(parseDeadline('2026-11-17 23:59:59', 'UTC-12'), Date.parse('2026-11-18T11:59:59Z'));
  assert.equal(parseDeadline('2026-11-04 01:00:00', 'UTC+8'), Date.parse('2026-11-03T17:00:00Z'));
  assert.equal(parseDeadline('2026-06-11 17:00:00', 'PT'), Date.parse('2026-06-12T00:00:00Z'));
  assert.equal(parseDeadline('2026-11-11 17:00:00', 'PT'), Date.parse('2026-11-12T01:00:00Z'));
});

test('unpublished dates, invalid dates and unknown zones never become countdowns', () => {
  for (const [value, zone] of [['TBD', 'AoE'], ['', 'PT'], ['2026-02-30 12:00:00', 'AoE'], ['2026-11-01 24:01:00', 'UTC'], ['2026-11-11 17:00:00', 'unconfirmed'], ['2026-11-11 17:00:00', 'toString']]) {
    assert.equal(parseDeadline(value, zone), null);
  }
});

test('abstract registration is the next action, followed by the actual paper deadline', () => {
  const timeline = [{ abstract_deadline: '2026-11-05 23:59:59', deadline: '2026-11-12 23:59:59' }];
  assert.equal(nextSubmission(timeline, 'AoE', now).abstractNext, true);
  const afterAbstract = nextSubmission(timeline, 'AoE', Date.parse('2026-11-07T00:00:00Z'));
  assert.equal(afterAbstract.abstractNext, false);
  assert.ok(afterAbstract.abstract < Date.parse('2026-11-07T00:00:00Z'));
  assert.equal(nextSubmission(timeline, 'AoE', Date.parse('2026-11-14T00:00:00Z')), null);
});

test('monthly and multi-round venues choose the next published round, including short papers', () => {
  const vldb = snapshot.conferences.find(row => row.conference_key === 'DB/vldb').confs[0];
  const next = nextSubmission(vldb.timeline, vldb.timezone, now);
  assert.equal(next.index, 8);
  assert.equal(next.abstractNext, true);
  assert.equal(next.paper, Date.parse('2026-12-02T01:00:00Z'));
  const wsdm = snapshot.conferences.find(row => row.conference_key === 'DB/wsdm').confs[0];
  assert.equal(nextSubmission(wsdm.timeline, wsdm.timezone, now).round.comment, 'Short Paper');
});

test('KDD 2027 Cycle 2 survives a stale live feed and yields to an upstream update', () => {
  const kdd = snapshot.conferences.find(row => row.conference_key === 'DB/sigkdd');
  const edition = kdd.confs.find(row => row.year === 2027);
  const stale = { ...kdd, confs: [{ ...edition, timeline: edition.timeline.slice(0, 1) }] };
  const merged = supplementRounds([stale], snapshot.conferences);
  const next = collectEditions(merged, Date.parse('2026-12-12T04:00:00Z'))[0].next;
  assert.equal(next.index, 1);
  assert.equal(next.round.comment, 'Research Track · Cycle 2');
  assert.equal(next.time, Date.parse('2027-01-19T11:59:59Z'));
  assert.equal(next.paper, Date.parse('2027-01-26T11:59:59Z'));
  assert.equal(next.abstractNext, true);
  assert.equal(stale.confs[0].timeline.length, 1);
  assert.equal(nextSubmission(merged[0].confs[0].timeline, edition.timezone, Date.parse('2027-01-20T00:00:00Z')).abstractNext, false);
  assert.equal(nextSubmission(merged[0].confs[0].timeline, edition.timezone, Date.parse('2027-01-27T00:00:00Z')), null);
  const upstreamRound = { abstract_deadline: '2027-01-18 23:59:59', deadline: '2027-01-26 23:59:59', comment: 'Updated Cycle 2' };
  const upstream = { ...kdd, confs: [{ ...edition, timeline: [edition.timeline[0], upstreamRound] }] };
  assert.deepEqual(supplementRounds([upstream], snapshot.conferences)[0].confs[0].timeline, upstream.confs[0].timeline);
  const onlyCurrentCycle = { ...kdd, confs: [{ ...edition, timeline: [upstreamRound] }] };
  assert.deepEqual(supplementRounds([onlyCurrentCycle], snapshot.conferences)[0].confs[0].timeline, [upstreamRound]);
  assert.equal(supplementRounds([stale], [])[0], stale);
});

test('all 18 requested series are present; pending dates and multiple future editions survive', () => {
  const editions = collectEditions(snapshot.conferences, now);
  assert.equal(Object.keys(VENUES).length, 18);
  assert.equal(new Set(editions.map(row => row.key)).size, 18);
  for (const name of ['KDD', 'DASFAA', 'WSDM', 'CIKM', 'IJCAI', 'ACM RecSys', 'ICML', 'ICLR', 'NeurIPS', 'ACM Multimedia']) assert.ok(editions.some(row => row.name === name), name);
  const dasfaa = editions.find(row => row.name === 'DASFAA');
  assert.equal(dasfaa.next.time, Date.parse('2026-11-26T11:59:59Z'));
  assert.deepEqual([dasfaa.rank.ccf, dasfaa.rank.core], ['B', 'B']);
  const recsys = editions.find(row => row.name === 'ACM RecSys');
  assert.equal(recsys.year, 2027);
  assert.equal(recsys.next, null);
  assert.equal(recsys.timeline[0].deadline, 'TBD');
  const icdm = snapshot.conferences.find(row => row.conference_key === 'DB/icdm');
  const futureEdition = { ...icdm.confs[0], year: 2028, opening: '2028-11-01 08:00:00', timeline: [] };
  assert.equal(collectEditions([{ ...icdm, confs: [icdm.confs[0], futureEdition] }], now).length, 2);
  assert.ok(editions.filter(row => row.next).every((row, i, all) => !i || row.next.time >= all[i - 1].next.time));
  assert.deepEqual(collectEditions([{ conference_key: 'DB/unrelated', confs: [{ year: 2027 }] }], now), []);
});

test('countdowns have an exact boundary and external URLs cannot run scripts', () => {
  assert.equal(remaining(now + 86400000, now), '1d 0h left');
  assert.equal(remaining(now + 30000, now), '1m left');
  assert.equal(remaining(now, now), 'Deadline passed');
  assert.equal(safeUrl('javascript:alert(1)'), null);
  assert.equal(safeUrl('data:text/html,test'), null);
  assert.equal(safeUrl('https://example.org/cfp'), 'https://example.org/cfp');
});

test('live loading rejects HTTP errors and malformed data so the snapshot can remain visible', async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => ({ ok: false, status: 503 });
    await assert.rejects(fetchConferences(snapshot.source), /503/);
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ conferences: [] }) });
    await assert.rejects(fetchConferences(snapshot.source), /unavailable/);
    globalThis.fetch = async () => ({ ok: true, json: async () => snapshot });
    assert.equal((await fetchConferences(snapshot.source)).length, 18);
  } finally { globalThis.fetch = originalFetch; }
});
