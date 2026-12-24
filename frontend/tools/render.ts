/** Ürün görsellerini (webp) 3D modellerden üretir. Çalıştırma: tools/render.py */
import * as THREE from 'three';
import katalog from '../../data/catalog.json';
import type { Katalog } from '../src/types';
import { modelYap, durus, ortam } from '../src/models';
const K = katalog as unknown as Katalog;
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.setPixelRatio(1);
const env = ortam(r);
(window as any).ciz = (id: string, renkId: string, poz: 'ana' | 'yan' | 'arka', W: number, H: number) => {
  const u = K.urunler.find(x => x.id === id)!, s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 50);
  s.environment = env; const g = new THREE.DirectionalLight('#fff', 1.6); g.position.set(-3, 5, 4); s.add(g);
  const kok = new THREE.Group(); s.add(kok); let olcek = 1;
  if (poz === 'ana' && u.model.tip === 'telefon') {
    const a = modelYap(u, renkId, K.renkler[renkId]), b = modelYap(u, renkId, K.renkler[renkId]); olcek = a.olcek * 1.02;
    a.kok.rotation.set(0.1, Math.PI + 0.38, 0.1); a.kok.position.set(-0.33, 0.03, -0.25); b.kok.rotation.set(0.1, -0.4, 0.1); b.kok.position.set(0.3, -0.03, 0.25); kok.add(a.kok, b.kok);
  } else if (u.model.tip === 'katlanir' && poz === 'ana') {
    const a = modelYap(u, renkId, K.renkler[renkId]); a.katla!(0.22); a.kok.rotation.set(0.2, -0.36, 0.05); olcek = a.olcek; kok.add(a.kok);
  } else {
    const a = modelYap(u, renkId, K.renkler[renkId]); a.kok.rotation.set(...durus[u.model.tip][poz]); olcek = a.olcek; if (u.model.tip === 'katlanir' && poz === 'yan') a.katla!(0.5); kok.add(a.kok);
  }
  // görüntü alanına sığdır
  const kutu = new THREE.Box3().setFromObject(kok), m = kutu.getCenter(new THREE.Vector3()), b = kutu.getSize(new THREE.Vector3()); kok.position.sub(m);
  const uz = Math.max(b.y, b.x / (W / H)) * 1.08 / (2 * Math.tan(12 * Math.PI / 180)) + b.z * 0.35; cam.position.z = uz; void olcek;
  r.setSize(W, H); r.render(s, cam);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d')!.drawImage(r.domElement, 0, 0, W, H);
  return cv.toDataURL('image/webp', 0.86);
};
(window as any).hazir = Promise.all(['700 40px Anybody', '760 40px Anybody', '500 40px "Instrument Sans"'].map(f => document.fonts.load(f, 'aĞıçş12'))).then(() => K.urunler.map(u => ({ id: u.id, renkler: u.renkler })));
