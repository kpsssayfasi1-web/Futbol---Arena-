"""Kamera açısı kareden kareye sürekli mi? Atlarsa hareket bulanıklığı tahtayı saydamlaştırır (bpy gerekir)."""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import hikaye as H
from sahne import Sahne


class Kamera(unittest.TestCase):
    def test_aci_atlamaz(self):
        s = Sahne(en=192, boy=108, ornek=1); s.bak(**H.GENIS); once = s.kam.rotation_euler.copy()
        for f in range(int(H.YAKLAS[0] * 60) - 4, int(H.YAKLAS[3] * 60) + 4):
            s.bak(**H.kamera(f / 60)); simdi = s.kam.rotation_euler.copy()
            self.assertLess(max(abs(a - b) for a, b in zip(simdi, once)), 0.2, f'an {f / 60:.2f}'); once = simdi


if __name__ == '__main__': unittest.main()
