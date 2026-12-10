import { outputKey, promptLimit, sceneIds, type Draft, type Estimate, type Ledger } from './domain.ts';

export type QuoteResult =
  | { ok: true; estimate: Estimate }
  | { ok: false; reason: 'prompt' | 'frame' };

export function estimateDraft(draft: Draft): QuoteResult {
  const prompt = draft.prompt.trim();
  if (!prompt || prompt.length > promptLimit) return { ok: false, reason: 'prompt' };
  if (draft.kind === 'video' && draft.mode === 'frame' && !draft.frame) return { ok: false, reason: 'frame' };

  const variation = Array.from(prompt).reduce((hash, char) => (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0, 0);
  const variant = sceneIds[variation % sceneIds.length] ?? 'amber';
  const scene = draft.kind === 'video' && draft.mode === 'frame' ? draft.frame ?? variant : variant;
  const cost = draft.kind === 'image' ? (draft.resolution === '1k' ? 4 : 7) : 12;
  const draftKey = JSON.stringify(draft.kind === 'image'
    ? [draft.kind, prompt, draft.resolution]
    : [draft.kind, prompt, draft.mode, draft.mode === 'frame' ? draft.frame : null]);
  return { ok: true, estimate: { draftKey, cost, output: { kind: draft.kind, scene } } };
}

export function acceptEstimate(draft: Draft, quote: Estimate, ledger: Ledger): Ledger | null {
  const fresh = estimateDraft(draft);
  if (!fresh.ok || fresh.estimate.draftKey !== quote.draftKey || fresh.estimate.cost !== quote.cost
    || outputKey(fresh.estimate.output) !== outputKey(quote.output) || ledger.balance < quote.cost) return null;
  return {
    balance: ledger.balance - quote.cost,
    history: [quote.output, ...ledger.history.filter(item => outputKey(item) !== outputKey(quote.output))].slice(0, 6),
  };
}
