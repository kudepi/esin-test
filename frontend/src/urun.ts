import { B, type Sayfa } from './baglam';
import { $, $$, bildir, fiyatEl, fiyatlar, hane, ilerleme, simge } from './dom';
import { K, beaufort, dinle, fiyat, gorsel, kategori, kiyas, kurMetni, poz, sepet } from './veri';
import { kart, kartOlaylari, kiyasDugmeleri } from './liste';
import type { Urun } from './types';
import type { Yuva } from './stage';

export function urunSayfasi(u: Urun, ilkRenk?: string): Sayfa {
  let renk = ilkRenk && u.renkler.includes(ilkRenk) ? ilkRenk : u.renkler[0], sec = 0, y: Yuva | null = null; const kt = kategori(u.kategori), grup = [...new Set(kt.ozellikler.map(o => o.grup))];
  const digerleri = K.urunler.filter(x => x.id !== u.id && x.kategori === u.kategori).concat(K.urunler.filter(x => x.kategori !== u.kategori && x.renkler.includes(u.renkler[0]))).slice(0, 3);
  const sapma = (i: number) => ['', 'ters', ''][i % 3];
  return {
    ad: `${u.ad}, esin`, hava: u.hava,
    html: `<section class="urun"><div class="urun-gorsel" tabindex="0" role="img" aria-label="${u.ad}, üç boyutlu model. Sürükleyerek ya da ok tuşlarıyla çevirebilirsin."><img src="${gorsel(u, renk)}" alt="" width="1100" height="1100" draggable="false"><span class="ipucu">Çevirmek için sürükle</span></div>
      <form class="urun-secim"><h1 data-es>${u.ad}</h1><p class="buyuk">${u.slogan}</p><p>${u.tanitim}</p>
        <div class="urun-fiyat">${fiyatEl(u.id)}<span data-stok="${u.id}" class="stok"></span></div><p class="kur-notu" data-kur>${kurMetni()}</p>
        <fieldset><legend>Renk: <strong class="renk-ad">${K.renkler[renk].ad}</strong></legend><div class="renkler">${u.renkler.map(r => `<label style="--r:${K.renkler[r].govde}"><input type="radio" name="renk" value="${r}" ${r === renk ? 'checked' : ''}><span class="gizli">${K.renkler[r].ad}</span></label>`).join('')}</div></fieldset>
        <fieldset><legend>${u.secenekAdi}</legend><div class="secenekler">${u.secenekler.map((s, i) => `<label><input type="radio" name="sec" value="${i}" ${i ? '' : 'checked'}><span>${s.ad}<small data-fark="${i}"></small></span></label>`).join('')}</div></fieldset>
        <div class="satir"><button class="dugme" type="submit" data-al="${u.id}">Sepete ekle</button><button type="button" class="kiyas-sec" data-kiyas="${u.id}" aria-pressed="false">${simge.tik}<span>Karşılaştır</span></button></div>
        <p class="kuvvet-notu">${u.kuvvet} kuvvet, ${beaufort[u.kuvvet].toLocaleLowerCase('tr')}. ${kt.ad} içinde ${K.urunler.filter(x => x.kategori === u.kategori).every(x => x.kuvvet <= u.kuvvet) ? 'en güçlü model' : 'daha hafif model'}.</p></form></section>
    <section class="ozellikler">${u.one_cikan.map((o, i) => `<article class="${sapma(i)}"><img src="${i === 0 ? poz(u, 'arka') : i === 1 ? poz(u, 'yan') : gorsel(u, u.renkler[1] ?? u.renkler[0])}" alt="" width="1100" height="1100" loading="lazy"><div><h2>${o.baslik}</h2><p>${o.metin}</p></div></article>`).join('')}</section>
    <section class="teknik"><h2 data-es>Teknik özellikler</h2><div class="teknik-izgara">${grup.map(g => `<section><h3>${g}</h3><dl>${kt.ozellikler.filter(o => o.grup === g).map(o => `<div><dt>${o.ad}</dt><dd>${typeof u.spec[o.k] === 'number' ? (u.spec[o.k] as number).toLocaleString('tr-TR') : u.spec[o.k]}${u.spec[o.k] === 'Yok' ? '' : o.birim ?? ''}</dd></div>`).join('')}</dl></section>`).join('')}</div>
      <a class="dugme ikinci" href="#karsilastir" data-kiyasla>${kt.ad} arasında karşılaştır</a></section>
    <section class="yaninda"><h2>Bunlara da bak</h2><ul class="kartlar">${digerleri.map(kart).join('')}</ul></section>
    <div class="alim" aria-hidden="true" inert><img src="${gorsel(u, renk)}" alt=""><span><strong>${u.ad}</strong><small></small></span>${fiyatEl(u.id)}<button type="button" class="dugme" data-al="${u.id}">Sepete ekle</button></div>`,
    kur(k) {
      const g = $('.urun-gorsel', k), im = $<HTMLImageElement>('img', g), f = $<HTMLFormElement>('.urun-secim', k), al = $('.alim', k); let ilk = true;
      const farklar = () => $$('[data-fark]', k).forEach(e => { const i = Number(e.dataset.fark), d = fiyat(u, i) - fiyat(u, 0); e.textContent = i ? `+${d.toLocaleString('tr-TR')} ₺` : 'Fiyata dahil'; });
      if (B.sahne.canli) { y = B.sahne.ekle(g, { surukle: true, sigdir: .74 }); }
      const model = () => { if (!y) return; B.sahne.bosalt(y); const h = B.sahne.model(y, u, renk); if (u.model.tip === 'katlanir') h.katla!(.22); g.classList.add('uc-boyut'); };
      const t0 = setTimeout(model, 520); if (y) y.her = (q, t, dt) => { q.ic.rotation.y = Math.sin(t * .5) * .08 + B.fare.x * .12; q.ic.position.y = Math.sin(t * .9) * .012; void dt; };
      const guncel = () => { $('.renk-ad', k).textContent = K.renkler[renk].ad; $$('.fiyat', f).concat($$('.alim>.fiyat', k)).forEach(e => { e.dataset.sec = String(sec); hane(e, fiyat(u, sec)); }); $('small', al).textContent = `${K.renkler[renk].ad}, ${u.secenekler[sec].ad}`; $<HTMLImageElement>('img', al).src = gorsel(u, renk); farklar(); };
      f.addEventListener('change', () => { const d = new FormData(f), r = String(d.get('renk')); sec = Number(d.get('sec')); if (r !== renk) { renk = r; im.src = gorsel(u, renk); if (y) { y.hiz.x = .52; setTimeout(model, 90); } } guncel(); });
      const ekle = (d: HTMLElement) => { sepet.ekle(u.id, renk, sec); ucur(y ? null : im, d, gorsel(u, renk)); bildir(`${u.ad} sepete eklendi.`, { ad: 'Sepeti aç', href: '#sepet' }); };
      f.addEventListener('submit', e => { e.preventDefault(); ekle($('.dugme', f)); }); $('.dugme', al).addEventListener('click', e => ekle(e.currentTarget as HTMLElement));
      $('[data-kiyasla]', k).addEventListener('click', () => kiyas.kur(K.urunler.filter(x => x.kategori === u.kategori).sort((a, b) => (a.id === u.id ? -1 : b.id === u.id ? 1 : 0)).slice(0, 3).map(x => x.id)));
      kartOlaylari(k); kiyasDugmeleri(k); guncel(); fiyatlar(k);
      const go = new IntersectionObserver(([e]) => { const a = !e.isIntersecting && e.boundingClientRect.top < 0; al.classList.toggle('acik', a); al.toggleAttribute('inert', !a); al.setAttribute('aria-hidden', String(!a)); }); go.observe($('.dugme', f));
      const oz = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('gorundu', e.isIntersecting)), { threshold: .25 }); $$('.ozellikler article', k).forEach(a => oz.observe(a));
      const b = dinle(() => { kiyasDugmeleri(k); farklar(); }); void ilk; void ilerleme;
      return () => { clearTimeout(t0); go.disconnect(); oz.disconnect(); b(); };
    },
    kare() {
      const b = $('.urun-gorsel')?.getBoundingClientRect(), r = B.ruzgar; if (!b) return; const o = innerWidth / innerHeight, gor = b.bottom > innerHeight * .25;
      r.engel.set(((b.left + b.width / 2) / innerWidth * 2 - 1) * o, 1 - (b.top + b.height / 2) / innerHeight * 2); r.yaricap = gor ? Math.min(b.width, b.height) / innerHeight * .62 : .001; r.aci = (90 - u.yon + 180) * Math.PI / 180; r.kuvvet = .6 + u.kuvvet / 12;
      $$('.ozellikler article', document).forEach(a => { const q = a.getBoundingClientRect(); if (q.bottom > -200 && q.top < innerHeight + 200) $('img', a).style.setProperty('--k', String((q.top + q.height / 2 - innerHeight / 2) / innerHeight)); });
    },
  };
}
/** Ürünü sepet simgesine uçurur. */
export function ucur(kaynak: HTMLElement | null, dugme: HTMLElement, src: string) {
  const h = $('[data-sepet]'); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const a = (kaynak ?? dugme).getBoundingClientRect(), b = h.getBoundingClientRect(), i = new Image(); i.src = src; i.className = 'ucan'; document.body.append(i);
  const x0 = a.left + a.width / 2 - 70, y0 = a.top + a.height / 2 - 70, x1 = b.left + b.width / 2 - 70, y1 = b.top + b.height / 2 - 70;
  i.animate([{ transform: `translate(${x0}px,${y0}px) scale(.6)`, opacity: 0 }, { transform: `translate(${x0 - 40}px,${y0 - 110}px) scale(1.1) rotate(-8deg)`, opacity: 1, offset: .28 }, { transform: `translate(${x1}px,${y1}px) scale(.12) rotate(24deg)`, opacity: .9 }], { duration: 850, easing: 'cubic-bezier(.5,0,.2,1)' }).finished.then(() => { i.remove(); h.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 320); });
}
