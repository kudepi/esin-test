/** Ekran görselleri: bir güneşin çevresinden akan rüzgâr çizgileri. Hepsi kodla çizilir. */
import * as THREE from 'three';
import type { Renk } from './types';

const onbellek = new Map<string, THREE.CanvasTexture>();

function karma(n: number) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
function gurultu(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), h = (a: number, b: number) => karma(a + b * 57.3);
  return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v;
}

export function ruzgarResmi(c: CanvasRenderingContext2D, w: number, h: number, art: Renk['art'], tohum = 1, aci = 0.7, gy = 0.42) {
  const [c0, c1, c2, c3] = art;
  const g = c.createLinearGradient(0, 0, w * 0.35, h);
  g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const m = Math.min(w, h), ox = w * 0.6, oy = h * gy, r = m * 0.24, ca = Math.cos(aci), sa = Math.sin(aci);
  const sun = c.createLinearGradient(ox, oy - r, ox, oy + r);
  sun.addColorStop(0, c3); sun.addColorStop(1, c1);
  c.lineCap = 'round';
  const yaricap = Math.hypot(w, h) * 0.62;
  const N = 150;
  for (let i = 0; i < N; i++) {
    const y0 = ((i + 0.5) / N * 2 - 1) * yaricap * 0.95;
    const renk = [c0, c2, c0, c2, c1, c2][i % 6];
    c.strokeStyle = renk; c.globalAlpha = 0.3 + 0.55 * karma(i + tohum * 13);
    c.lineWidth = m * (0.0022 + 0.0075 * karma(i * 3.1 + tohum) ** 2);
    c.beginPath();
    for (let s = 0; s <= 90; s++) {
      const x = (s / 90 * 2 - 1) * yaricap;
      let y = y0 + (y0 >= 0 ? r : -r);
      for (let k = 0; k < 6; k++) { // silindir çevresinde potansiyel akış
        const q = x * x + y * y + 1e-3, f = y - r * r * y / q - y0, d = 1 - r * r * (x * x - y * y) / (q * q);
        y -= f / (Math.abs(d) < 0.12 ? 0.12 : d);
      }
      const iz = Math.max(0, x / yaricap) * Math.exp(-((y0 / (r * 1.5)) ** 2));
      y += (gurultu(x / m * 2.2 + tohum * 9, y0 / m * 2) - 0.5) * m * 0.1 + Math.sin(x / m * 9 + y0 / m * 3) * iz * m * 0.13;
      const px = ox + x * ca - y * sa, py = oy + x * sa + y * ca;
      s ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.stroke();
  }
  c.globalAlpha = 1; c.fillStyle = sun;
  c.beginPath(); c.arc(ox, oy, r * 0.93, 0, 7); c.fill();
}

const yazi = (px: number, w = 700) => `${w} ${px}px Anybody, sans-serif`;

export function ekran(tur: string, renkId: string, renk: Renk, oran: number): THREE.CanvasTexture {
  const anahtar = `${tur}:${renkId}`;
  const eski = onbellek.get(anahtar); if (eski) return eski;
  const uzun = tur === 'tv' ? 1600 : tur === 'saat' ? 640 : 1280;
  const w = Math.round(oran >= 1 ? uzun : uzun * oran), h = Math.round(oran >= 1 ? uzun / oran : uzun);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!;
  const [, , c2] = renk.art;
  if (tur === 'saat') saatYuzu(c, w, renk);
  else {
    ruzgarResmi(c, w, h, renk.art, tur.length + renkId.length, tur === 'bilgisayar' || tur === 'tv' ? 0.32 : 0.8, tur === 'telefon' || tur === 'kapak' ? 0.62 : 0.44);
    if (tur === 'telefon' || tur === 'kapak') {
      const parlak = new THREE.Color(renk.art[0]).getHSL({ h: 0, s: 0, l: 0 }).l > 0.5;
      c.fillStyle = parlak ? c2 : '#fff'; c.textAlign = 'left';
      c.font = yazi(w * 0.3, 760); c.fillText('10', w * 0.08, h * 0.17); c.fillText('08', w * 0.08, h * 0.17 + w * 0.27);
      c.font = `500 ${w * 0.052}px "Instrument Sans", sans-serif`;
      c.fillText('Çarşamba, 23 Aralık', w * 0.088, h * 0.17 + w * 0.38);
      c.fillText('Poyraz, 5 kuvvet', w * 0.088, h * 0.17 + w * 0.455);
      c.globalAlpha = 0.9; c.fillRect(w * 0.36, h * 0.978, w * 0.28, h * 0.0035); c.globalAlpha = 1;
      c.fillStyle = '#05080a'; c.beginPath(); c.arc(w / 2, w * 0.062, w * 0.024, 0, 7); c.fill();
    }
    if (tur === 'bilgisayar') {
      c.fillStyle = 'rgba(8,14,18,.55)'; c.beginPath(); c.roundRect(w * 0.31, h * 0.905, w * 0.38, h * 0.066, h * 0.02); c.fill();
      ['#ff5a1f', '#f5c84b', '#9cd0cf', '#dcebee', '#8fb9c4', '#c7344b', '#8a9250', '#8c93d9'].forEach((k, i) => {
        c.fillStyle = k; c.beginPath(); c.roundRect(w * (0.322 + i * 0.0455), h * 0.915, h * 0.046, h * 0.046, h * 0.012); c.fill();
      });
      c.fillStyle = 'rgba(8,14,18,.35)'; c.fillRect(0, 0, w, h * 0.032);
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  onbellek.set(anahtar, t); return t;
}

function saatYuzu(c: CanvasRenderingContext2D, s: number, renk: Renk) {
  const r = s / 2; c.save(); c.translate(r, r);
  c.fillStyle = '#04070a'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, r * 0.62, 0, 7); c.clip(); c.translate(-r * 0.62, -r * 0.62);
  ruzgarResmi(c, r * 1.24, r * 1.24, renk.art, 4, 0.6); c.restore();
  for (let i = 0; i < 60; i++) {
    c.save(); c.rotate(i * Math.PI / 30); c.fillStyle = i % 5 ? '#6d7a80' : '#fff';
    c.fillRect(-s * 0.003, -r * 0.93, s * (i % 5 ? 0.005 : 0.01), s * (i % 5 ? 0.03 : 0.055)); c.restore();
  }
  c.fillStyle = '#fff'; c.font = yazi(s * 0.085, 700); c.textAlign = 'center'; c.textBaseline = 'middle';
  ([['K', 0], ['D', 90], ['G', 180], ['B', 270]] as const).forEach(([t, a]) => { const q = (a - 90) * Math.PI / 180; c.fillText(t, Math.cos(q) * r * 0.735, Math.sin(q) * r * 0.735); });
  const kol = (a: number, u: number, g: number, k: string) => { c.save(); c.rotate(a); c.fillStyle = k; c.beginPath(); c.roundRect(-g / 2, -u, g, u + r * 0.1, g / 2); c.fill(); c.restore(); };
  kol(-0.98, r * 0.36, s * 0.026, '#fff'); kol(0.84, r * 0.54, s * 0.02, '#fff'); kol(2.6, r * 0.6, s * 0.008, '#ff5a1f');
  c.fillStyle = '#ff5a1f'; c.beginPath(); c.arc(0, 0, s * 0.02, 0, 7); c.fill(); c.restore();
}
