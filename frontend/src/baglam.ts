import type { Ruzgar } from './wind'; import type { Sahne } from './stage';
export interface Sayfa { ad: string; html: string; hava: string; kur?: (kok: HTMLElement) => (() => void) | void; kare?: (t: number, dt: number) => void }
/** Sayfaların ortak kullandığı motorlar; main.ts doldurur. */
export const B = {} as { ruzgar: Ruzgar; sahne: Sahne; fare: { x: number; y: number }; kaydir: (hedef: number | HTMLElement, aninda?: boolean) => void };
