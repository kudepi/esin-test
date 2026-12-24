import { B, type Sayfa } from './baglam';
import { $, $$, bildir, fiyatEl, fiyatlar } from './dom';
import { K, depo, gorsel, kategori, kiyas, kurMetni, sepet, urun } from './veri';
import { ucur } from './urun';
import type { Ozellik, Urun } from './types';

const sayi = (v: string | number) => (typeof v === 'number' ? v : parseFloat(v.replace(',', '.')));
const metin = (u: Urun, o: Ozellik) => { const v = u.spec[o.k]; return `${typeof v === 'number' ? v.toLocaleString('tr-TR') : v}${v === 'Yok' ? '' : o.birim ?? ''}`; };

export function kiyasSayfasi(): Sayfa {
  let kat = depo.kiyas.length ? urun(depo.kiyas[0])!.kategori : 'telefon', fark = false;
  const havuz = () => K.urunler.filter(u => u.kategori === kat);
  let sec: (string | null)[] = [];
  const doldur = () => { const h = havuz(), s = depo.kiyas.filter(i => urun(i)!.kategori === kat); for (const u of h) if (s.length < Math.min(2, h.length) && !s.includes(u.id)) s.push(u.id); sec = s.slice(0, 3); if (h.length > sec.length && sec.length < 3) sec.push(null); };
  doldur();
  const tablo = () => {
    const us = sec.map(i => (i ? urun(i)! : null)), dolu = us.filter(Boolean) as Urun[], k = kategori(kat), n = us.length;
    const satir = (o: Ozellik) => {
      const d = dolu.map(u => sayi(u.spec[o.k])), en = o.iyi && dolu.length > 1 ? (o.iyi === 'yuksek' ? Math.max(...d) : Math.min(...d)) : null, ayni = new Set(dolu.map(u => String(u.spec[o.k]))).size === 1;
      if (fark && ayni && dolu.length > 1) return '';
      return `<div class="kr" role="row"><div class="kr-ad" role="rowheader">${o.ad}</div>${us.map(u => { if (!u) return '<div class="kr-h" role="cell"></div>'; const v = sayi(u.spec[o.k]), iyi = en !== null && v === en && !ayni; return `<div class="kr-h${iyi ? ' iyi' : ''}" role="cell"><span>${metin(u, o)}${iyi ? '<em class="gizli"> (en iyisi)</em>' : ''}</span>${o.maks ? `<i style="--p:${Math.min(1, v / o.maks)}"></i>` : ''}</div>`; }).join('')}</div>`;
    };
    return `<div class="kiyas" style="--n:${n}" role="table" aria-label="${k.ad} karşılaştırması">
      <div class="kiyas-bas" role="row"><div class="kr-ad" role="columnheader"><label class="anahtar"><input type="checkbox" id="fark" ${fark ? 'checked' : ''}><span>Yalnızca farklar</span></label></div>
      ${us.map((u, i) => `<div class="kiyas-sutun" role="columnheader">${u ? `<a href="#urun-${u.id}" class="ks-g" aria-label="${u.ad} ürün sayfası"><img src="${gorsel(u)}" alt="" width="1100" height="1100"></a>` : '<div class="ks-g bos"></div>'}
        <label class="secim"><span class="gizli">${i + 1}. ürün</span><select data-sutun="${i}">${u && i < 2 ? '' : `<option value="">${u ? 'Çıkar' : 'Ürün ekle'}</option>`}${havuz().map(x => `<option value="${x.id}" ${x.id === u?.id ? 'selected' : ''} ${sec.includes(x.id) && x.id !== u?.id ? 'disabled' : ''}>${x.ad}</option>`).join('')}</select></label>
        ${u ? `${fiyatEl(u.id)}<button type="button" class="dugme kucuk" data-ekle="${u.id}">Sepete ekle</button>` : ''}</div>`).join('')}</div>
      <div class="kr"><div class="kr-ad" role="rowheader">Rüzgâr kuvveti</div>${us.map(u => (u ? `<div class="kr-h${dolu.length > 1 && u.kuvvet === Math.max(...dolu.map(x => x.kuvvet)) ? ' iyi' : ''}" role="cell"><span>${u.kuvvet}</span><i style="--p:${u.kuvvet / 12}"></i></div>` : '<div class="kr-h"></div>')).join('')}</div>
      ${[...new Set(k.ozellikler.map(o => o.grup))].map(g => { const r = k.ozellikler.filter(o => o.grup === g).map(satir).join(''); return r ? `<h2 class="kr-grup">${g}</h2>${r}` : ''; }).join('')}</div>`;
  };
  return {
    ad: 'Karşılaştır, esin', hava: 'sakin',
    html: `<section class="kiyas-sayfa"><h1 class="baslik" data-es>Yan yana koy</h1>
      <nav class="sekmeler" aria-label="Kategori">${K.kategoriler.filter(c => K.urunler.filter(u => u.kategori === c.id).length > 1).map(c => `<button type="button" data-kat="${c.id}" aria-pressed="${c.id === kat}">${c.kisa}</button>`).join('')}</nav><div class="kiyas-yer">${tablo()}</div><p class="kur-notu" data-kur>${kurMetni()}</p></section>`,
    kur(kok) {
      const yenile = () => { const y = $('.kiyas-yer', kok); y.innerHTML = tablo(); fiyatlar(y); kiyas.kur(sec.filter(Boolean) as string[]); barlar(); };
      const barlar = () => { const y = $('.kiyas', kok); requestAnimationFrame(() => requestAnimationFrame(() => y?.classList.add('dolu'))); }; barlar(); kiyas.kur(sec.filter(Boolean) as string[]);
      kok.addEventListener('change', e => { const t = e.target as HTMLInputElement; if (t.id === 'fark') { fark = t.checked; yenile(); $('#fark', kok).focus(); } if (t.dataset.sutun) { const i = Number(t.dataset.sutun); sec[i] = t.value || null; sec = sec.filter(Boolean); if (sec.length < 3 && havuz().length > sec.length) sec.push(null); yenile(); $(`[data-sutun="${i}"]`, kok)?.focus(); } });
      kok.addEventListener('click', e => { const t = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!t) return; if (t.dataset.kat) { kat = t.dataset.kat; doldur(); $$('[data-kat]', kok).forEach(b => b.setAttribute('aria-pressed', String(b === t))); yenile(); } if (t.dataset.ekle) { const u = urun(t.dataset.ekle)!; sepet.ekle(u.id, u.renkler[0], 0); ucur(null, t, gorsel(u)); bildir(`${u.ad} sepete eklendi.`, { ad: 'Sepeti aç', href: '#sepet' }); } });
    },
    kare() { B.ruzgar.yaricap = .001; B.ruzgar.aci = Math.PI; B.ruzgar.kuvvet = .8; },
  };
}
