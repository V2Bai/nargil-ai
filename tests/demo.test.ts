import assert from 'node:assert/strict';
import test from 'node:test';
import { acceptEstimate, estimateDraft } from '../src/demo.ts';
import { initialBalance, readLedger, type Draft } from '../src/domain.ts';

const image: Draft = { kind: 'image', prompt: 'آفتاب', model: 'banana', resolution: '1k' };
const video: Draft = { kind: 'video', prompt: 'حرکت آرام', model: 'grok', mode: 'frame', duration: '6', resolution: '480p', frame: null };

test('D1 validates a prompt and a required first frame', () => {
  assert.deepEqual(estimateDraft({ ...image, prompt: '  ' }), { ok: false, reason: 'prompt' });
  assert.deepEqual(estimateDraft(video), { ok: false, reason: 'frame' });
});

test('D2 quoting is deterministic and does not change the wallet', () => {
  const ledger = readLedger(null);
  assert.deepEqual(estimateDraft(image), estimateDraft(image));
  assert.equal(ledger.balance, initialBalance);
});

test('D3 confirmation accepts the exact estimate, rejecting changes and insufficient balance', () => {
  const result = estimateDraft(image);
  assert(result.ok);
  const ledger = readLedger(null);
  assert.equal(acceptEstimate(image, result.estimate, ledger)?.balance, 44);
  assert.equal(acceptEstimate({ ...image, resolution: '2k' }, result.estimate, ledger), null);
  assert.equal(acceptEstimate(image, { ...result.estimate, cost: 1 }, ledger), null);
  assert.equal(acceptEstimate(image, result.estimate, { ...ledger, balance: 3 }), null);
});

test('D4 the selected first frame determines the sample clip', () => {
  const result = estimateDraft({ ...video, frame: 'slices' });
  assert(result.ok);
  assert.deepEqual(result.estimate.output, { kind: 'video', scene: 'slices' });
});

test('D5 reads constrained stored history and ignores invalid data', () => {
  assert.equal(readLedger({ balance: 999 }).balance, initialBalance);
  assert.deepEqual(readLedger({ balance: 15, history: [{ kind: 'video', scene: 'whole' }, { kind: 'audio', scene: 'x' }] }),
    { balance: 15, history: [{ kind: 'video', scene: 'whole' }] });
});


test('D6 model and resolution are validated and cannot reuse a prior estimate', () => {
  const high: Draft = { ...image, resolution: '4k' };
  const quote = estimateDraft(high);
  assert(quote.ok);
  assert.deepEqual(estimateDraft({ ...high, model: 'flux' }), { ok: false, reason: 'settings' });
  for (const model of ['banana', 'flux'] as const) {
    assert(estimateDraft({ ...image, model }).ok);
    assert.equal(acceptEstimate({ ...image, model }, quote.estimate, readLedger(null)), null);
  }
});

test('D7 material video settings and first frame are bound to the estimate', () => {
  const text: Draft = { kind: 'video', model: 'grok', mode: 'text', prompt: 'نور', resolution: '480p', duration: '6', ratio: 'auto' };
  const quote = estimateDraft(text);
  assert(quote.ok);
  const edits: Draft[] = [
    { ...text, ratio: '9:16' }, { ...text, resolution: '720p' }, { ...text, duration: '8' },
    { ...video, frame: 'slices', prompt: text.prompt },
    { kind: 'video', model: 'veo', mode: 'text', prompt: text.prompt, duration: '6' },
  ];
  for (const edit of edits) {
    assert(estimateDraft(edit).ok);
    assert.equal(acceptEstimate(edit, quote.estimate, readLedger(null)), null);
  }
  const frameQuote = estimateDraft({ ...video, frame: 'amber' });
  assert(frameQuote.ok);
  assert.equal(acceptEstimate({ ...video, frame: 'slices' }, frameQuote.estimate, readLedger(null)), null);
});
