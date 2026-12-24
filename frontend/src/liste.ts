import { B, type Sayfa } from './baglam';
import { $, $$, bildir, fiyatEl, fiyatlar, simge } from './dom';
import { K, depo, dinle, fiyat, gorsel, kategori, kiyas, kurMetni, poz } from './veri';
import type { Urun } from './types';

export const kart = (u: Urun) => `<li class="kart" data-id="${u.id}"><a href="#urun-${u.id}"><span class="kart-gorsel"><img class="bir" src="${gorsel(u)}" alt="" width="1100" height="1100" loading="lazy"><img class="iki" src="${poz(u, 'yan')}" alt="" width="1100" height="1100" loading="lazy"></span><h2>${u.ad}</h2><p>${u.slogan}</p></a>
  <div class="kart-alt">${fiyatEl(u.id)}<span class="noktalar">${u.renkler.map(r => `<button type="button" data-renk="${r}" style="--r:${K.renkler[r].govde}" aria-label="${u.ad}, ${K.renkler[r].ad} rengi" aria-pressed="${r === u.renkler[0]}"></button>`).join('')}</span>
  <button type="button" class="kiyas-sec" data-kiyas="${u.id}" aria-pressed="false">${simge.tik}<span>Karşılaştır</span></button></div></li>`;

export function kiyasDugmeleri(k: ParentNode) { $$('[data-kiyas]', k).forEach(b => { const a = depo.kiyas.includes(b.dataset.kiyas!); b.setAttribute('aria-pressed', String(a)); $('span', b).textContent = a ? 'Seçildi' : 'Karşılaştır'; }); }
export function kartOlaylari(k: HTMLElement) {
  k.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return;
    if (b.dataset.renk) { const li = b.closest<HTMLElement>('.kart')!, u = K.urunler.find(x => x.id === li.dataset.id)!; $<HTMLImageElement>('.bir', li).src = gorsel(u, b.dataset.renk); li.classList.add('sabit'); $$('[data-renk]', li).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $<HTMLAnchorElement>('a', li).dataset.renk = b.dataset.renk; }
    if (b.dataset.kiyas) { const n = kiyas.degistir(b.dataset.kiyas); if (n) bildir(n); }
  });
}
const siralar: Record<string, [string, (a: Urun, b: Urun) => number]> = { kuvvet: ['Kuvvet: sertten yumuşağa', (a, b) => b.kuvvet - a.kuvvet], artan: ['Fiyat: düşükten yükseğe', (a, b) => fiyat(a) - fiyat(b)], azalan: ['Fiyat: yüksekten düşüğe', (a, b) => fiyat(b) - fiyat(a)] };

export function listeSayfasi(kat?: string): Sayfa {
  const k0 = kat ? kategori(kat) : null, l = K.urunler.filter(u => !k0 || u.kategori === k0.id); let sira = 'kuvvet';
  const ic = () => [...l].sort(siralar[sira][1]).map(kart).join('');
  return {
    ad: `${k0 ? k0.ad : 'Bütün ürünler'}, esin`, hava: k0 ? l[0].hava : 'sakin',
    html: `<section class="liste"><h1 class="baslik" data-es>${k0 ? k0.ad : 'Ürünler'}</h1>
      <div class="arac"><nav class="sekmeler" aria-label="Kategoriler"><a href="#urunler" ${k0 ? '' : 'aria-current="page"'}>Hepsi</a>${K.kategoriler.map(c => `<a href="#urunler-${c.id}" ${c.id === kat ? 'aria-current="page"' : ''}>${c.kisa}</a>`).join('')}</nav>
      <label class="secim"><span class="gizli">Sıralama</span><select id="sira">${Object.entries(siralar).map(([v, [a]]) => `<option value="${v}">${a}</option>`).join('')}</select></label></div>
      <ul class="kartlar">${ic()}</ul><p class="kur-notu" data-kur>${kurMetni()}</p></section>`,
    kur(k) {
      kartOlaylari(k); kiyasDugmeleri(k); const s = $<HTMLSelectElement>('#sira', k);
      s.addEventListener('change', () => { sira = s.value; const yap = () => { $('.kartlar', k).innerHTML = ic(); fiyatlar(k); kiyasDugmeleri(k); }; $$('.kart', k).forEach(e => { (e.style as any).viewTransitionName = `k-${e.dataset.id}`; }); const d = document as any; if (d.startViewTransition) { document.documentElement.dataset.gecis = 'yok'; const t = d.startViewTransition(() => { yap(); $$('.kart', k).forEach(e => { (e.style as any).viewTransitionName = `k-${e.dataset.id}`; }); }); t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { $$('.kart', k).forEach(e => { (e.style as any).viewTransitionName = ''; }); delete document.documentElement.dataset.gecis; }); } else yap(); });
      return dinle(() => kiyasDugmeleri(k));
    },
    kare() { B.ruzgar.yaricap = .001; B.ruzgar.aci = (90 - (k0 ? l[0].yon : 45) + 180) * Math.PI / 180; B.ruzgar.kuvvet = .7; },
  };
}
