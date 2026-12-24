import ham from '../../data/catalog.json';
import type { Canli, Katalog, Kategori, Urun } from './types';

export const K = ham as unknown as Katalog;
export const urun = (id: string) => K.urunler.find(u => u.id === id);
export const kategori = (id: string) => K.kategoriler.find(k => k.id === id) as Kategori;
export const gorsel = (u: Urun, renk = u.renkler[0]) => `./img/${u.id}-${renk}.webp`;
export const poz = (u: Urun, p: 'yan' | 'arka') => `./img/${u.id}-${p}.webp`;
export const kacis = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const azaltilmis = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const beaufort = ['Sakin', 'Esinti', 'Hafif rüzgâr', 'Tatlı rüzgâr', 'Orta rüzgâr', 'Sert rüzgâr', 'Kuvvetli rüzgâr', 'Fırtınamsı rüzgâr', 'Fırtına', 'Kuvvetli fırtına', 'Tam fırtına', 'Çok şiddetli fırtına', 'Orkan'];
export const yonAdi = (d: number) => ['kuzeyden', 'kuzeydoğudan', 'doğudan', 'güneydoğudan', 'güneyden', 'güneybatıdan', 'batıdan', 'kuzeybatıdan'][Math.round(d / 45) % 8];

// ---- depo -------------------------------------------------------------
type Dinleyici = () => void; const dinleyen = new Set<Dinleyici>();
export const degisti = () => dinleyen.forEach(f => f());
export const dinle = (f: Dinleyici) => { dinleyen.add(f); return () => { dinleyen.delete(f); }; };
const oku = <T,>(k: string, y: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') as T; } catch { return y; } };
const yaz = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* gizli pencere */ } };

export interface Satir { id: string; renk: string; sec: number; adet: number }
const gecerli = (s: Satir) => { const u = urun(s?.id); return !!u && u.renkler.includes(s.renk) && !!u.secenekler[s.sec] && s.adet > 0; };
export const depo = {
  sepet: oku<Satir[]>('esin.sepet', []).filter(gecerli),
  kiyas: oku<string[]>('esin.kiyas', []).filter(i => urun(i)),
  canli: { durum: 'anlik', kur: K.kur_anlik.kur, saat: K.kur_anlik.tarih, kaynak: K.kur_anlik.kaynak } as Canli,
};
const kaydet = () => { yaz('esin.sepet', depo.sepet); yaz('esin.kiyas', depo.kiyas); degisti(); };

export const sepet = {
  ekle(id: string, renk: string, sec: number) { if (stok(urun(id)!) === 0) return; const v = depo.sepet.find(s => s.id === id && s.renk === renk && s.sec === sec); v ? v.adet = Math.min(9, v.adet + 1) : depo.sepet.push({ id, renk, sec, adet: 1 }); kaydet(); },
  adet(i: number, n: number) { n < 1 ? depo.sepet.splice(i, 1) : depo.sepet[i].adet = Math.min(9, n); kaydet(); },
  bosalt() { depo.sepet = []; kaydet(); },
  sayi: () => depo.sepet.reduce((t, s) => t + s.adet, 0),
  toplam: () => depo.sepet.reduce((t, s) => t + fiyat(urun(s.id)!, s.sec) * s.adet, 0),
};
export const kiyas = {
  /** Aynı anda tek kategori kıyaslanır; en çok üç ürün. */
  degistir(id: string) {
    const u = urun(id)!; const i = depo.kiyas.indexOf(id); let not = '';
    if (i >= 0) depo.kiyas.splice(i, 1);
    else {
      if (depo.kiyas.length && urun(depo.kiyas[0])!.kategori !== u.kategori) { depo.kiyas = []; not = `Karşılaştırma ${kategori(u.kategori).ad.toLocaleLowerCase('tr')} ile yeniden başladı.`; }
      if (depo.kiyas.length >= 3) return 'En çok üç ürün karşılaştırabilirsin. Önce birini çıkar.'; depo.kiyas.push(id);
    }
    kaydet(); return not;
  },
  kur(l: string[]) { depo.kiyas = l; kaydet(); },
};

// ---- canlı fiyat ------------------------------------------------------
/** Beslemede TL fiyatı varsa o, yoksa dolar liste fiyatı x güncel kur. */
export function fiyat(u: Urun, sec = 0) {
  const { kur, urunler } = depo.canli, b = Number(urunler?.[u.id]?.fiyat_try), ek = (u.secenekler[sec]?.fark ?? 0) * kur;
  return b > 0 ? Math.round(b + Math.round(ek / 10) * 10) : Math.floor((u.usd * kur + ek) / 10) * 10 + 9;
}
export const stok = (u: Urun) => { const s = depo.canli.urunler?.[u.id]?.stok; return s === undefined ? null : Number(s); };
const bicim = new Intl.NumberFormat('tr-TR');
export const tl = (n: number) => `${bicim.format(n)} ₺`;
export function canliAyarla(c: Partial<Canli>) {
  const kur = Number(c.kur); if (!(kur > 1 && kur < 10000)) return;
  depo.canli = { durum: c.durum === 'canli' ? 'canli' : 'anlik', kur, saat: String(c.saat ?? ''), kaynak: String(c.kaynak ?? ''), urunler: c.urunler }; degisti();
}
export const kurMetni = () => { const c = depo.canli, k = c.kur.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return c.durum === 'canli' ? `Canlı kur: 1 $ = ${k} ₺ (${c.kaynak}, ${c.saat})` : `Kur: 1 $ = ${k} ₺ (${c.kaynak}, ${c.saat.split('-').reverse().join('.')})`; };
/** Streamlit dışında çalışırken kuru doğrudan tarayıcıdan dener; olmazsa katalogdaki kur kalır. */
export async function kurDene() {
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(6000) }), j = await r.json();
    canliAyarla({ durum: 'canli', kur: j.rates.TRY, kaynak: 'ExchangeRate-API', saat: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) });
  } catch { /* çevrimdışı */ }
}
