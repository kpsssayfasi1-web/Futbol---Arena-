"""Senaryo dosyasını yükler."""
import importlib.util


def senaryo_oku(yol: str):
    tanim = importlib.util.spec_from_file_location("senaryo", yol)
    modul = importlib.util.module_from_spec(tanim)
    tanim.loader.exec_module(modul)
    return modul
