import { B } from './baglam';
import { $, $$, bildir, fiyatEl, fiyatlar, logo, simge } from './dom';
import { K, azaltilmis, beaufort, depo, dinle, fiyat, gorsel, kategori, kurMetni, sepet, tl, urun } from './veri';
import { sesDegistir } from './ses';

export function basVeAlt() {
  $('#ust').innerHTML = `<p class="serit">Konsept mağaza. Marka, ürünler ve fiyatlar kurgudur; satış yapılmaz.</p><a class="ev" href="#">${logo}</a><nav aria-label="Ana menü">${K.kategoriler.map(k => `<a href="#urunler-${k.id}">${k.kisa}</a>`).join('')}<a href="#karsilastir">Karşılaştır<sup data-kiyas-say></sup></a></nav>
    <div class="ust-sag"><button type="button" data-ac="ara" aria-label="Ara" title="Ara (Ctrl K)">${simge.ara}</button><button type="button" data-ac="pusula" aria-label="Pusula menüsü" title="Pusula">${simge.pusula}</button><button type="button" data-ses aria-label="Rüzgâr sesi" aria-pressed="false" title="Rüzgâr sesi">${simge.ses}</button><button type="button" data-ac="sepet" data-sepet aria-label="Sepet">${simge.sepet}<span class="say" hidden></span></button></div>`;
  $('#alt').innerHTML = `<div class="alt-ust"><nav aria-label="Ürünler"><h2>Ürünler</h2>${K.kategoriler.map(k => `<a href="#urunler-${k.id}">${k.ad}</a>`).join('')}</nav><nav aria-label="Rüzgârlar"><h2>Rüzgârlar</h2>${[...new Set(K.urunler.map(u => u.ruzgar))].map(r => `<a href="#urun-${K.urunler.find(u => u.ruzgar === r)!.id}">${r}</a>`).join('')}</nav><nav aria-label="Mağaza"><h2>Mağaza</h2><a href="#karsilastir">Karşılaştır</a><a href="#sepet">Sepet</a><a href="#urunler">Bütün ürünler</a></nav>
    <p>esin, sabahları denizden gelen hafif rüzgârın ve bir fikrin ilk anının adı.<br><small>Bu bir konsept mağazadır. Marka ve ürünler kurgudur, ödeme alınmaz, sipariş oluşturulmaz.</small><small data-kur>${kurMetni()}</small></p></div><div class="alt-logo" aria-hidden="true">${logo}</div>`;
  $$('[data-ac]').forEach(b => b.addEventListener('click', () => ac(b.dataset.ac as Ad))); $('[data-ses]').addEventListener('click', e => { const b = e.currentTarget as HTMLElement, a = sesDegistir(); b.setAttribute('aria-pressed', String(a)); });
  const say = () => { const n = sepet.sayi(), s = $('.say'); s.textContent = String(n); s.hidden = !n; $('[data-sepet]').setAttribute('aria-label', n ? `Sepet, ${n} ürün` : 'Sepet, boş'); $('[data-kiyas-say]').textContent = depo.kiyas.length ? String(depo.kiyas.length) : ''; $$('[data-kur]').forEach(e => { e.textContent = kurMetni(); }); fiyatlar(); };
  dinle(say); say();
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ac('ara'); } if (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea,select')) { e.preventDefault(); ac('ara'); } });
}

type Ad = 'ara' | 'pusula' | 'sepet'; let acikAd: Ad | null = null, coz: (() => void) | null = null;
export function kapat() { const d = $<HTMLDialogElement>('#katman dialog'); if (!d) return; coz?.(); coz = null; acikAd = null; d.classList.add('kapaniyor'); setTimeout(() => { d.close(); d.remove(); }, azaltilmis ? 0 : 300); }
export function ac(ad: Ad) {
  if (acikAd === ad) return; if (acikAd) { $('#katman').innerHTML = ''; coz?.(); } acikAd = ad;
  const d = document.createElement('dialog'); d.className = `d-${ad}`; d.setAttribute('aria-label', { ara: 'Ara', pusula: 'Pusula menüsü', sepet: 'Sepet' }[ad]); d.innerHTML = `<div class="d-ic"></div><button type="button" class="kapat" aria-label="Kapat">${simge.kapat}</button>`; $('#katman').append(d); d.showModal();
  d.addEventListener('cancel', e => { e.preventDefault(); kapat(); }); d.addEventListener('click', e => { const t = e.target as HTMLElement; if (t === d || t.closest('.kapat') || t.closest('a')) kapat(); }); coz = ({ ara, pusula, sepet: sepetCiz })[ad]($('.d-ic', d)) ?? null;
}

function sepetCiz(k: HTMLElement) {
  const ciz = () => {
    const l = depo.sepet; k.innerHTML = l.length ? `<h2>Sepet</h2><ul>${l.map((s, i) => { const u = urun(s.id)!; return `<li><img src="${gorsel(u, s.renk)}" alt="" width="1100" height="1100"><div><a href="#urun-${u.id}">${u.ad}</a><small>${K.renkler[s.renk].ad}, ${u.secenekler[s.sec].ad}</small><div class="adet"><button type="button" data-i="${i}" data-n="${s.adet - 1}" aria-label="${s.adet > 1 ? 'Bir azalt' : 'Sepetten çıkar'}">${simge.eksi}</button><output>${s.adet}</output><button type="button" data-i="${i}" data-n="${s.adet + 1}" aria-label="Bir artır" ${s.adet > 8 ? 'disabled' : ''}>${simge.arti}</button></div></div><b>${tl(fiyat(u, s.sec) * s.adet)}</b></li>`; }).join('')}</ul>
      <div class="sepet-alt"><p><span>Toplam</span><strong>${tl(sepet.toplam())}</strong></p><small data-kur>${kurMetni()}</small><a class="dugme" href="#odeme">Siparişi tamamla</a></div>` : `<div class="bos-durum"><h2>Sepetin boş</h2><p>Beğendiğin ürünü ekle, burada seni beklesin.</p><a class="dugme" href="#urunler">Ürünlere bak</a></div>`;
  };
  ciz(); k.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-i]'); if (b) sepet.adet(Number(b.dataset.i), Number(b.dataset.n)); }); return dinle(ciz);
}

const sade = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
function ara(k: HTMLElement) {
  k.innerHTML = `<label class="gizli" for="arag">Ürün ara</label><input id="arag" type="search" placeholder="Telefon, kulaklık, 12 kuvvet…" autocomplete="off" spellcheck="false" aria-controls="aral"><ul id="aral"></ul>`; const g = $<HTMLInputElement>('input', k), l = $('ul', k); let s = 0;
  const ciz = () => { const q = sade(g.value.trim()).split(/\s+/).filter(Boolean), puan = (u: (typeof K.urunler)[number]) => { const b = sade(`${u.ad} ${kategori(u.kategori).kisa} ${kategori(u.kategori).ad}`); return q.filter(p => b.includes(p)).length * 20 + u.kuvvet; }, r = K.urunler.filter(u => { const m = sade([u.ad, u.slogan, u.tanitim, kategori(u.kategori).ad, kategori(u.kategori).kisa, u.ruzgar, `${u.kuvvet} kuvvet`, beaufort[u.kuvvet], ...u.renkler.map(x => K.renkler[x].ad)].join(' ')); return q.every(p => m.includes(p)); }).sort((a, b) => puan(b) - puan(a)).slice(0, 6); s = 0;
    l.innerHTML = r.length ? r.map((u, i) => `<li><a href="#urun-${u.id}" class="${i ? '' : 'sec'}"><img src="${gorsel(u)}" alt="" width="1100" height="1100"><span><strong>${u.ad}</strong><small>${u.slogan}</small></span>${fiyatEl(u.id)}</a></li>`).join('') : `<li class="yok">Sonuç yok. “Telefon”, “saat” ya da bir rüzgâr adı dene.</li>`; fiyatlar(l); };
  g.addEventListener('input', ciz); g.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); kapat(); return; } const a = $$<HTMLAnchorElement>('a', l); if (!a.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); a[s].classList.remove('sec'); s = (s + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a[s].classList.add('sec'); a[s].scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter') { e.preventDefault(); a[s].click(); } });
  ciz(); g.focus();
}

function pusula(k: HTMLElement) {
  const r = [...new Set(K.urunler.map(u => u.ruzgar))].map(a => ({ a, l: K.urunler.filter(u => u.ruzgar === a) })).sort((x, y) => x.l[0].yon - y.l[0].yon), eski = B.ruzgar.ad, kutup = (d: number, u: number) => { const q = (d - 90) * Math.PI / 180; return [200 + Math.cos(q) * u, 200 + Math.sin(q) * u]; };
  k.innerHTML = `<svg viewBox="0 0 400 400" class="gul" aria-hidden="true"><circle cx="200" cy="200" r="150"/>${Array.from({ length: 72 }, (_, i) => { const [a, b] = kutup(i * 5, 150), [c, d] = kutup(i * 5, i % 9 ? 143 : 132); return `<path d="M${a} ${b}L${c} ${d}"/>`; }).join('')}${['K', 'D', 'G', 'B'].map((h, i) => { const [x, y] = kutup(i * 90, 114); return `<text x="${x}" y="${y}">${h}</text>`; }).join('')}
    ${r.map(({ a, l }) => { const [x, y] = kutup(l[0].yon, 172); return `<circle class="yer" data-r="${a}" cx="${x}" cy="${y}" r="6"/>`; }).join('')}<g class="ibre"><path class="ib1" d="M200 74 212 200H188z"/><path class="ib2" d="M200 300 212 200H188z"/><circle cx="200" cy="200" r="7"/></g></svg>
    <ul class="ruzgarlar">${r.map(({ a, l }) => `<li data-r="${a}" data-yon="${l[0].yon}" data-hava="${l[0].hava}"><h2>${a}</h2><p>${[...new Set(l.map(u => kategori(u.kategori).kisa))].join(', ')}</p><div>${l.map(u => `<a href="#urun-${u.id}">${u.ad}</a>`).join('')}</div></li>`).join('')}</ul>`;
  const ib = $('.ibre', k); let su = 0; const sec = (li: HTMLElement) => { let d = (Number(li.dataset.yon) - su) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; su += d; ib.style.transform = `rotate(${su}deg)`; ib.classList.toggle('salla', li.dataset.r === 'Meltem'); $$('.sec', k).forEach(e => e.classList.remove('sec')); li.classList.add('sec'); $(`.yer[data-r="${li.dataset.r}"]`, k).classList.add('sec'); B.ruzgar.hava(li.dataset.hava!); };
  $$('li', k).forEach(li => { li.addEventListener('pointerenter', () => sec(li)); li.addEventListener('focusin', () => sec(li)); }); sec($('li[data-r="Poyraz"]', k)); return () => B.ruzgar.hava(eski);
}

/** Açılış: harfler rüzgârla açılır, i’nin noktası uçar, perde akım çizgisi gibi sıyrılır. */
export function acilis() {
  let g = false; try { g = !!sessionStorage.getItem('esin.acilis'); sessionStorage.setItem('esin.acilis', '1'); } catch { /* */ } if (g || azaltilmis || (location.hash && location.hash !== '#')) return Promise.resolve();
  const p = document.createElement('div'); p.className = 'perde'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = `${logo}<span class="cizgiler">${Array.from({ length: 14 }, (_, i) => `<i style="--y:${(i * 37) % 100}%;--g:${.05 + ((i * 53) % 60) / 100}s;--u:${30 + ((i * 29) % 60)}vw"></i>`).join('')}</span>`; document.body.append(p);
  return new Promise<void>(b => { let s = false; const bit = () => { if (s) return; s = true; p.classList.add('git'); b(); setTimeout(() => p.remove(), 1000); }; setTimeout(bit, 1750); p.addEventListener('pointerdown', bit); addEventListener('keydown', bit, { once: true }); addEventListener('wheel', bit, { once: true, passive: true }); });
}
void bildir;
