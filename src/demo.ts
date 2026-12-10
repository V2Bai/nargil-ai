import { imageModels, videoDurations, videoRatios, videoResolutions, type ImageResolution } from './catalog.ts';
import { isScene, outputKey, promptLimit, sceneIds, type Draft, type Estimate, type Ledger } from './domain.ts';

export type QuoteResult =
  | { ok: true; estimate: Estimate }
  | { ok: false; reason: 'prompt' | 'frame' | 'settings' };

export function estimateDraft(draft: Draft): QuoteResult {
  const prompt = draft.prompt.trim();
  if (!prompt || prompt.length > promptLimit) return { ok: false, reason: 'prompt' };
  if (draft.kind === 'image') {
    const model = imageModels[draft.model];
    if (!model || !(model.resolutions as readonly ImageResolution[]).includes(draft.resolution)) {
      return { ok: false, reason: 'settings' };
    }
  } else {
    if (!videoDurations.includes(draft.duration)) return { ok: false, reason: 'settings' };
    if (draft.model === 'grok') {
      if (!videoResolutions.includes(draft.resolution)) return { ok: false, reason: 'settings' };
      if (draft.mode === 'frame' && !isScene(draft.frame)) return { ok: false, reason: 'frame' };
      if (draft.mode === 'text' && !videoRatios.includes(draft.ratio)) return { ok: false, reason: 'settings' };
    }
  }

  const variation = Array.from(prompt).reduce((hash, char) => (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0, 0);
  const variant = sceneIds[variation % sceneIds.length] ?? 'amber';
  const scene = draft.kind === 'video' && draft.mode === 'frame' ? draft.frame ?? variant : variant;
  const settings = draft.kind === 'image' ? [draft.resolution]
    : draft.model === 'veo' ? [draft.mode, draft.duration]
    : [draft.mode, draft.duration, draft.resolution, draft.mode === 'frame' ? draft.frame : draft.ratio];
  const cost = draft.kind === 'image'
    ? { '1k': 4, '2k': 7, '4k': 10 }[draft.resolution] + (draft.model === 'flux' ? 1 : 0)
    : 12 + (Number(draft.duration) - 6) + (draft.model === 'veo' ? 2
      : { '480p': 0, '720p': 2, '1080p': 4 }[draft.resolution]);
  const draftKey = JSON.stringify([draft.kind, draft.model, prompt, ...settings]);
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
