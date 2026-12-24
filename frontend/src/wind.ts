import * as THREE from 'three';
import vert from './wind.glsl'; import frag from './wind-frag.glsl'; import gok from './sky.glsl';

export interface Hava { ust: string; alt: string; isik: string; cizgi: string; cizgi2: string; murekkep: string; yuzey: string; saydam: number; bulut: number; hiz: number; koyu?: boolean }
/** Her ürün ailesinin kendi havası var; sayfa ürünle birlikte hava değiştirir. */
export const havalar: Record<string, Hava> = {
  poyraz:  { ust: '#e4f0f1', alt: '#a9cbd2', isik: '#ffffff', cizgi: '#2f7282', cizgi2: '#0e2126', murekkep: '#0c2026', yuzey: '#f3f9f9', saydam: .62, bulut: .55, hiz: 1 },
  acik:    { ust: '#0f2c33', alt: '#081a1f', isik: '#1f5a66', cizgi: '#6fb6c0', cizgi2: '#ff7a45', murekkep: '#e6f3f4', yuzey: '#143640', saydam: .4, bulut: .6, hiz: .5, koyu: true },
  lodos:   { ust: '#f7c79a', alt: '#d2603f', isik: '#ffe9c4', cizgi: '#8c2c1a', cizgi2: '#fff1d6', murekkep: '#34100b', yuzey: '#fde3c8', saydam: .5, bulut: .6, hiz: .8 },
  imbat:   { ust: '#d3eedd', alt: '#6dbca6', isik: '#f6fff6', cizgi: '#1c6d5e', cizgi2: '#073a33', murekkep: '#06302a', yuzey: '#e9f7ee', saydam: .55, bulut: .5, hiz: .7 },
  karayel: { ust: '#46515f', alt: '#1a212b', isik: '#7d8b9b', cizgi: '#a9b9ca', cizgi2: '#ff7a45', murekkep: '#edf2f6', yuzey: '#343e4a', saydam: .42, bulut: .45, hiz: 1.5, koyu: true },
  yildiz:  { ust: '#1a2047', alt: '#080a1a', isik: '#3a448f', cizgi: '#8c93d9', cizgi2: '#f5c84b', murekkep: '#eceefb', yuzey: '#1f2650', saydam: .4, bulut: .5, hiz: .45, koyu: true },
  meltem:  { ust: '#f8e3e6', alt: '#e2a9b8', isik: '#fffafa', cizgi: '#a24d68', cizgi2: '#5b1c35', murekkep: '#3b1123', yuzey: '#fdf1f2', saydam: .42, bulut: .6, hiz: .4 },
  samyeli: { ust: '#f3dfa9', alt: '#cf9a45', isik: '#fff7dc', cizgi: '#87551a', cizgi2: '#46290a', murekkep: '#2f1c06', yuzey: '#fbedc8', saydam: .5, bulut: .55, hiz: .6 },
  sakin:   { ust: '#f1f5f4', alt: '#d8e3e4', isik: '#ffffff', cizgi: '#6d9aa3', cizgi2: '#2f7282', murekkep: '#0c2026', yuzey: '#ffffff', saydam: .28, bulut: .4, hiz: .3 },
};

const SEG = 40;
export class Ruzgar {
  private r?: THREE.WebGLRenderer; private s = new THREE.Scene(); private k = new THREE.Camera();
  private gokMat!: THREE.ShaderMaterial; private mat!: THREE.ShaderMaterial;
  private hedef = { ...havalar.poyraz }; private gecis = 1; private bas: Record<string, THREE.Color> = {}; private simdi: Record<string, THREE.Color> = {};
  private saydam = .6; private bulut = .5; private hiz = 1; faz = 0; zaman = 0;
  ad = ''; kuvvet = 1; soluk = 1; private so = 1; engel = new THREE.Vector2(); yaricap = .4; aci = 0; private e = new THREE.Vector2(); private y = .001; private a = 0; private fare = new THREE.Vector2(9, 9); private fareHedef = new THREE.Vector2(9, 9); private fareGuc = 0;
  canli = false;

  constructor(public tuval: HTMLCanvasElement, private azalt: boolean) {
    try { this.r = new THREE.WebGLRenderer({ canvas: tuval, antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch { return; }
    this.canli = true; this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.autoClear = false;
    const dar = innerWidth < 760, N = dar ? 200 : 460;
    const renk = (h: string) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);
    for (const a of ['ust', 'alt', 'isik', 'cizgi', 'cizgi2'] as const) { this.simdi[a] = renk(this.hedef[a]); this.bas[a] = this.simdi[a].clone(); }
    const oran = { value: 1 }, engel = { value: this.e }, zaman = { value: 0 };
    this.gokMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fragmentShader: gok, vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
      uniforms: { uUst: { value: this.simdi.ust }, uAlt: { value: this.simdi.alt }, uIsik: { value: this.simdi.isik }, uEngel: engel, uOran: oran, uZaman: zaman, uBulut: { value: .5 } } });
    const g0 = new THREE.PlaneGeometry(2, 2), m0 = new THREE.Mesh(g0, this.gokMat); m0.frustumCulled = false; m0.renderOrder = 0; this.s.add(m0);
    const g = new THREE.InstancedBufferGeometry(), v: number[] = [], ix: number[] = [], t: number[] = [];
    for (let i = 0; i <= SEG; i++) { v.push(i / SEG, -1, i / SEG, 1); if (i < SEG) { const b = i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    for (let i = 0; i < N; i++) t.push(Math.random(), ((i + Math.random()) / N * 2 - 1) * 2.3, Math.random(), Math.random());
    g.setAttribute('serit', new THREE.Float32BufferAttribute(v, 2)); g.setAttribute('position', new THREE.Float32BufferAttribute(new Array((SEG + 1) * 6).fill(0), 3));
    g.setAttribute('tohum', new THREE.InstancedBufferAttribute(new Float32Array(t), 4)); g.setIndex(ix); g.instanceCount = N;
    this.mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uFaz: { value: 0 }, uOran: oran, uYaricap: { value: .4 }, uTitre: { value: .03 }, uBoy: { value: .9 }, uKalin: { value: .0022 }, uZaman: zaman, uYon: { value: new THREE.Vector2(1, 0) }, uEngel: engel, uFare: { value: this.fare }, uFareGuc: { value: 0 }, uCizgi: { value: this.simdi.cizgi }, uCizgi2: { value: this.simdi.cizgi2 }, uSaydam: { value: .6 } } });
    const m = new THREE.Mesh(g, this.mat); m.frustumCulled = false; m.renderOrder = 1; this.s.add(m);
    addEventListener('pointermove', o => { this.fareHedef.set((o.clientX / innerWidth * 2 - 1) * innerWidth / innerHeight, 1 - o.clientY / innerHeight * 2); if (this.fare.x > 8) this.fare.copy(this.fareHedef); this.fareGuc = .16; }, { passive: true });
    this.boyut(); addEventListener('resize', () => this.boyut());
  }
  boyut() { this.r?.setPixelRatio(Math.min(devicePixelRatio, 1.5)); this.r?.setSize(innerWidth, innerHeight, false); }

  /** Havayı değiştirir: gökyüzü, çizgiler ve sayfanın mürekkep rengi birlikte geçer. */
  hava(ad: string, aninda = false) {
    if (ad === this.ad || !havalar[ad]) return; this.ad = ad; const h = havalar[ad]; this.hedef = { ...h };
    const k = document.documentElement; k.dataset.hava = ad; k.classList.toggle('koyu', !!h.koyu);
    k.style.setProperty('--murekkep', h.murekkep); k.style.setProperty('--yuzey', h.yuzey); k.style.setProperty('--zemin', h.ust); k.style.setProperty('--zemin2', h.alt);
    for (const a in this.simdi) this.bas[a].copy(this.simdi[a]); this.gecis = aninda ? 1 : 0;
    if (aninda) for (const a in this.simdi) this.simdi[a].setStyle((h as any)[a], THREE.LinearSRGBColorSpace);
  }
  ciz(dt: number) {
    if (!this.r) return; const y = (h: number) => 1 - Math.exp(-dt * h);
    if (this.gecis < 1) { this.gecis = Math.min(1, this.gecis + dt / .9); const t = 1 - (1 - this.gecis) ** 3, c = new THREE.Color(); for (const a in this.simdi) this.simdi[a].copy(this.bas[a]).lerp(c.setStyle((this.hedef as any)[a], THREE.LinearSRGBColorSpace), t); }
    this.saydam += (this.hedef.saydam - this.saydam) * y(3); this.bulut += (this.hedef.bulut - this.bulut) * y(3); this.hiz += (this.hedef.hiz * this.kuvvet - this.hiz) * y(2.5);
    this.e.lerp(this.engel, y(6)); this.y += (Math.max(this.yaricap, .001) - this.y) * y(4);
    let d = this.aci - this.a; d = Math.atan2(Math.sin(d), Math.cos(d)); this.a += d * y(2);
    this.fare.lerp(this.fareHedef, y(8)); this.fareGuc *= Math.exp(-dt * .8);
    const dur = this.azalt ? 0 : 1; this.faz += dt * .085 * this.hiz * dur; this.zaman += dt * (.4 + .6 * this.hiz) * dur;
    const u = this.mat.uniforms; u.uFaz.value = this.faz + 3; u.uOran.value = innerWidth / innerHeight; u.uZaman.value = this.zaman; u.uYaricap.value = this.y;
    (u.uYon.value as THREE.Vector2).set(Math.cos(this.a), Math.sin(this.a)); u.uFareGuc.value = this.fareGuc; this.so += (this.soluk - this.so) * y(4); u.uSaydam.value = this.saydam * this.so; u.uBoy.value = .55 + .35 * Math.min(this.hiz, 3); u.uTitre.value = .012 + .012 * Math.min(this.hiz, 3); u.uKalin.value = 2.1 / innerHeight;
    this.gokMat.uniforms.uBulut.value = this.bulut; this.r.render(this.s, this.k);
  }
}
