import * as THREE from 'three';
import { B, type Sayfa } from './baglam';
import { $, $$, ara, aralik, fiyatEl, ilerleme, sinir, yumusak } from './dom';
import { K, azaltilmis, beaufort, gorsel, kategori, kurMetni, urun, yonAdi } from './veri';
import type { Yuva } from './stage';
import type { Hazir } from './models';

const P = urun('poyraz-12')!, L = urun('lodos-10')!;
const adimlar = [
  { n: 'ekran', b: '6,8 inç, 3.400 nit', m: 'Cam ve panel birbirine yapışık değil. Cam çatlarsa yalnızca camı değiştiriyoruz.' },
  { n: 'islemci', b: 'N4 Pro işlemci', m: 'Sekiz çekirdek, 16 GB bellek. Isıyı arkasındaki bakır yüzey gövdeye dağıtıyor.' },
  { n: 'pil', b: '5.600 mAh batarya', m: 'Silikon-karbon hücre. 34 saat video oynatıyor, 19 dakikada yarıya kadar doluyor.' },
  { n: 'kamera', b: 'Çapraz üçlü kamera', m: 'Ana, ultra geniş ve 5x telefoto 45 derecelik tek hatta. Parmağın hiçbirine denk gelmiyor.' },
];
const kat = [
  { b: 'Cebinde 6,3 inç', m: 'Kapalıyken alıştığın oranda bir telefon.' },
  { b: 'Masada kendi ayağında', m: 'Yarı açıkken üst ekran görüşmede, alt ekran notlarında.' },
  { b: 'Elinde 8,1 inç', m: 'Tam açıldığında küçük bir tablet, 231 gram.' },
];
const paneller = ['imbat-11', 'karayel-12', 'yildiz-9', 'meltem-3', 'samyeli-10'].map(i => urun(i)!);
const kuvvetHavasi = (f: number) => (f <= 3 ? 'meltem' : f <= 6 ? 'imbat' : f <= 9 ? 'poyraz' : 'karayel');

export function anaSayfa(): Sayfa {
  let y1: Yuva, y2: Yuva, on: Hazir, arka: Hazir, lod: Hazir, kok: HTMLElement, kuvvet = 5, kDeg = 1; let panelNo = -1, adimNo = -2, katNo = -1;
  const html = `
<section class="acilis" id="acilis">
  <div class="kat alt"><h1 class="dev bas" data-es><span>Poyraz</span> <span>12</span></h1></div>
  <div class="kat yuva" tabindex="0" role="img" aria-label="Poyraz 12, üç boyutlu model. Sürükleyerek çevirebilirsin."></div>
  <div class="kat on">
    <div class="acilis-metin"><p class="buyuk">${P.slogan}</p>
      <div class="satir"><a class="dugme" href="#urun-poyraz-12">Poyraz 12’yi incele</a><span class="fiyat-kutu">${fiyatEl(P.id)}<small>’den başlayan</small></span></div></div>
    <ol class="adimlar">${adimlar.map((a, i) => `<li data-i="${i}"><h2>${a.b}</h2><p>${a.m}</p></li>`).join('')}</ol>
    <svg class="isaret" aria-hidden="true"><path/><circle r="5"/></svg>
  </div>
</section>

<section class="kuvvet" aria-labelledby="kv">
  <div class="kv-sol"><h2 id="kv">Kaç kuvvet istiyorsun?</h2>
    <p>Model numaralarımız Beaufort ölçeğinden gelir. Sayı büyüdükçe rüzgâr sertleşir, ürün güçlenir.</p>
    <output class="kv-no" for="kvs" data-es>5</output>
    <label class="gizli" for="kvs">Rüzgâr kuvveti</label><input id="kvs" type="range" min="0" max="12" step="1" value="5">
    <div class="kv-olcek" aria-hidden="true">${beaufort.map((_, i) => `<i>${i}</i>`).join('')}</div></div>
  <div class="kv-sag"><p class="kv-ad" aria-live="polite"></p><ul class="kv-liste"></ul></div>
</section>

<section class="katlanan" id="katlanan">
  <div class="kat alt"><h2 class="dev tek" data-es>Lodos 10</h2></div>
  <div class="kat yuva2" role="img" aria-label="Lodos 10 açılıp kapanırken"></div>
  <div class="kat on">${kat.map(k => `<div class="kt"><h3>${k.b}</h3><p>${k.m}</p></div>`).join('')}
    <div class="kt-alt"><a class="dugme" href="#urun-lodos-10">Lodos 10’u incele</a><span class="fiyat-kutu">${fiyatEl(L.id)}<small>’den başlayan</small></span></div></div>
</section>

<section class="gecit" id="gecit" aria-label="Diğer ürünler"><div class="gecit-pencere"><div class="gecit-serit">
  ${paneller.map(u => `<article class="panel" data-hava="${u.hava}"><h2 data-es>${u.ruzgar}</h2>
    <a class="panel-gorsel" href="#urun-${u.id}" aria-label="${u.ad} ürün sayfası"><img src="${gorsel(u)}" alt="${u.ad}" width="1100" height="1100" loading="lazy" draggable="false"></a>
    <div class="panel-metin"><h3>${u.slogan}</h3><p>${u.ruzgar === 'Meltem' ? 'Gündüz denizden, gece karadan eser.' : `Rüzgârın kendisi ${yonAdi(u.yon)} eser.`} ${u.tanitim}</p>
    <div class="satir"><a class="dugme" href="#urun-${u.id}">${u.ad} modelini incele</a><span class="fiyat-kutu">${fiyatEl(u.id)}<small>’den başlayan</small></span></div></div></article>`).join('')}
</div></div></section>

<section class="kisa-kiyas" aria-labelledby="kk"><h2 id="kk">Üç Poyraz, üç farklı gün</h2>
  <div class="kk-izgara">${['poyraz-12', 'poyraz-8', 'poyraz-5'].map(i => urun(i)!).map(u => `<article><a href="#urun-${u.id}"><img src="${gorsel(u)}" alt="" width="1100" height="1100" loading="lazy"><h3>${u.ad}</h3></a><p>${u.slogan}</p>
    <dl>${kategori('telefon').ozellikler.filter(o => ['video', 'nit', 'gram'].includes(o.k)).map(o => `<div><dt>${o.ad}</dt><dd>${Number(u.spec[o.k]).toLocaleString('tr-TR')}${o.birim}</dd><i style="--p:${Number(u.spec[o.k]) / o.maks!}"></i></div>`).join('')}</dl>${fiyatEl(u.id)}</article>`).join('')}</div>
  <a class="dugme" href="#karsilastir">Bütün özellikleri karşılaştır</a><p class="kur-notu" data-kur>${kurMetni()}</p>
</section>`;

  const kvYaz = (n: number) => {
    kuvvet = n; const o = $<HTMLOutputElement>('.kv-no', kok); o.textContent = String(n); o.style.setProperty('--es', String(62 + n * 7)); $('#kvs', kok).style.setProperty('--p', String(n / 12));
    $$('.kv-olcek i', kok).forEach((e, i) => e.classList.toggle('sec', i === n));
    const es = K.urunler.filter(u => u.kuvvet === n), uz = Math.min(...K.urunler.map(u => Math.abs(u.kuvvet - n))), y = es.length ? es : K.urunler.filter(u => Math.abs(u.kuvvet - n) === uz).slice(0, 2);
    $('.kv-ad', kok).textContent = n === 0 ? 'Sakin. Bu havada telefona gerek yok; yine de en yakını burada.' : es.length ? `${n} kuvvet, ${beaufort[n].toLocaleLowerCase('tr')}` : `${n} kuvvet, ${beaufort[n].toLocaleLowerCase('tr')}. Bu güçte ürünümüz yok, en yakını:`;
    $('.kv-liste', kok).innerHTML = y.map((u, i) => `<li style="--i:${i}"><a href="#urun-${u.id}"><img src="${gorsel(u)}" alt="" width="1100" height="1100"><strong>${u.ad}</strong><span>${u.slogan}</span>${fiyatEl(u.id)}</a></li>`).join('');
    import('./dom').then(d => d.fiyatlar($('.kv-liste', kok))); kDeg = .2 + n / 12 * 3.2;
  };

  return {
    ad: 'esin mağaza', hava: 'poyraz', html,
    kur(k) {
      kok = k; const s = B.sahne;
      y1 = s.ekle($('.yuva', k), { surukle: true, sigdir: .8 }); y2 = s.ekle($('.yuva2', k), { sigdir: .74 });
      if (s.canli) {
        arka = s.model(y1, P, 'buz', { don: [0, 0, 0] }); on = s.model(y1, P, 'ikaz', { don: [0, 0, 0] });
        y1.hedefGoster = 0;
        y1.her = (y, t) => {
          y.hedefGoster = document.documentElement.classList.contains('acildi') ? 1 : 0;
          const p = ilerleme($('#acilis', k)), dar = innerWidth < 760, gir = yumusak(sinir(y.goster * 1.05)), uc = yumusak(aralik(p, .02, .17)), don = yumusak(aralik(p, .05, .22)), ac = yumusak(aralik(p, .2, .34)) * (1 - yumusak(aralik(p, .9, .985)));
          const sal = Math.sin(t * .9) * .03, top = yumusak(aralik(p, .9, 1)), ark = yumusak(aralik(p, .735, .81));
          // öndeki telefon rüzgâra kapılıp gider, arkadaki dönüp katmanlarına ayrılır
          on.kok.position.set(ara(dar ? .24 : .56, -3.4, uc * uc) + (1 - gir) * 2.4, (dar ? -.02 : -.36) + sal - uc * .9 + (1 - gir) * 1.4, .3 + uc * .7); on.kok.rotation.set(.1 + uc * 1.2, -.4 - uc * 2.4 + (1 - gir) * 2, .1 + sal + uc * 1.4); on.kok.visible = uc < .995;
          arka.kok.rotation.set(ara(.1, .2, don), ara(Math.PI + .38, Math.PI * 2 - (dar ? 1.12 : .92), don) - ark * 1.42 + top * .5 + (1 - gir) * -2, ara(.1, 0, don) + sal * (1 - don));
          arka.kok.position.set(ara(dar ? -.28 : -.1, dar ? 0 : .42, don) - (1 - gir) * 2.2, ara(dar ? .05 : -.27, dar ? .36 : 0, don) - sal, ara(-.25, 0, don));
          arka.acil!(ac * (dar ? .72 : 1)); arka.kok.scale.setScalar(ara(dar ? .8 : .96, dar ? .72 : .94, don)); on.kok.scale.setScalar(dar ? .8 : .96); y.kok.rotation.y += B.fare.x * .1; y.kok.rotation.x += B.fare.y * .05;
          if (ac > .5 && adimNo >= 0) { const g = arka.noktalar![adimlar[adimNo].n], q = s.izdusum(y, g), sv = $<SVGSVGElement>('.isaret', k), b = $<HTMLElement>(`.adimlar li[data-i="${adimNo}"] h2`, k).getBoundingClientRect(), kb = sv.getBoundingClientRect(); const x0 = dar ? b.left - kb.left + 8 : b.left - kb.left + Math.min(b.width, 330) + 16, y0 = dar ? b.top - kb.top - 12 : b.top - kb.top + b.height / 2;
            sv.style.opacity = String(aralik(ac, .6, 1)); $('path', sv as any).setAttribute('d', dar ? `M${x0} ${y0}V${Math.max(q.y, y0 - 50)}L${q.x} ${q.y}` : `M${x0} ${y0}H${Math.max(x0, q.x - Math.abs(q.y - y0))}L${q.x} ${q.y}`); $('circle', sv as any).setAttribute('transform', `translate(${q.x} ${q.y})`); }
          else $('.isaret', k).style.opacity = '0';
        };
        lod = s.model(y2, L, 'ikaz', { don: [0, 0, 0] }); lod.kok.rotation.order = 'YXZ';
        y2.her = (y, t) => {
          // kapalı telefon -> masada L duruşu -> tam açık tablet
          const p = ilerleme($('#katlanan', k)), dar = innerWidth < 760, o = yumusak(aralik(p, 0, .2)), m = yumusak(aralik(p, .27, .43)), f = yumusak(aralik(p, .6, .8)), masa = m * (1 - f), sal = Math.sin(t * .8) * .015;
          lod.katla!(ara(ara(.995, .47, m), 0, f)); const x = -Math.PI / 4 * masa + .1 * (1 - masa) + sal, yd = ara(ara(Math.PI / 2 + 2.6, Math.PI / 2 - .42, o), ara(-.55, -.2, f), m), z = Math.PI / 2 * masa - .03;
          lod.kok.rotation.set(x, yd, z); lod.kok.position.set(ara(.0, .12, f) * (dar ? 0 : 1), (dar ? .2 : 0) - masa * .28, -masa * .2); lod.kok.scale.setScalar(ara(1, 1.12, masa) * (dar ? .86 : 1)); y.kok.rotation.y += B.fare.x * .08; y.kok.rotation.x += masa * .36 + B.fare.y * .04;
        };
      } else { $('.yuva', k).innerHTML = `<img src="${gorsel(P)}" alt="">`; $('.yuva2', k).innerHTML = `<img src="${gorsel(L)}" alt="">`; }
      const r = $<HTMLInputElement>('#kvs', k); r.addEventListener('input', () => kvYaz(Number(r.value))); kvYaz(5);
      const pen = $('.gecit-pencere', k); if (innerWidth < 860 || azaltilmis) $('#gecit', k).classList.add('yerli'); void pen;
    },
    kare() {
      const g = (id: string) => $('#' + id, kok), H = innerHeight, r = B.ruzgar, b1 = g('acilis').getBoundingClientRect(), p1 = ilerleme(g('acilis')), b2 = g('katlanan').getBoundingClientRect(), b3 = g('gecit').getBoundingClientRect(), kv = $('.kuvvet', kok).getBoundingClientRect(), kk = $('.kisa-kiyas', kok).getBoundingClientRect();
      const orta = H * .55, oran = innerWidth / H; let hava = 'poyraz'; r.kuvvet = 1;
      // açılış
      const cik = aralik(p1, .02, .13); $('.acilis .alt', kok).style.cssText = `opacity:${1 - aralik(p1, .06, .16)};transform:translate3d(${-cik * 9}vw,0,0)`;
      const am = $('.acilis-metin', kok); am.style.opacity = String(1 - aralik(p1, .015, .08)); am.style.visibility = p1 > .085 ? 'hidden' : '';
      const yeni = p1 < .26 || p1 > .93 ? -1 : Math.min(3, Math.floor((p1 - .26) / .1675)); if (yeni !== adimNo) { adimNo = yeni; $$('.adimlar li', kok).forEach((e, i) => { e.classList.toggle('acik', i === yeni); e.classList.toggle('gecti', i < yeni); }); }
      if (b1.bottom > orta) { hava = p1 > .15 ? 'acik' : 'poyraz'; r.engel.set(p1 > .2 ? oran * .16 : 0, 0); r.yaricap = p1 > .2 ? .62 : ara(.52, .9, aralik(p1, 0, .2)); r.aci = Math.PI * 1.25 - aralik(p1, .05, .25) * .95; r.kuvvet = 1 + 2.6 * Math.sin(Math.PI * aralik(p1, 0, .2)); }
      else if (kv.bottom > orta) { hava = kuvvetHavasi(kuvvet); r.yaricap = .001; r.aci = Math.PI; r.kuvvet = kDeg; }
      else if (b2.bottom > orta) { hava = 'lodos'; const p2 = ilerleme(g('katlanan')); r.engel.set(0, 0); r.yaricap = ara(.3, .72, aralik(p2, .28, .78)); r.aci = Math.PI * .25; r.kuvvet = 1 + Math.sin(Math.PI * aralik(p2, .28, .78)) * 1.6; const n = p2 < .32 ? 0 : p2 < .68 ? 1 : 2; if (n !== katNo) { katNo = n; $$('.kt', kok).forEach((e, i) => e.classList.toggle('acik', i === n)); } }
      else if (b3.bottom > orta) {
        const yerli = g('gecit').classList.contains('yerli'), serit = $('.gecit-serit', kok), pen = $('.gecit-pencere', kok), p3 = yerli ? pen.scrollLeft / Math.max(1, pen.scrollWidth - pen.clientWidth) : ilerleme(g('gecit')), top = serit.scrollWidth - innerWidth;
        if (!yerli) serit.style.transform = `translate3d(${-p3 * top}px,0,0)`; const n = Math.round(p3 * (paneller.length - 1)); hava = paneller[n].hava;
        if (n !== panelNo) { panelNo = n; $$('.panel', kok).forEach((e, i) => e.classList.toggle('acik', i === n)); }
        if (!yerli) $$('.panel', kok).forEach(e => { const b = e.getBoundingClientRect(), q = (b.left + b.width / 2 - innerWidth / 2) / innerWidth; if (Math.abs(q) < 1.2) { $('h2', e).style.transform = `translate3d(${q * 32}vw,0,0)`; $('img', e).style.transform = `translate3d(${q * -10}vw,0,0) rotate(${q * -9}deg)`; } });
        r.engel.set(oran * .22, .05); r.yaricap = .55; r.aci = (90 - paneller[n].yon + 180) * Math.PI / 180;
      } else { hava = 'sakin'; r.yaricap = .001; r.aci = Math.PI * 1.25; }
      void kk; r.hava(hava); void THREE;
    },
  };
}
