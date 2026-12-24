/** Tek 3D tuval, çok sahne: her [yuva] ekrandaki bir kutuya bağlıdır ve orada çizilir. */
import * as THREE from 'three';
import { modelYap, ortam, durus, type Hazir } from './models';
import type { Katalog, Urun } from './types';

export interface Yuva {
  el: HTMLElement; sahne: THREE.Scene; kam: THREE.PerspectiveCamera; kok: THREE.Group; ic: THREE.Group; hazir: Hazir[];
  don: THREE.Vector2; hiz: THREE.Vector2; olcek: number; goster: number; hedefGoster: number;
  her?: (y: Yuva, t: number, dt: number) => void; sigdir: number;
}
const FOV = 24;
export class Sahne {
  private r?: THREE.WebGLRenderer; private cevre!: THREE.Texture; yuvalar = new Set<Yuva>(); canli = false; private oran = 1; private yavas = 0;
  private temizle = false;
  constructor(public tuval: HTMLCanvasElement, private K: Katalog) {
    try { this.r = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return; }
    this.canli = true; const r = this.r; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.autoClear = false; r.setScissorTest(true);
    this.cevre = ortam(r); this.oran = Math.min(devicePixelRatio, 2); this.boyut(); addEventListener('resize', () => this.boyut());
  }
  boyut() { this.r?.setPixelRatio(this.oran); this.r?.setSize(innerWidth, innerHeight, false); }

  ekle(el: HTMLElement, secim: { surukle?: boolean; sigdir?: number } = {}): Yuva {
    const sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(FOV, 1, .1, 60), kok = new THREE.Group(), ic = new THREE.Group();
    sahne.environment = this.cevre ?? null; const g = new THREE.DirectionalLight('#fff', 1.6); g.position.set(-3, 5, 4); sahne.add(g, kok); kok.add(ic);
    const y: Yuva = { el, sahne, kam, kok, ic, hazir: [], don: new THREE.Vector2(), hiz: new THREE.Vector2(), olcek: 1, goster: 0, hedefGoster: 1, sigdir: secim.sigdir ?? .8 };
    if (secim.surukle) this.surukle(y); this.yuvalar.add(y); return y;
  }
  model(y: Yuva, u: Urun, renk: string, konum?: { x?: number; y?: number; z?: number; don?: [number, number, number] }) {
    const h = modelYap(u, renk, this.K.renkler[renk]); h.kok.rotation.set(...(konum?.don ?? durus[u.model.tip].ana)); h.kok.position.set(konum?.x ?? 0, konum?.y ?? 0, konum?.z ?? 0);
    y.ic.add(h.kok); y.hazir.push(h); y.olcek = Math.max(y.hazir.length > 1 ? y.olcek : 0, h.olcek); return h;
  }
  bosalt(y: Yuva) { y.hazir.forEach(h => { y.ic.remove(h.kok); atik(h.kok); }); y.hazir = []; }
  sil(y: Yuva) { this.bosalt(y); this.yuvalar.delete(y); }
  hepsiniSil() { [...this.yuvalar].forEach(y => this.sil(y)); }

  private surukle(y: Yuva) {
    let tut = false, x = 0, v = 0; const el = y.el; el.style.touchAction = 'pan-y'; el.classList.add('surukle');
    el.addEventListener('pointerdown', e => { if ((e.target as HTMLElement).closest('a,button,input')) return; tut = true; x = e.clientX; v = e.clientY; el.setPointerCapture(e.pointerId); el.classList.add('tutuldu'); });
    el.addEventListener('pointermove', e => { if (!tut) return; y.hiz.set((e.clientX - x) * .009, (e.clientY - v) * .005); y.don.add(y.hiz); y.don.y = Math.max(-.7, Math.min(.7, y.don.y)); x = e.clientX; v = e.clientY; });
    const birak = () => { tut = false; el.classList.remove('tutuldu'); }; el.addEventListener('pointerup', birak); el.addEventListener('pointercancel', birak);
    el.addEventListener('keydown', e => { const k = { ArrowLeft: -.35, ArrowRight: .35 }[e.key]; if (k) { y.hiz.x = k * .35; e.preventDefault(); } });
    (y as any).tutuluyor = () => tut;
  }
  /** Bir 3D noktanın ekrandaki yerini verir (açılma sahnesindeki etiketler için). */
  izdusum(y: Yuva, o: THREE.Object3D) { const v = new THREE.Vector3(), b = y.el.getBoundingClientRect(); o.getWorldPosition(v); v.project(y.kam); return { x: (v.x + 1) / 2 * b.width, y: (1 - v.y) / 2 * b.height }; }

  ciz(t: number, dt: number) {
    const r = this.r; if (!r) return; const H = innerHeight, W = innerWidth, gorunen: [Yuva, DOMRect][] = [];
    for (const y of this.yuvalar) { const b = y.el.getBoundingClientRect(); if (b.bottom > 0 && b.top < H && b.right > 0 && b.left < W && b.width > 4 && y.hazir.length) gorunen.push([y, b]); }
    if (!gorunen.length && this.temizle) return; this.temizle = !gorunen.length;
    r.setViewport(0, 0, W, H); r.setScissor(0, 0, W, H); r.setClearColor(0, 0); r.clear();
    for (const [y, b] of gorunen) {
      const asp = b.width / b.height; y.kam.aspect = asp; const yari = Math.tan(FOV * Math.PI / 360), sig = Math.max(y.olcek, Math.max(...y.hazir.map(h => h.en ?? 0), y.olcek * .95) / asp) / y.sigdir;
      y.kam.position.z = sig / (2 * yari); y.kam.updateProjectionMatrix();
      if (!(y as any).tutuluyor?.()) { y.don.add(y.hiz); y.hiz.multiplyScalar(Math.exp(-dt * 3.2)); y.don.y *= Math.exp(-dt * 1.5); }
      y.goster += (y.hedefGoster - y.goster) * (1 - Math.exp(-dt * 5)); y.kok.rotation.set(y.don.y, y.don.x, 0);
      y.her?.(y, t, dt); y.sahne.updateMatrixWorld();
      r.setViewport(b.left, H - b.bottom, b.width, b.height); r.setScissor(b.left, H - b.bottom, b.width, b.height); r.clearDepth(); r.render(y.sahne, y.kam);
    }
    // yavaş cihazda çözünürlüğü kademeli düşür
    this.yavas = dt > .034 ? this.yavas + 1 : Math.max(0, this.yavas - 2);
    if (this.yavas > 50 && this.oran > .8) { this.oran = Math.max(.75, this.oran * .8); this.yavas = 0; this.boyut(); }
  }
}
function atik(o: THREE.Object3D) { o.traverse(m => { if (m instanceof THREE.Mesh) { m.geometry.dispose(); ([] as THREE.Material[]).concat(m.material).forEach(x => x.dispose()); } }); }
