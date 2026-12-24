import Lenis from 'lenis';
import { B, type Sayfa } from './baglam';
import { Ruzgar } from './wind'; import { Sahne } from './stage';
import { K, azaltilmis, canliAyarla, kurDene, kiyas, urun } from './veri';
import { $, $$, fiyatlar } from './dom';
import { ac, acilis, basVeAlt, kapat } from './parcalar'; import { sesKare } from './ses';
import { anaSayfa } from './ana'; import { listeSayfasi } from './liste'; import { urunSayfasi } from './urun'; import { kiyasSayfasi } from './karsilastir'; import { D, odemeSayfasi } from './odeme';

// ---- Streamlit köprüsü: Python'dan gelen kur ve besleme buraya düşer ----
const gomulu = window.parent !== window; let streamlit = false, ilkRota = '';
const gonder = (type: string, v: object = {}) => window.parent.postMessage({ isStreamlitMessage: true, type, ...v }, '*');
if (gomulu) {
  addEventListener('message', e => {
    if (e.source !== window.parent || e.data?.type !== 'streamlit:render') return; const a = e.data.args ?? {}; if (a.canli) canliAyarla(a.canli);
    if (!streamlit) { streamlit = true; if (typeof a.sayfa === 'string' && /^[a-z0-9-]{1,40}$/.test(a.sayfa) && !location.hash) { ilkRota = a.sayfa; location.hash = a.sayfa; } }
  });
  gonder('streamlit:componentReady', { apiVersion: 1 }); gonder('streamlit:setFrameHeight', { height: Math.max(700, screen.availHeight) });
}

const fontlar = Promise.all(['760 40px Anybody', '500 40px "Instrument Sans"'].map(f => document.fonts.load(f, 'aĞıçş12'))).catch(() => []);
B.fare = { x: 0, y: 0 }; const fh = { x: 0, y: 0 };
addEventListener('pointermove', e => { fh.x = e.clientX / innerWidth * 2 - 1; fh.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
B.ruzgar = new Ruzgar($<HTMLCanvasElement>('#ruzgar'), azaltilmis); 
const lenis = azaltilmis ? null : new Lenis({ lerp: .115, prevent: (n: Element) => !!n.closest('dialog,.gecit-pencere') } as any);
B.kaydir = (h, a) => (lenis ? lenis.scrollTo(h as any, { immediate: a, force: true }) : typeof h === 'number' ? scrollTo(0, h) : h.scrollIntoView());
if (!B.ruzgar.canli) document.documentElement.classList.add('gl-yok');

let simdiki: Sayfa | null = null, temizle: (() => void) | void, ilk = true, eskiHash = '', konumlar = new Map<string, number>(), geri = false;
function coz(h: string): Sayfa {
  const [a, ...r] = h.split('-'), g = r.join('-');
  if (!h) return anaSayfa(); if (a === 'urunler') return listeSayfasi(K.kategoriler.some(k => k.id === g) ? g : undefined);
  if (a === 'urun') { const u = urun(g); if (u) return urunSayfasi(u, tikRenk); } if (h === 'karsilastir') return kiyasSayfasi(); if (h === 'odeme') return odemeSayfasi();
  return { ad: 'Sayfa bulunamadı, esin', hava: 'karayel', html: '<section class="yok-sayfa"><h1 class="baslik" data-es>Rüzgâr bu sayfayı alıp götürmüş.</h1><p>Adres değişmiş ya da hiç olmamış olabilir.</p><a class="dugme" href="#">Ana sayfaya dön</a></section>' };
}
let tikRenk: string | undefined, tikGorsel: HTMLElement | null = null;
document.addEventListener('click', e => { const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]'); if (!a) return; tikRenk = a.dataset.renk; tikGorsel = $('img', a); geri = false; if (a.getAttribute('href') === '#icerik') { e.preventDefault(); $('#icerik').focus(); } if (a.getAttribute('href') === '#sepet') { e.preventDefault(); setTimeout(() => ac('sepet'), 320); } if (a.getAttribute('href') === '#') { e.preventDefault(); if (eskiHash) location.hash = ''; else B.kaydir(0); } tiklandi = performance.now(); });
let tiklandi = 0; addEventListener('popstate', () => { geri = performance.now() - tiklandi > 400; });

function git() {
  const h = decodeURIComponent(location.hash.slice(1)); if (h === 'sepet') { ac('sepet'); return; } if (!ilk && h === eskiHash) return;
  konumlar.set(eskiHash, scrollY); eskiHash = h; const s = coz(h), m = $('#icerik'), g = tikGorsel, urunMu = h.startsWith('urun-'); tikGorsel = null;
  const kur = () => {
    temizle?.(); temizle = undefined; B.sahne.hepsiniSil(); simdiki = s; m.innerHTML = s.html; document.title = s.ad; document.body.dataset.sayfa = h.split('-')[0] || 'ana'; B.ruzgar.yaricap = .001; B.ruzgar.kuvvet = 1; B.ruzgar.soluk = h ? .6 : 1; B.ruzgar.hava(s.hava, ilk);
    const hedef = geri ? konumlar.get(h) ?? 0 : 0; lenis?.resize(); B.kaydir(hedef, true); scrollTo(0, hedef); temizle = s.kur?.(m); fiyatlar(m); tikRenk = undefined; s.kare?.(performance.now() / 1000, .016);
    $$('#ust nav a').forEach(a => { a.toggleAttribute('aria-current', a.getAttribute('href') === `#${h}`); }); if (!ilk) m.focus({ preventScroll: true });
  };
  const d = document as Document & { startViewTransition?: (f: () => void) => { finished: Promise<void>; ready: Promise<void> } };
  if (ilk || azaltilmis || !d.startViewTransition) { kur(); ilk = false; geri = false; return; }
  if (g && urunMu) g.style.viewTransitionName = 'urun-gorsel'; document.documentElement.dataset.gecis = geri ? 'geri' : 'ileri';
  const t = d.startViewTransition(() => { if (g) g.style.viewTransitionName = ''; kur(); const i = $('.urun-gorsel img'); if (i && g) i.style.viewTransitionName = 'urun-gorsel'; });
  t.ready.catch(() => { /* pencere boyutu değişti */ });
  t.finished.catch(() => {}).finally(() => { const i = $('.urun-gorsel img'); if (i) i.style.viewTransitionName = ''; delete document.documentElement.dataset.gecis; geri = false; });
}
addEventListener('hashchange', () => { if (!B.sahne) return; kapat(); git(); });

let once = performance.now(), hizY = 0, sonY = 0, es = 0;
function kare(simdi: number) {
  const dt = Math.min(.05, (simdi - once) / 1000), t = simdi / 1000; once = simdi; lenis?.raf(simdi);
  B.fare.x += (fh.x - B.fare.x) * .06; B.fare.y += (fh.y - B.fare.y) * .06;
  const v = Math.abs(scrollY - sonY) / Math.max(dt, .008) / innerHeight; sonY = scrollY; hizY += (Math.min(v, 4) - hizY) * .08;
  // başlıklar rüzgârla genişler: kaydırma hızı ve hafif esinti
  const e2 = azaltilmis ? 0 : Math.sin(t * .8) * 3 + Math.sin(t * 2.1) * 1.5 + hizY * 14; if (Math.abs(e2 - es) > .25) { es = e2; document.documentElement.style.setProperty('--esinti', es.toFixed(1)); }
  simdiki?.kare?.(t, dt); B.ruzgar.ciz(dt); B.sahne.ciz(t, dt); sesKare(B.ruzgar.kuvvet, t);
  document.documentElement.classList.toggle('kaydi', scrollY > 24); document.documentElement.classList.toggle('altta', $('#alt').getBoundingClientRect().top < 60); if (!dur) requestAnimationFrame(kare);
}
let dur = false;
(window as any).esin = { B, git, dur: (d: boolean) => { dur = d; if (!d) { once = performance.now(); requestAnimationFrame(kare); } }, adim: (ms: number) => { const t = once + ms, d = dur; dur = true; kare(t); dur = d; }, canliAyarla, kiyas };

// barındıran sayfa yenilenirse formda yazılanlar kaybolmasın
const sicak = (window as any).claude?.hot; sicak?.snapshot?.(() => ({ d: D })); sicak?.ready?.((s: any) => { if (s?.d) Object.assign(D, s.d); });

(async () => {
  basVeAlt(); const perde = acilis(); await fontlar; B.sahne = new Sahne($<HTMLCanvasElement>('#sahne'), K); git(); requestAnimationFrame(kare); document.documentElement.classList.add('hazir'); await perde; document.documentElement.classList.add('acildi');
  setTimeout(() => { if (!streamlit) void kurDene(); }, 1500);
})();
