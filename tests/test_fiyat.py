import json
from pathlib import Path

import pytest

from esin import fiyat

KATALOG = json.loads((Path(__file__).parents[1] / "data" / "catalog.json").read_text(encoding="utf-8"))
XML = b"""<?xml version="1.0" encoding="UTF-8"?><Tarih_Date Tarih="23.12.2026"><Currency CrossOrder="0" Kod="USD" CurrencyCode="USD"><Unit>1</Unit><ForexBuying>51.3992</ForexBuying><ForexSelling>51.4918</ForexSelling></Currency></Tarih_Date>"""


class Yanit:
    def __init__(self, icerik=b"", js=None): self.content, self._js = icerik, js
    def raise_for_status(self): pass
    def json(self): return self._js


def test_tcmb_once_gelir(monkeypatch):
    monkeypatch.setattr(fiyat.requests, "get", lambda *a, **k: Yanit(XML))
    s = fiyat.kur_getir(KATALOG)
    assert (s["durum"], s["kur"], s["kaynak"]) == ("canli", 51.4918, "TCMB döviz satış")


def test_tcmb_cokerse_yedek(monkeypatch):
    def get(url, **k):
        if "tcmb" in url: raise OSError("kapalı")
        return Yanit(js={"rates": {"TRY": 51.48}})
    monkeypatch.setattr(fiyat.requests, "get", get)
    assert fiyat.kur_getir(KATALOG)["kaynak"] == "ExchangeRate-API"


def test_ag_yoksa_katalog_kuru_ve_canli_degil(monkeypatch):
    def get(*a, **k): raise OSError("ağ yok")
    monkeypatch.setattr(fiyat.requests, "get", get)
    s = fiyat.canli_veri(KATALOG, "https://ornek.test/x.json")
    assert s["durum"] == "anlik" and s["kur"] == KATALOG["kur_anlik"]["kur"] and "urunler" not in s


@pytest.mark.parametrize("xml", [b"<Tarih_Date/>", XML.replace(b"51.4918", b"0")])
def test_bozuk_kur_reddedilir(xml):
    with pytest.raises(ValueError): fiyat.tcmb_oku(xml)


def test_besleme_yalnizca_bilinen_ve_sayisal():
    v = {"urunler": {"poyraz-12": {"fiyat_try": "89999", "stok": 4, "ad": "<b>x</b>"}, "bilinmeyen": {"fiyat_try": 1}, "poyraz-8": {"fiyat_try": "abc"}, "poyraz-5": {"fiyat_try": -5}}}
    assert fiyat.besleme_ayikla(v, KATALOG) == {"poyraz-12": {"fiyat_try": 89999.0, "stok": 4}}


def test_katalog_tutarli():
    for u in KATALOG["urunler"]:
        k = next(k for k in KATALOG["kategoriler"] if k["id"] == u["kategori"])
        assert {o["k"] for o in k["ozellikler"]} == set(u["spec"])
        for r in u["renkler"]:
            assert (Path(__file__).parents[1] / "store" / "img" / f"{u['id']}-{r}.webp").exists()
