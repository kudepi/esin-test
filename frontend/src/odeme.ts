import { B, type Sayfa } from './baglam';
import { $, $$, hane } from './dom';
import { K, depo, dinle, fiyat, gorsel, kacis, kurMetni, sepet, tl, urun } from './veri';

const iller = 'Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkâri,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kilis,Kırıkkale,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak'.split(',');
const alanlar = [
  { id: 'ad', ad: 'Ad soyad', tip: 'text', ac: 'name', hata: 'Adını ve soyadını yaz.', ok: (v: string) => v.trim().split(/\s+/).length > 1 },
  { id: 'eposta', ad: 'E-posta', tip: 'email', ac: 'email', hata: 'E-posta adresinde @ ve alan adı olmalı.', ok: (v: string) => /^\S+@\S+\.\S{2,}$/.test(v) },
  { id: 'tel', ad: 'Cep telefonu', tip: 'tel', ac: 'tel', hata: '05 ile başlayan 11 haneli numaranı yaz.', ok: (v: string) => /^05\d{9}$/.test(v.replace(/\D/g, '')) },
  { id: 'il', ad: 'İl', tip: 'il', ac: 'address-level1', hata: 'Teslimat ilini seç.', ok: (v: string) => iller.includes(v) },
  { id: 'adres', ad: 'Adres', tip: 'uzun', ac: 'street-address', hata: 'Mahalle, sokak ve kapı numarasını yaz.', ok: (v: string) => v.trim().length > 9 },
];
const teslimat = [{ id: 'standart', ad: 'Standart', acik: '2-3 iş günü', ucret: 0 }, { id: 'hizli', ad: 'Ertesi gün', acik: '15.00’e kadar verilen siparişler', ucret: 149 }, { id: 'magaza', ad: 'Mağazadan teslim', acik: 'Hazır olunca haber veririz', ucret: 0 }];
const adimlar = ['Adres', 'Teslimat', 'Kontrol', 'Ödeme'];
export const D = { adim: 0, v: {} as Record<string, string>, tes: 'standart' };

export function odemeSayfasi(): Sayfa {
  let bitti: { no: string; ozet: string } | null = null;
  const tes = () => teslimat.find(t => t.id === D.tes)!;
  const alan = (a: (typeof alanlar)[number]) => { const v = kacis(D.v[a.id] ?? ''), o = `id="o-${a.id}" name="${a.id}" autocomplete="${a.ac}" aria-describedby="h-${a.id}" required`; return `<div class="alan ${a.tip}"><label for="o-${a.id}">${a.ad}</label>${a.tip === 'il' ? `<select ${o}><option value="">Seç</option>${iller.map(i => `<option ${i === D.v.il ? 'selected' : ''}>${i}</option>`).join('')}</select>` : a.tip === 'uzun' ? `<textarea ${o} rows="3">${v}</textarea>` : `<input ${o} type="${a.tip}" value="${v}">`}<p class="hata" id="h-${a.id}"></p></div>`; };
  const govde = () => {
    if (!depo.sepet.length) return `<div class="bos-durum"><h2>Sepetin boş</h2><p>Sipariş adımlarını denemek için önce bir ürün ekle.</p><a class="dugme" href="#urunler">Ürünlere bak</a></div>`;
    if (D.adim === 0) return `<form id="f" novalidate><h2>Nereye gönderelim?</h2><p class="not">Bu bir test. Gerçek bilgilerini yazma; girdiklerin bu sekmeden dışarı çıkmaz.</p><button type="button" class="dugme ikinci kucuk" data-ornek>Örnek bilgilerle doldur</button><div class="alanlar">${alanlar.map(alan).join('')}</div><div class="satir"><button class="dugme" type="submit">Teslimatı seç</button></div></form>`;
    if (D.adim === 1) return `<form id="f" novalidate><h2>Ne zaman gelsin?</h2><div class="tes">${teslimat.map(t => `<label><input type="radio" name="tes" value="${t.id}" ${t.id === D.tes ? 'checked' : ''}><span><strong>${t.ad}</strong><small>${t.acik}</small><b>${t.ucret ? tl(t.ucret) : 'Ücretsiz'}</b></span></label>`).join('')}</div><div class="satir"><button class="dugme" type="submit">Siparişi kontrol et</button><button type="button" class="metin-dugme" data-geri>Adrese dön</button></div></form>`;
    if (D.adim === 2) return `<form id="f" novalidate><h2>Her şey doğru mu?</h2><dl class="kontrol"><div><dt>Alıcı</dt><dd>${kacis(D.v.ad)}<br>${kacis(D.v.tel)}<br>${kacis(D.v.eposta)}</dd><button type="button" class="metin-dugme" data-git="0">Değiştir</button></div><div><dt>Adres</dt><dd>${kacis(D.v.adres)}<br>${kacis(D.v.il)}</dd><button type="button" class="metin-dugme" data-git="0">Değiştir</button></div><div><dt>Teslimat</dt><dd>${tes().ad}, ${tes().acik}</dd><button type="button" class="metin-dugme" data-git="1">Değiştir</button></div></dl><div class="satir"><button class="dugme" type="submit">Ödeme adımına geç</button><button type="button" class="metin-dugme" data-geri>Teslimata dön</button></div></form>`;
    return `<form id="f" novalidate><h2>Ödeme burada başlayacak</h2><div class="kapali"><p><strong>Ödeme bu sürümde kapalı.</strong> Kart bilgisi istenmez, para çekilmez, sipariş hiçbir yere gönderilmez.</p><p>Akışı sonuna kadar görmek için test siparişini tamamla.</p></div><div class="satir"><button class="dugme" type="submit">Test siparişini tamamla</button><button type="button" class="metin-dugme" data-geri>Kontrole dön</button></div></form>`;
  };
  const ozet = () => `<h2>Sipariş özeti</h2><ul>${depo.sepet.map(s => { const u = urun(s.id)!; return `<li><img src="${gorsel(u, s.renk)}" alt="" width="1100" height="1100"><span><strong>${u.ad}</strong><small>${K.renkler[s.renk].ad}, ${u.secenekler[s.sec].ad}${s.adet > 1 ? `, ${s.adet} adet` : ''}</small></span><b>${tl(fiyat(u, s.sec) * s.adet)}</b></li>`; }).join('')}</ul><dl><div><dt>Ara toplam</dt><dd>${tl(sepet.toplam())}</dd></div><div><dt>Teslimat</dt><dd>${tes().ucret ? tl(tes().ucret) : 'Ücretsiz'}</dd></div><div class="top"><dt>Toplam</dt><dd class="fiyat" data-top></dd></div></dl><p class="kur-notu" data-kur>${kurMetni()}</p>`;
  return {
    ad: 'Siparişi tamamla, esin', hava: 'sakin',
    html: `<section class="odeme"><h1 class="baslik" data-es>Sipariş</h1><ol class="ilerle"></ol><div class="odeme-izgara"><div class="odeme-sol"></div><aside class="odeme-ozet"></aside></div></section>`,
    kur(k) {
      const ciz = (odak = true) => {
        const sol = $('.odeme-sol', k), sag = $('.odeme-ozet', k);
        if (bitti) { k.firstElementChild!.innerHTML = `<div class="bitti"><p class="rozet">Test siparişi</p><h1 class="baslik" data-es tabindex="-1">Yola çıkmadı, ama çıkabilirdi.</h1><p class="buyuk">Akış baştan sona çalıştı. Test numaran: <strong>${bitti.no}</strong></p><p>${bitti.ozet} Ödeme alınmadı ve sipariş oluşturulmadı.</p><a class="dugme" href="#">Ana sayfaya dön</a></div>`; $('h1', k).focus({ preventScroll: true }); B.kaydir(0, true); B.ruzgar.hava('imbat'); return; }
        $('.ilerle', k).innerHTML = adimlar.map((a, i) => `<li ${i === D.adim ? 'aria-current="step"' : ''} class="${i < D.adim ? 'tamam' : ''}"><span>${i + 1}</span>${a}</li>`).join(''); ($('.ilerle', k) as HTMLElement).style.setProperty('--p', String(D.adim / (adimlar.length - 1)));
        sol.innerHTML = govde(); sag.innerHTML = depo.sepet.length ? ozet() : ''; sag.hidden = !depo.sepet.length; const t = $('[data-top]', sag); if (t) hane(t, sepet.toplam() + tes().ucret);
        if (odak) { sol.animate([{ opacity: 0, transform: 'translateX(36px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' }); $<HTMLElement>('h2', sol).tabIndex = -1; $('h2', sol).focus({ preventScroll: true }); }
      };
      const git = (n: number) => { D.adim = n; ciz(); B.ruzgar.kuvvet = 3; };
      k.addEventListener('click', e => { const t = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!t) return; if ('geri' in t.dataset) git(D.adim - 1); if (t.dataset.git) git(Number(t.dataset.git)); if ('ornek' in t.dataset) { D.v = { ad: 'Deniz Örnek', eposta: 'deniz@ornek.test', tel: '0500 000 00 00', il: 'İzmir', adres: 'Örnek Mahallesi, Rüzgâr Sokak No: 8, Daire 3' }; ciz(false); } });
      k.addEventListener('input', e => { const t = e.target as HTMLInputElement; if (t.name && t.name !== 'tes') { D.v[t.name] = t.value; const h = $(`#h-${t.name}`, k); if (h?.textContent && alanlar.find(a => a.id === t.name)!.ok(t.value)) { h.textContent = ''; t.removeAttribute('aria-invalid'); } } });
      k.addEventListener('change', e => { const t = e.target as HTMLInputElement; if (t.name === 'tes') { D.tes = t.value; $('.odeme-ozet', k).innerHTML = ozet(); hane($('[data-top]', k), sepet.toplam() + tes().ucret); } });
      k.addEventListener('submit', e => {
        e.preventDefault(); if (D.adim === 0) { let ilk: HTMLElement | null = null; for (const a of alanlar) { const el = $<HTMLInputElement>(`#o-${a.id}`, k), ok = a.ok(D.v[a.id] ?? ''); $(`#h-${a.id}`, k).textContent = ok ? '' : a.hata; ok ? el.removeAttribute('aria-invalid') : el.setAttribute('aria-invalid', 'true'); if (!ok && !ilk) ilk = el; } if (ilk) return ilk.focus(); }
        if (D.adim < 3) return git(D.adim + 1);
        const n = sepet.sayi(); bitti = { no: `TEST-${Date.now().toString(36).slice(-6).toUpperCase()}`, ozet: `${n} ürün, ${tl(sepet.toplam() + tes().ucret)}.` }; D.adim = 0; D.v = {}; sepet.bosalt(); ciz();
      });
      k.addEventListener('submit', e => e.preventDefault()); ciz(false); void $$; return dinle(() => { if (!bitti) { if (!depo.sepet.length) { D.adim = 0; ciz(false); } else { $('.odeme-ozet', k).innerHTML = ozet(); hane($('[data-top]', k), sepet.toplam() + tes().ucret); } } });
    },
    kare(_t, dt) { B.ruzgar.yaricap = .001; B.ruzgar.aci = 0; B.ruzgar.kuvvet += ((bitti ? 2.2 : .7) - B.ruzgar.kuvvet) * Math.min(1, dt * 1.2); },
  };
}
