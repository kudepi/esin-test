/** Bütün ürünler ölçüden üretilir; hazır model dosyası yoktur. */
import * as THREE from 'three';
import type { Renk, Urun } from './types';
import { ekran } from './art';

const { PI } = Math;
type Koseler = [number, number, number, number]; // sol-üst, sağ-üst, sağ-alt, sol-alt

function yuvarlak(w: number, h: number, r: number | Koseler, yol: THREE.Shape | THREE.Path = new THREE.Shape()) {
  const [a, b, c, d] = (typeof r === 'number' ? [r, r, r, r] : r).map(v => Math.max(v, 0.0005)), x = w / 2, y = h / 2;
  yol.moveTo(-x + a, y); yol.lineTo(x - b, y); yol.absarc(x - b, y - b, b, PI / 2, 0, true);
  yol.lineTo(x, -y + c); yol.absarc(x - c, -y + c, c, 0, -PI / 2, true);
  yol.lineTo(-x + d, -y); yol.absarc(-x + d, -y + d, d, -PI / 2, -PI, true);
  yol.lineTo(-x, y - a); yol.absarc(-x + a, y - a, a, PI, PI / 2, true);
  return yol as THREE.Shape;
}
const kucult = (r: number | Koseler, b: number) => (typeof r === 'number' ? Math.max(r - b, 0.001) : r.map(v => Math.max(v - b, 0.001)) as Koseler);

function levha(w: number, h: number, d: number, r: number | Koseler, pah: number, mat: THREE.Material, delik = 0) {
  const s = yuvarlak(w - 2 * pah, h - 2 * pah, kucult(r, pah));
  if (delik) s.holes.push(yuvarlak(w - 2 * delik, h - 2 * delik, kucult(r, delik), new THREE.Path()));
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(d - 2 * pah, 0.0005), bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelSegments: 5, curveSegments: 20 });
  g.translate(0, 0, -d / 2 + pah);
  return new THREE.Mesh(g, mat);
}
function duzlem(w: number, h: number, r: number | Koseler, mat: THREE.Material) {
  const g = new THREE.ShapeGeometry(yuvarlak(w, h, r), 20), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return new THREE.Mesh(g, mat);
}
const yer = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
const silindir = (r: number, d: number, mat: THREE.Material, r2 = r, seg = 56) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, d, seg), mat); m.rotation.x = PI / 2; return m; };
const halka = (r: number, t: number, mat: THREE.Material) => new THREE.Mesh(new THREE.TorusGeometry(r, t, 14, 64), mat);

function malzemeler(r: Renk, mat = false) {
  const govde = new THREE.Color(r.govde);
  return {
    metal: new THREE.MeshStandardMaterial({ color: r.cerceve, metalness: 0.95, roughness: 0.3 }),
    govdeMetal: new THREE.MeshStandardMaterial({ color: govde.clone().lerp(new THREE.Color(r.cerceve), 0.25), metalness: 0.75, roughness: 0.42 }),
    sirt: new THREE.MeshPhysicalMaterial({ color: govde, metalness: 0.1, roughness: mat ? 0.62 : 0.34, clearcoat: mat ? 0.1 : 0.7, clearcoatRoughness: 0.3 }),
    ada: new THREE.MeshPhysicalMaterial({ color: govde.clone().multiplyScalar(0.82), metalness: 0.35, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 }),
    yumusak: new THREE.MeshStandardMaterial({ color: govde, roughness: 0.85 }),
    siyah: new THREE.MeshPhysicalMaterial({ color: '#06090b', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
    koyu: new THREE.MeshStandardMaterial({ color: '#14191d', roughness: 0.55, metalness: 0.4 }),
    ikaz: new THREE.MeshStandardMaterial({ color: '#ff5a1f', roughness: 0.4 }),
  };
}
type M = ReturnType<typeof malzemeler>;
const ekranMat = (t: THREE.Texture, guc = 0.92, mat = false) => new THREE.MeshPhysicalMaterial({
  color: '#000', emissive: '#fff', emissiveMap: t, emissiveIntensity: guc, roughness: mat ? 0.5 : 0.09, clearcoat: mat ? 0 : 1, clearcoatRoughness: 0.04, reflectivity: mat ? 0.2 : 0.45,
});

function mercek(r: number, m: M) {
  const g = new THREE.Group();
  g.add(yer(silindir(r, 0.03, m.metal), 0, 0, 0.012), yer(halka(r * 0.97, r * 0.05, m.metal), 0, 0, 0.027));
  g.add(yer(silindir(r * 0.88, 0.032, m.siyah), 0, 0, 0.0125));
  [0.68, 0.5, 0.34].forEach((k, i) => g.add(yer(halka(r * k, r * 0.022, new THREE.MeshStandardMaterial({ color: ['#2a3338', '#1b2226', '#37444a'][i], metalness: 0.9, roughness: 0.25 })), 0, 0, 0.0285)));
  const cam = new THREE.Mesh(new THREE.SphereGeometry(r * 0.31, 32, 16, 0, PI * 2, 0, PI / 2), new THREE.MeshPhysicalMaterial({ color: '#0d2430', metalness: 0.4, roughness: 0.03, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.7 }));
  cam.rotation.x = PI / 2; cam.scale.z = 1; cam.scale.y = 0.35; g.add(yer(cam, 0, 0, 0.027));
  return g;
}
/** 45 derecelik kamera hattı: markanın imzası. +z yönüne bakar. */
function kameraHatti(n: number, r: number, m: M, aci = PI / 4) {
  const g = new THREE.Group(), adim = r * 2.45, boy = adim * (n - 1) + r * 2.7;
  g.add(yer(levha(boy, r * 2.7, 0.034, r * 1.35, 0.012, m.ada), 0, 0, 0.012));
  for (let i = 0; i < n; i++) g.add(yer(mercek(r, m), (i - (n - 1) / 2) * adim, 0, 0.026));
  g.rotation.z = aci; return g;
}

export interface Hazir { kok: THREE.Group; olcek: number; /** dar ekranda sığması gereken genişlik */ en?: number; acil?: (t: number) => void; katla?: (t: number) => void; noktalar?: Record<string, THREE.Object3D> }

function telefon(u: Urun, renkId: string, renk: Renk): Hazir {
  const { w = 0.78, h = 1.64, d = 0.08, mercek: n = 3, mat } = u.model, r = w * 0.17, m = malzemeler(renk, mat), kok = new THREE.Group();
  const katman: Record<string, THREE.Group> = {};
  const kat = (ad: string) => { const g = new THREE.Group(); katman[ad] = g; kok.add(g); return g; };
  kat('cerceve').add(levha(w, h, d, r, d * 0.36, m.metal, 0.03));
  // yan tuşlar
  katman.cerceve.add(yer(levha(0.012, 0.2, 0.03, 0.005, 0.003, m.metal), w / 2 + 0.003, h * 0.14), yer(levha(0.012, 0.11, 0.03, 0.005, 0.003, m.ikaz), w / 2 + 0.003, h * 0.27));
  const e = kat('ekran');
  e.add(yer(levha(w - 0.022, h - 0.022, 0.014, r - 0.01, 0.006, m.siyah), 0, 0, d / 2 - 0.005));
  e.add(yer(duzlem(w - 0.052, h - 0.052, r - 0.026, ekranMat(ekran('telefon', renkId, renk, w / h))), 0, 0, d / 2 + 0.0025));
  const cam = kat('cam'); cam.visible = false;
  cam.add(yer(levha(w - 0.022, h - 0.022, 0.012, r - 0.01, 0.005, new THREE.MeshPhysicalMaterial({ color: '#d9f0f2', transparent: true, opacity: 0.22, roughness: 0.02, clearcoat: 1, metalness: 0.1 })), 0, 0, d / 2));
  const s = kat('sirt'); s.add(yer(levha(w - 0.018, h - 0.018, 0.016, r - 0.009, 0.007, m.sirt), 0, 0, -d / 2 + 0.004));
  // arkadaki küçük esin noktası
  const nokta = silindir(0.017, 0.004, m.ikaz); s.add(yer(nokta, 0, -h * 0.37, -d / 2 - 0.005));
  const k = kat('kamera'), rr = w * 0.098, hat = kameraHatti(n, rr, m, PI / 4), kol = new THREE.Group();
  kol.rotation.y = PI; const ac = (rr * 2.45 * (n - 1) + rr * 2.7) / 2 * 0.707 + rr * 0.45;
  kol.position.set(w / 2 - ac - 0.045, h / 2 - ac - 0.045, -d / 2 - 0.002); kol.add(hat); k.add(kol);
  const flas = silindir(rr * 0.3, 0.008, new THREE.MeshStandardMaterial({ color: '#fff6df', emissive: '#ffe9b8', emissiveIntensity: 0.25, roughness: 0.4 }));
  k.add(yer(flas, w / 2 - ac * 2 + 0.05, h / 2 - ac * 2 + 0.03, -d / 2 - 0.004));

  if (u.id !== 'poyraz-12') return { kok, olcek: h };
  // iç parçalar yalnızca açılma sahnesinde görünür
  const kart = kat('kart'), pil = kat('pil'), bobin = kat('bobin');
  const pcb = new THREE.MeshStandardMaterial({ color: '#123c3a', roughness: 0.5, metalness: 0.2 }), altin = new THREE.MeshStandardMaterial({ color: '#d9a94e', metalness: 1, roughness: 0.3 });
  kart.add(yer(levha(w * 0.86, h * 0.3, 0.014, 0.03, 0.003, pcb), 0, h * 0.31));
  ([[-0.17, 0.52, 0.2, 0.2], [0.08, 0.6, 0.13, 0.1], [0.1, 0.43, 0.1, 0.12], [-0.2, 0.7, 0.12, 0.07], [0.22, 0.4, 0.07, 0.07], [0.23, 0.66, 0.08, 0.14]] as const).forEach(([x, y, a, b], i) =>
    kart.add(yer(levha(a, b, 0.022, 0.008, 0.003, i ? m.koyu : new THREE.MeshStandardMaterial({ color: '#c9d2d4', metalness: 1, roughness: 0.22 })), x, y, 0.016)));
  const pim = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.016, 0.004), altin, 60), mt = new THREE.Matrix4();
  for (let i = 0; i < 60; i++) pim.setMatrixAt(i, mt.makeTranslation(-0.3 + (i % 30) * 0.0205, i < 30 ? 0.29 : 0.725, 0.009));
  kart.add(pim); kart.add(yer(levha(w * 0.8, 0.1, 0.014, 0.02, 0.003, pcb), 0, -h * 0.42));
  const pt = document.createElement('canvas'); pt.width = 512; pt.height = 760; const pc = pt.getContext('2d')!;
  pc.fillStyle = '#1b2226'; pc.fillRect(0, 0, 512, 760); pc.fillStyle = '#ff5a1f'; pc.fillRect(0, 0, 512, 90);
  pc.fillStyle = '#e8eef0'; pc.font = '760 118px Anybody, sans-serif'; pc.fillText('5.600', 40, 660); pc.font = '500 44px "Instrument Sans", sans-serif'; pc.fillText('mAh, silikon-karbon', 44, 715);
  const ptx = new THREE.CanvasTexture(pt); ptx.colorSpace = THREE.SRGBColorSpace; ptx.anisotropy = 8;
  pil.add(yer(levha(w * 0.82, h * 0.5, 0.036, 0.03, 0.01, m.koyu), 0, -h * 0.12), yer(duzlem(w * 0.79, h * 0.48, 0.025, new THREE.MeshStandardMaterial({ map: ptx, roughness: 0.45, metalness: 0.2 })), 0, -h * 0.12, 0.0185));
  const bakir = new THREE.MeshStandardMaterial({ color: '#c97a45', metalness: 1, roughness: 0.28 });
  bobin.add(yer(levha(0.56, 0.56, 0.006, 0.28, 0.002, m.koyu), 0, -h * 0.12, 0));
  for (let i = 0; i < 9; i++) bobin.add(yer(halka(0.14 + i * 0.0145, 0.005, bakir), 0, -h * 0.12, 0.005));
  const ic = [kart, pil, bobin]; ic.forEach(g => { g.visible = false; });
  const z: Record<string, number> = { cam: 0.98, ekran: 0.7, cerceve: 0.36, kart: 0.1, pil: -0.1, bobin: -0.34, sirt: -0.6, kamera: -0.78 };
  const noktalar: Record<string, THREE.Object3D> = {};
  const isaret = (ad: string, g: THREE.Object3D, x: number, y: number, zz = 0) => { const o = new THREE.Object3D(); o.position.set(x, y, zz); g.add(o); noktalar[ad] = o; };
  isaret('ekran', e, -w * 0.3, h * 0.32, d / 2); isaret('islemci', kart, -0.17, 0.52, 0.03); isaret('pil', pil, 0.2, -h * 0.26, 0.02); isaret('kamera', k, w / 2 - ac, h / 2 - ac, -d / 2);
  return {
    kok, olcek: h, noktalar,
    acil(t) {
      const a = t > 0.002; cam.visible = a; ic.forEach(g => { g.visible = a; });
      for (const [ad, g] of Object.entries(katman)) g.position.z = (z[ad] ?? 0) * t;
    },
  };
}

function katlanir(u: Urun, renkId: string, renk: Renk): Hazir {
  const { w = 1.5, h = 1.56, d = 0.05 } = u.model, m = malzemeler(renk), y = w / 2, r = 0.12, kok = new THREE.Group(), ic = new THREE.Group(); kok.add(ic);
  const t = ekran('katlanir', renkId, renk, w / h), e = ekranMat(t, 0.95); e.clearcoat = 0.35; e.reflectivity = 0.2; e.roughness = 0.3; e.specularIntensity = 0.4;
  const yarim = (yon: 1 | -1) => {
    const g = new THREE.Group(), ks: Koseler = yon < 0 ? [r, 0.012, 0.012, r] : [0.012, r, r, 0.012], ic2: Koseler = ks.map(v => Math.max(v - 0.028, 0.0005)) as Koseler;
    const p = new THREE.Group(); p.position.set(yon * y / 2, 0, -d / 2); g.add(p);
    p.add(levha(y - 0.006, h, d, ks, 0.016, m.metal));
    p.add(yer(levha(y - 0.03, h - 0.024, 0.01, ic2.map((v, i) => v + (ks[i] > 0.05 ? 0.016 : 0)) as Koseler, 0.004, m.sirt), -yon * 0.002, 0, -d / 2 - 0.001));
    const ek = duzlem(y - 0.018, h - 0.046, ic2, e), uv = ek.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (yon > 0 ? 0.5 : 0));
    p.add(yer(ek, -yon * 0.008, 0, d / 2 + 0.0015)); return { g, p };
  };
  const sol = yarim(-1), sag = yarim(1); ic.add(sol.g, sag.g);
  // dış ekran sol yarının arkasında, kamera sağ yarının arkasında
  const dis = duzlem(y - 0.055, h - 0.05, [0.012, r - 0.03, r - 0.03, 0.012], ekranMat(ekran('kapak', renkId, renk, (y - 0.055) / (h - 0.05))));
  dis.rotation.y = PI; sol.p.add(yer(dis, 0.004, 0, -d / 2 - 0.0075));
  const kol = new THREE.Group(); kol.rotation.y = PI; kol.position.set(y / 2 - 0.27, h / 2 - 0.27, -d / 2 - 0.004); kol.add(kameraHatti(3, 0.066, m, PI / 4)); sag.p.add(kol);
  const mentese = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.62, d * 0.62, h - 0.01, 32), m.metal); ic.add(yer(mentese, 0, 0, -d * 0.86));
  return { kok, olcek: h * 1.12, katla(k) { const a = k * PI / 2; sol.g.rotation.y = a; sag.g.rotation.y = -a; ic.position.z = -Math.sin(a) * y * 0.45; } };
}

function tablet(u: Urun, renkId: string, renk: Renk): Hazir {
  const { w = 1.6, h = 2.2, d = 0.06, kalem } = u.model, m = malzemeler(renk, true), kok = new THREE.Group(), r = 0.13;
  kok.add(levha(w, h, d, r, d * 0.34, m.govdeMetal), yer(levha(w - 0.03, h - 0.03, 0.01, r - 0.013, 0.004, m.siyah), 0, 0, d / 2 - 0.002));
  kok.add(yer(duzlem(w - 0.11, h - 0.11, r - 0.05, ekranMat(ekran('tablet', renkId, renk, w / h), 0.92, u.kuvvet > 9)), 0, 0, d / 2 + 0.0035));
  const kol = new THREE.Group(); kol.rotation.y = PI; kol.position.set(w / 2 - 0.24, h / 2 - 0.24, -d / 2 - 0.002); kol.add(kameraHatti(kalem ? 2 : 1, 0.07, m)); kok.add(kol);
  if (kalem) {
    const p = new THREE.Group(), beyaz = new THREE.MeshPhysicalMaterial({ color: '#f1f0ec', roughness: 0.4, clearcoat: 0.4 });
    p.add(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.5, 32), beyaz), yer(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.006, 0.15, 32), beyaz), 0, -0.825), yer(new THREE.Mesh(new THREE.CylinderGeometry(0.0385, 0.0385, 0.03, 32), m.ikaz), 0, 0.66), yer(new THREE.Mesh(new THREE.SphereGeometry(0.038, 24, 12), beyaz), 0, 0.75));
    kok.add(yer(p, w / 2 + 0.06, 0.05, 0.01));
  }
  return { kok, olcek: h * 1.04 };
}

function bilgisayar(u: Urun, renkId: string, renk: Renk): Hazir {
  const { w = 2.9, h = 2, d = 0.07 } = u.model, m = malzemeler(renk, true), kok = new THREE.Group(), r = 0.1;
  const alt = levha(w, h, d, r, d * 0.4, m.govdeMetal); alt.rotation.x = -PI / 2; kok.add(alt);
  const ust = d / 2, tx = w * 0.86, tz = h * 0.42;
  const yuva = levha(tx + 0.03, tz + 0.03, 0.004, 0.04, 0.001, m.koyu); yuva.rotation.x = -PI / 2; kok.add(yer(yuva, 0, ust, -h * 0.17));
  const sira = [14, 14, 14, 13, 12], tus = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.014, 1), new THREE.MeshStandardMaterial({ color: '#1b2024', roughness: 0.7 }), 80), mt = new THREE.Matrix4(); let i = 0;
  sira.forEach((n, s) => { const g = tx / n, z = -h * 0.17 - tz / 2 + (s + 0.5) * tz / 6; for (let k = 0; k < n; k++) tus.setMatrixAt(i++, mt.makeScale(g * 0.88, 1, tz / 6 * 0.86).setPosition(-tx / 2 + (k + 0.5) * g, ust + 0.008, z)); });
  ([1, 1, 1, 1.3, 5.4, 1.3, 1, 1, 1] as number[]).reduce((x, g) => { const b = tx / 14, a = g * b; tus.setMatrixAt(i++, mt.makeScale(a - b * 0.12, 1, tz / 6 * 0.86).setPosition(x + a / 2, ust + 0.008, -h * 0.17 + tz / 2 - tz / 12)); return x + a; }, -tx / 2);
  tus.count = i; kok.add(tus);
  const esc = levha(tx / 14 * 0.88, tz / 6 * 0.86, 0.015, 0.006, 0.001, m.ikaz); esc.rotation.x = -PI / 2; kok.add(yer(esc, -tx / 2 + tx / 28, ust + 0.0092, -h * 0.17 - tz / 2 + tz / 12));
  const dok = levha(w * 0.36, h * 0.32, 0.004, 0.04, 0.001, m.metal); dok.rotation.x = -PI / 2; kok.add(yer(dok, 0, ust, h * 0.29));
  const kapak = new THREE.Group(); kapak.position.set(0, ust * 0.6, -h / 2 + 0.03); kok.add(kapak);
  const lh = h * 0.97, p = new THREE.Group(); p.position.set(0, lh / 2, 0); kapak.add(p);
  p.add(levha(w, lh, 0.036, r, 0.012, m.govdeMetal), yer(levha(w - 0.02, lh - 0.02, 0.006, r - 0.01, 0.002, m.siyah), 0, 0, 0.0175), yer(duzlem(w - 0.09, lh - 0.13, 0.04, ekranMat(ekran('bilgisayar', renkId, renk, (w - 0.09) / (lh - 0.13)))), 0, 0.02, 0.0215));
  const nk = silindir(0.05, 0.004, m.ikaz); p.add(yer(nk, 0, 0, -0.0195));
  const katla = (t: number) => { kapak.rotation.x = -0.32 + t * (PI / 2 + 0.3); }; katla(0); // 1: kapalı
  kok.children.forEach(o => { o.position.y -= 0.72; o.position.z += 0.25; });
  return { kok, olcek: w * 0.86, en: w * 1.12, katla };
}

function saat(u: Urun, renkId: string, renk: Renk): Hazir {
  const kalin = !!u.model.kalin, m = malzemeler(renk), kok = new THREE.Group(), R = 0.62, d = kalin ? 0.26 : 0.19;
  const metal = new THREE.MeshStandardMaterial({ color: kalin ? '#a9a59c' : renk.cerceve, metalness: 1, roughness: kalin ? 0.38 : 0.24 });
  const prof = [[0, -d / 2], [R * 0.8, -d / 2], [R * 0.97, -d * 0.3], [R, 0], [R, d * 0.28], [R * 0.95, d * 0.46], [R * 0.86, d / 2]].map(([a, b]) => new THREE.Vector2(a, b));
  const kasa = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), metal); kasa.rotation.x = PI / 2; kok.add(kasa);
  if (kalin) {
    const dis = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.05, d * 0.3), metal, 72), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), bir = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < 72; i++) { const a = i / 72 * PI * 2; dis.setMatrixAt(i, mt.compose(new THREE.Vector3(Math.cos(a) * R * 1.005, Math.sin(a) * R * 1.005, d * 0.26), q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), a + PI / 2), bir)); }
    kok.add(dis);
    const uc = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.075, 3), m.ikaz); kok.add(yer(uc, 0, R * 0.925, d / 2 - 0.004));
  }
  kok.add(yer(silindir(R * 0.87, 0.02, m.siyah), 0, 0, d / 2 - 0.006));
  const yuz = new THREE.Mesh(new THREE.CircleGeometry(R * 0.82, 72), ekranMat(ekran('saat', renkId, renk, 1), 1)); kok.add(yer(yuz, 0, 0, d / 2 + 0.0055));
  const tac = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.09, 28), metal); tac.rotation.z = PI / 2; kok.add(yer(tac, R + 0.05, 0, 0)); 
  const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 24), m.ikaz); tb.rotation.z = PI / 2; kok.add(yer(tb, R + 0.097, 0, 0));
  const kayis = new THREE.MeshStandardMaterial({ color: renk.govde, roughness: 0.78 }), L = 1.5;
  for (const s of [1, -1]) {
    const g = new THREE.BoxGeometry(1, L, 0.07, 10, 48, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = (p.getY(i) + L / 2) / L, yer01 = p.getX(i) * 2, en = THREE.MathUtils.lerp(0.74, 0.5, Math.min(1, v * 1.25)), son = v > 0.93 ? Math.sqrt(Math.max(0, 1 - ((v - 0.93) / 0.075) ** 2)) : 1;
      const a = Math.max(0, v - 0.05) * 2.0, Rr = 0.92, zk = p.getZ(i) * (1 - Math.abs(yer01) ** 4 * 0.45);
      p.setXYZ(i, p.getX(i) * en * son, (0.5 + Math.sin(a) * (Rr + zk)) * s, -Rr + Math.cos(a) * (Rr + zk) - 0.04);
    }
    if (s < 0) { const ix = g.index!; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } }
    g.computeVertexNormals(); kok.add(new THREE.Mesh(g, kayis));
  }
  return { kok, olcek: 2.35 };
}

function kulaklik(_: Urun, _r: string, renk: Renk): Hazir {
  const m = malzemeler(renk), kok = new THREE.Group();
  const kabuk = new THREE.MeshPhysicalMaterial({ color: renk.govde, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const cakil = (yy: number, boy: number) => { // çakıl taşı biçimli kutu
    const g = new THREE.SphereGeometry(1, 96, 48), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 2.6, k = (Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n) ** (-1 / n); x *= k; y *= k; z *= k; p.setXYZ(i, x * 0.74, yy > 0 ? Math.max(0, y) * boy : Math.min(0, y) * boy, z * 0.34); }
    g.computeVertexNormals(); return new THREE.Mesh(g, kabuk);
  };
  const alt = cakil(-1, 0.52); alt.position.y = -0.18; kok.add(alt);
  const agiz = new THREE.Mesh(new THREE.CircleGeometry(1, 64), m.koyu); agiz.scale.set(0.725, 0.325, 1); agiz.rotation.x = -PI / 2; kok.add(yer(agiz, 0, -0.178, 0));
  const ust = new THREE.Group(), k = cakil(1, 0.34); ust.add(yer(k, 0, 0, 0.3)); const ku = agiz.clone(); ku.rotation.x = PI / 2; ust.add(yer(ku, 0, 0.004, 0.3)); ust.position.set(0, -0.17, -0.3); ust.rotation.x = -1.2; kok.add(ust);
  kok.add(yer(silindir(0.025, 0.02, m.ikaz), 0, -0.36, 0.337));
  for (const s of [1, -1]) {
    const b = new THREE.Group(); // sapsız: yassı çakıl + çapraz dokunma çizgisi
    const bas = new THREE.Mesh(new THREE.SphereGeometry(0.25, 64, 40), kabuk); bas.scale.set(1.04, 0.92, 0.62); b.add(bas);
    const cizgi = levha(0.36, 0.13, 0.05, 0.065, 0.02, m.metal); cizgi.rotation.z = s * PI / 4; b.add(yer(cizgi, 0, 0, 0.135));
    b.add(yer(silindir(0.02, 0.012, m.ikaz), 0.085, s * 0.085, 0.162));
    const kanat = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 16, 40, PI * 0.9), new THREE.MeshStandardMaterial({ color: new THREE.Color(renk.govde).multiplyScalar(0.7), roughness: 0.8 })); kanat.rotation.z = 0.15; b.add(yer(kanat, 0, 0.13, -0.04));
    const uc = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.115, 0.15, 36), new THREE.MeshStandardMaterial({ color: '#394247', roughness: 0.75 })); uc.rotation.set(-1.35, 0, s * 0.5); b.add(yer(uc, -s * 0.07, -0.03, -0.2));
    b.position.set(s * 0.34, 0.3 + s * 0.07, 0.12); b.rotation.set(-0.1, s * 0.5, s * -0.1); kok.add(b);
  }
  kok.children.forEach(o => { o.position.y += 0.02; });
  return { kok, olcek: 1.65 };
}

function kulakustu(_: Urun, _r: string, renk: Renk): Hazir {
  const m = malzemeler(renk, true), kok = new THREE.Group(), kumas = new THREE.MeshStandardMaterial({ color: new THREE.Color(renk.govde).multiplyScalar(0.72), roughness: 0.96 });
  class Yay extends THREE.Curve<THREE.Vector3> { constructor(private a: number, private b: number, private u: number) { super(); } getPoint(t: number) { const q = PI * this.u + t * PI * (1 - 2 * this.u); return new THREE.Vector3(-Math.cos(q) * this.a, Math.sin(q) * this.b, 0); } }
  const bant = new THREE.Mesh(new THREE.TubeGeometry(new Yay(0.72, 0.86, 0.1), 96, 0.035, 20), m.metal); bant.scale.z = 2.1; kok.add(bant);
  const yas = new THREE.Mesh(new THREE.TubeGeometry(new Yay(0.69, 0.82, 0.24), 72, 0.055, 20), kumas); yas.scale.z = 2.1; kok.add(yas);
  for (const s of [1, -1]) {
    const c = new THREE.Group(); c.position.set(s * 0.7, -0.12, 0); c.rotation.z = s * 0.07; kok.add(c);
    c.add(yer(levha(0.05, 0.42, 0.1, 0.024, 0.01, m.metal), s * 0.02, 0.3, 0));
    const prof = [[0, 0.1], [0.24, 0.1], [0.34, 0.075], [0.39, 0.02], [0.39, -0.05], [0, -0.05]].map(([a, b]) => new THREE.Vector2(a, b));
    const kap = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), m.sirt); kap.rotation.z = -s * PI / 2; kap.scale.set(1.12, 1, 0.9); c.add(yer(kap, s * 0.05, 0, 0));
    const cizgi = levha(0.36, 0.075, 0.02, 0.037, 0.007, m.metal); cizgi.rotation.set(0, s * PI / 2, 0); const cg = new THREE.Group(); cg.add(cizgi); cg.rotation.x = -PI / 4; c.add(yer(cg, s * 0.152, 0, 0));
    const nk = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 12), m.ikaz); c.add(yer(nk, s * 0.163, 0.09, s * 0 + 0.09));
    const y = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.105, 24, 64), kumas); y.rotation.y = PI / 2; y.scale.set(0.9, 1.14, 0.85); c.add(yer(y, -s * 0.06, 0, 0));
  }
  kok.children.forEach(o => { o.position.y -= 0.16; });
  return { kok, olcek: 1.85 };
}

function tv(_: Urun, renkId: string, renk: Renk): Hazir {
  const m = malzemeler(renk, true), kok = new THREE.Group(), w = 3.2, h = 1.82;
  kok.add(yer(levha(w, h, 0.05, 0.03, 0.012, m.metal), 0, 0.22), yer(levha(w - 0.012, h - 0.012, 0.008, 0.024, 0.002, m.siyah), 0, 0.22, 0.0235), yer(duzlem(w - 0.05, h - 0.05, 0.012, ekranMat(ekran('tv', renkId, renk, w / h), 0.95, true)), 0, 0.22, 0.029));
  const taban = levha(1.5, 0.52, 0.035, 0.26, 0.012, m.govdeMetal); taban.rotation.x = -PI / 2; kok.add(yer(taban, 0, -0.95, 0));
  const ayak = levha(0.16, 0.62, 0.05, 0.03, 0.012, m.govdeMetal); ayak.rotation.z = -PI / 4 * 0.6; kok.add(yer(ayak, 0, -0.72, -0.03));
  return { kok, olcek: w * 0.8, en: w * 0.98 };
}

const uretici: Record<string, (u: Urun, id: string, r: Renk) => Hazir> = { telefon, katlanir, tablet, bilgisayar, saat, kulaklik, kulakustu, tv };
export const modelYap = (u: Urun, renkId: string, renk: Renk): Hazir => {
  const h = uretici[u.model.tip](u, renkId, renk);
  h.kok.traverse(o => { if (o instanceof THREE.Mesh) o.frustumCulled = false; }); return h;
};

/** Duruşlar: [x, y, z] dönüş. Ürün görselleri ve 3D görüntüleyici aynı açıyı kullanır. */
export const durus: Record<string, { ana: [number, number, number]; yan: [number, number, number]; arka: [number, number, number]; yakin?: number }> = {
  telefon: { ana: [0.12, -0.42, 0.1], yan: [0.35, 0.95, -0.3], arka: [0.15, PI + 0.5, -0.12] },
  katlanir: { ana: [0.18, -0.42, 0.04], yan: [0.3, 0.7, -0.1], arka: [0.1, PI + 0.45, -0.06] },
  tablet: { ana: [0.12, -0.5, 0.08], yan: [0.75, 0.5, -0.35], arka: [0.12, PI + 0.5, -0.08] },
  bilgisayar: { ana: [0.32, -0.55, 0], yan: [0.75, 0.6, 0], arka: [0.35, PI + 0.6, 0] },
  saat: { ana: [0.1, -0.5, 0.06], yan: [0.5, 0.85, -0.1], arka: [-0.55, -0.7, 0.2] },
  kulaklik: { ana: [0.22, -0.4, 0], yan: [0.5, 0.75, 0], arka: [0.05, 0.05, 0] },
  kulakustu: { ana: [0.08, -0.62, 0.04], yan: [0.15, 1.15, 0], arka: [0.05, -1.35, 0] },
  tv: { ana: [0.06, -0.42, 0], yan: [0.12, 0.75, 0], arka: [0.1, PI + 0.5, 0] },
};

export function ortam(renderer: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene(), kure = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){float t=p.y*.5+.5;vec3 c=mix(vec3(.12,.13,.14),vec3(.62,.68,.7),smoothstep(.15,.95,t));gl_FragColor=vec4(c,1.);}',
  })); s.add(kure);
  const isik = (w: number, h: number, g: number, x: number, y: number, z: number) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(g, g, g), side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); };
  isik(9, 5, 9, -4, 11, 5); isik(3, 14, 7, -13, 2, 3); isik(2.4, 13, 6, 13, 3, -2); isik(8, 1.4, 5, 5, 4, 13); isik(5, 9, 2.4, 3, 1, -14);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, 0.025).texture; pm.dispose(); return t;
}
