import type { ReactNode } from 'react';

type IconProps = { size?: number; strokeWidth?: number; 'aria-hidden'?: true | 'true' };
function glyph(mark: ReactNode) {
  return function ShellIcon({ size = 24, strokeWidth = 1.75 }: IconProps) {
    return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size}
      fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false">{mark}</svg>;
  };
}

export const Leaf = glyph(<path fill="currentColor" stroke="none" d="M20.9 3.3c-2.6 8.5-8.4 15-17.9 17.5C4.9 12.1 11 5.5 20.9 3.3Z" />);
export const ArrowDown = glyph(<path d="M12 4v15m-5-5 5 5 5-5" />);
export const ArrowUp = glyph(<path d="M12 20V5m-5 5 5-5 5 5" />);
export const ArrowLeft = glyph(<path d="M20 12H5m5-5-5 5 5 5" />);
export const ChevronDown = glyph(<path d="m6 9 6 6 6-6" />);
export const Check = glyph(<path d="m5.5 12 4.2 4 8.8-8.5" />);
export const X = glyph(<path d="m6.5 6.5 11 11m0-11-11 11" />);
export const Play = glyph(<path d="M8 5.7c-.6-.3-1 .1-1 .7v11.2c0 .6.4 1 1 .7l10-5.7c.5-.3.5-.9 0-1.2Z" />);
export const Pause = glyph(<path d="M9 6v12m6-12v12" />);
export const Replay = glyph(<path d="M5 9.5a7.2 7.2 0 1 1-.3 5.2M4.5 4.7v5.2h5.2" />);
export const ImageIcon = glyph(<><rect x="3" y="3.4" width="18" height="17.2" rx="4" /><path d="M4.6 17.5 9 13l3.1 3 2.9-4 4.7 5.5" /><path d="M8.5 8.8c.8-1.4 2.3-1.6 3.1-.1-.8 1.2-2.3 1.4-3.1.1Z" /></>);
export const PlaySquare = glyph(<><rect x="3" y="3.4" width="18" height="17.2" rx="4" /><path d="M10 8.3v7.4l6.1-3.7Z" /></>);
export const Folder = glyph(<path d="M6.1 19.4h11.8c1.9 0 3.1-1.3 3.1-3.2V9.5c0-1.7-1-2.7-2.7-2.7h-5.9l-1.5-1.6a2 2 0 0 0-1.5-.6H5.8C4 4.6 3 5.7 3 7.4v8.8c0 1.9 1.2 3.2 3.1 3.2Z" />);
export const Waves = glyph(<path d="M3 12h1.5c1.8 0 1.8-4 3.7-4s1.8 8 3.8 8 1.9-8 3.8-8 1.9 4 3.7 4H21" />);
export const Coins = glyph(<><path d="M3.5 8.5a6 4.5 0 0 0 12 0 6 4.5 0 0 0-12 0Zm0 0v4a6 4.5 0 0 0 11.8 1.2" /><path d="M17.9 9c2.2.8 3.6 2.3 3.6 4.3v2.3c0 2.5-2.5 4.4-5.6 4.4-1.8 0-3.5-.6-4.5-1.6" /></>);
export const LockKeyhole = glyph(<><rect x="5" y="10" width="14" height="11" rx="3.6" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" /></>);
export const CircleHelp = glyph(<><path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /><path d="M9.8 9a2.2 2.2 0 1 1 3.2 2c-.6.3-1 .9-1 1.7m0 3.4h.01" /></>);
export const PanelTop = glyph(<><rect x="3.5" y="4.5" width="17" height="15" rx="4" /><path d="M4 9.4h16m-12 4h3.5" /></>);
export const SquarePen = glyph(<path d="M10 5H7.5C5.5 5 4 6.5 4 8.5v8C4 18.5 5.5 20 7.5 20h8c2 0 3.5-1.5 3.5-3.5V14m-8.4-.4.5-3.4 6.6-6.6a1.7 1.7 0 0 1 2.4 2.4l-6.6 6.6Z" />);

export const Sun = glyph(<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/></>);
export const Moon = glyph(<path d="M20.8 15.1A8.9 8.9 0 0 1 8.9 3.2a8.9 8.9 0 1 0 11.9 11.9Z"/>);
