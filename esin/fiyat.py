"""Canlı fiyat kaynağı.

Sıra:
1. Ürün beslemesi (isteğe bağlı): `URUN_BESLEME_URL` ile verilen JSON. TL fiyatı ve stok buradan gelir.
2. Kur: TCMB döviz satış, olmazsa ExchangeRate-API, o da olmazsa katalogdaki son kur.
Hiçbiri yanıt vermese de mağaza açılır; bu durumda sitede "Canlı" yazmaz.
"""
from __future__ import annotations

import logging
import xml.etree.ElementTree as ET
from datetime import datetime
from zoneinfo import ZoneInfo

import requests

log = logging.getLogger(__name__)
ISTANBUL = ZoneInfo("Europe/Istanbul")
SURE = 8  # saniye
TCMB = "https://www.tcmb.gov.tr/kurlar/today.xml"
YEDEK = "https://open.er-api.com/v6/latest/USD"


def _makul(kur: float) -> float:
    if not 1 < kur < 10_000:
        raise ValueError(f"beklenmeyen kur: {kur}")
    return kur


def tcmb_oku(xml: bytes) -> float:
    dolar = ET.fromstring(xml).find("./Currency[@CurrencyCode='USD']")
    if dolar is None:
        raise ValueError("TCMB yanıtında USD yok")
    birim = float(dolar.findtext("Unit") or 1)
    return _makul(float(dolar.findtext("ForexSelling") or 0) / birim)


def kur_getir(katalog: dict) -> dict:
    saat = datetime.now(ISTANBUL).strftime("%H:%M")
    for ad, url, oku in (
        ("TCMB döviz satış", TCMB, lambda r: tcmb_oku(r.content)),
        ("ExchangeRate-API", YEDEK, lambda r: _makul(float(r.json()["rates"]["TRY"]))),
    ):
        try:
            yanit = requests.get(url, timeout=SURE)
            yanit.raise_for_status()
            return {"durum": "canli", "kur": oku(yanit), "kaynak": ad, "saat": saat}
        except Exception as hata:  # ağ ya da biçim hatası: sıradaki kaynağa geç
            log.warning("%s okunamadı: %s", ad, hata)
    son = katalog["kur_anlik"]
    return {"durum": "anlik", "kur": son["kur"], "kaynak": son["kaynak"], "saat": son["tarih"]}


def besleme_ayikla(veri: object, katalog: dict) -> dict:
    """Beslemeden yalnızca bildiğimiz ürünlerin sayısal fiyat ve stokunu alır."""
    urunler = veri.get("urunler", veri) if isinstance(veri, dict) else {}
    bilinen, sonuc = {u["id"] for u in katalog["urunler"]}, {}
    for kimlik, kayit in urunler.items() if isinstance(urunler, dict) else ():
        if kimlik not in bilinen or not isinstance(kayit, dict):
            continue
        temiz = {}
        try:
            if (f := float(kayit.get("fiyat_try", 0))) > 0:
                temiz["fiyat_try"] = f
            if kayit.get("stok") is not None:
                temiz["stok"] = max(0, int(kayit["stok"]))
        except (TypeError, ValueError):
            log.warning("beslemede geçersiz kayıt: %s", kimlik)
            continue
        if temiz:
            sonuc[kimlik] = temiz
    return sonuc


def canli_veri(katalog: dict, besleme_url: str = "", anahtar: str = "") -> dict:
    sonuc = kur_getir(katalog)
    if besleme_url:
        try:
            basliklar = {"Authorization": f"Bearer {anahtar}"} if anahtar else {}
            yanit = requests.get(besleme_url, headers=basliklar, timeout=SURE)
            yanit.raise_for_status()
            sonuc["urunler"] = besleme_ayikla(yanit.json(), katalog)
        except Exception as hata:
            log.warning("ürün beslemesi okunamadı: %s", hata)
    return sonuc
