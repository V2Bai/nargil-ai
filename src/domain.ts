import type { ImageModel, ImageResolution, VideoDuration, VideoRatio, VideoResolution } from './catalog.ts';

export const sceneIds = ['amber', 'whole', 'slices'] as const;
export type Scene = typeof sceneIds[number];
export type Medium = 'image' | 'video';

export type ImageDraft = { kind: 'image'; prompt: string; model: ImageModel; resolution: ImageResolution };
export type VideoDraft =
  | { kind: 'video'; prompt: string; model: 'grok'; mode: 'text'; duration: VideoDuration; resolution: VideoResolution; ratio: VideoRatio }
  | { kind: 'video'; prompt: string; model: 'grok'; mode: 'frame'; duration: VideoDuration; resolution: VideoResolution; frame: Scene | null }
  | { kind: 'video'; prompt: string; model: 'veo'; mode: 'text'; duration: VideoDuration };
export type Draft = ImageDraft | VideoDraft;

export type Output = { kind: Medium; scene: Scene };
export type Ledger = { balance: number; history: Output[] };
export type Estimate = { draftKey: string; cost: number; output: Output };
export const initialBalance = 48;
export const promptLimit = 1200;
export const initialHistory: Output[] = [
  { kind: 'image', scene: 'amber' },
  { kind: 'image', scene: 'whole' },
  { kind: 'image', scene: 'slices' },
  { kind: 'video', scene: 'amber' },
  { kind: 'video', scene: 'whole' },
  { kind: 'video', scene: 'slices' },
];

export function isScene(value: unknown): value is Scene {
  return sceneIds.some(scene => scene === value);
}

export function readLedger(input: unknown): Ledger {
  if (typeof input !== 'object' || input === null || !('balance' in input) || !('history' in input)
    || typeof input.balance !== 'number' || !Number.isSafeInteger(input.balance)
    || input.balance < 0 || input.balance > initialBalance || !Array.isArray(input.history)) {
    return { balance: initialBalance, history: initialHistory };
  }
  const history = input.history.filter((item): item is Output =>
    typeof item === 'object' && item !== null && (item.kind === 'image' || item.kind === 'video') && isScene(item.scene)
  ).slice(0, 6);
  return { balance: input.balance, history: history.length ? history : initialHistory };
}

export function outputKey(out: Output): string {
  return out.kind + ':' + out.scene;
}
