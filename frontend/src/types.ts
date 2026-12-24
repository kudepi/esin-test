export interface Renk { ad: string; govde: string; cerceve: string; art: [string, string, string, string] }
export interface Secenek { ad: string; fark: number }
export interface Ozellik { k: string; ad: string; grup: string; birim?: string; iyi?: 'yuksek' | 'dusuk'; maks?: number }
export interface Kategori { id: string; ad: string; kisa: string; ozellikler: Ozellik[] }
export interface Model { tip: string; w?: number; h?: number; d?: number; mercek?: number; mat?: boolean; kalem?: boolean; kalin?: boolean }
export interface Urun {
  id: string; ad: string; kuvvet: number; kategori: string; ruzgar: string; yon: number; hava: string; usd: number;
  slogan: string; tanitim: string; renkler: string[]; secenekAdi: string; secenekler: Secenek[];
  one_cikan: { baslik: string; metin: string }[]; spec: Record<string, string | number>; model: Model;
  /** Canlı beslemeden gelen TL fiyatı; varsa kur hesabının önüne geçer. */
  fiyat_try?: number; stok?: number;
}
export interface Katalog {
  marka: string; kur_anlik: { kur: number; tarih: string; kaynak: string };
  renkler: Record<string, Renk>; kategoriler: Kategori[]; urunler: Urun[];
}
export interface Canli { durum: 'canli' | 'anlik'; kur: number; saat: string; kaynak: string; urunler?: Record<string, { fiyat_try?: number; stok?: number }> }
