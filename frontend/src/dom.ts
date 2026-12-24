import { azaltilmis, depo, fiyat, stok, tl, urun } from './veri';
export const $ = <T extends Element = HTMLElement>(s: string, k: ParentNode = document) => k.querySelector(s) as T;
export const $$ = <T extends Element = HTMLElement>(s: string, k: ParentNode = document) => [...k.querySelectorAll(s)] as T[];
export const sinir = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const aralik = (x: number, a: number, b: number) => sinir((x - a) / (b - a));
export const yumusak = (t: number) => t * t * (3 - 2 * t);
export const ara = (a: number, b: number, t: number) => a + (b - a) * t;
export const ilerleme = (el: HTMLElement) => { const b = el.getBoundingClientRect(); return sinir(-b.top / Math.max(1, b.height - innerHeight)); };
export const simge = {
  ara: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  sepet: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8zM8.5 8a3.5 3.5 0 0 1 7 0"/></svg>',
  pusula: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.3 5.3-5.3 2.3 2.3-5.3z"/></svg>',
  ses: '<svg viewBox="0 0 24 24"><path d="M3 9h11.5a2.5 2.5 0 1 0-2.4-3.2M3 13h16a2.5 2.5 0 1 1-2.4 3.3M3 17h8a2 2 0 1 1-1.9 2.6"/></svg>',
  kapat: '<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  arti: '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>', eksi: '<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>', tik: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
};
export const logo = '<span class="logo" role="img" aria-label="esin"><span aria-hidden="true">es<span class="i">ı<b></b></span>n</span></span>';

/** Hanesi dönen fiyat. İçeriği data-u / data-sec / data-carpan belirler. */
export const fiyatEl = (id: string, sec = 0, ek = '') => `<span class="fiyat ${ek}" data-u="${id}" data-sec="${sec}"></span>`;
export function hane(el: HTMLElement, n: number) {
  const m = tl(n); if (el.dataset.m === m) return; const ilk = !el.dataset.m; el.dataset.m = m;
  const k = [...m]; el.innerHTML = `<span class="gizli">${m}</span><span class="haneler" aria-hidden="true">${k.map(c => /\d/.test(c) ? `<span class="hane"><span style="--n:${ilk && !azaltilmis ? 0 : (el as any).eski?.shift?.() ?? c}">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</span></span>` : `<span>${c === ' ' || c === '\u00a0' ? '&nbsp;' : c}</span>`).join('')}</span>`;
  const h = $$<HTMLElement>('.hane>span', el), r = k.filter(c => /\d/.test(c)); (el as any).eski = [...r];
  requestAnimationFrame(() => requestAnimationFrame(() => h.forEach((x, i) => x.style.setProperty('--n', r[i]))));
}
export function fiyatlar(kok: ParentNode = document) {
  $$('.fiyat[data-u]', kok).forEach(e => hane(e, fiyat(urun(e.dataset.u!)!, Number(e.dataset.sec) || 0)));
  $$('[data-stok]', kok).forEach(e => { const s = stok(urun(e.dataset.stok!)!); e.textContent = s === null ? 'Stokta' : s < 1 ? 'Stokta yok' : s < 6 ? `Son ${s} adet` : 'Stokta'; });
  $$<HTMLButtonElement>('[data-al],[data-ekle]', kok).forEach(b => { const yok = stok(urun((b.dataset.al ?? b.dataset.ekle)!)!) === 0; b.disabled = yok; b.textContent = yok ? 'Stokta yok' : 'Sepete ekle'; });
}
let bt = 0;
export function bildir(m: string, eylem?: { ad: string; href: string }) {
  const b = $('#bildirim'); b.innerHTML = ''; const s = document.createElement('span'); s.textContent = m; b.append(s);
  if (eylem) { const a = document.createElement('a'); a.href = eylem.href; a.textContent = eylem.ad; b.append(a); }
  b.classList.add('acik'); clearTimeout(bt); bt = window.setTimeout(() => b.classList.remove('acik'), 3600);
}
export const canliMi = () => depo.canli.durum === 'canli';
