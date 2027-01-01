"""Kamera açısı kareden kareye sürekli mi? Atlarsa hareket bulanıklığı tahtayı saydamlaştırır (bpy gerekir)."""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import hikaye as H
from sahne import Sahne


class Kamera(unittest.TestCase):
    def test_aci_atlamaz(self):
        s = Sahne(en=192, boy=108, ornek=1); s.bak(**H.GENIS); once = s.kam.rotation_euler.copy()
        for h, f in [(h, f) for h in H.film()['hamle'] if h['mat'] for f in range(0, 2 * H.KAMERA + 1)]:
            s.bak(**H.kamera_k(h['yakin'], f / 2)); simdi = s.kam.rotation_euler.copy()
            self.assertLess(max(abs(a - b) for a, b in zip(simdi, once)), 0.2, (h['san'], f / 2)); once = simdi


if __name__ == '__main__': unittest.main()
