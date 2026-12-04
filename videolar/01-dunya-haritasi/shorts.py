"""01 videosundan üç YouTube Shorts. Parçalar uzun videonun zamanıdır (sn); üçüncü sayı
(varsa) görüntüyü sağa kaydırır, kenardaki sayaç kesilmesin;
kesimler sahne başlarına ve cümle aralarına denk getirildi."""

SHORTS = [
    {   # Grönland–Afrika kancası + iki karşılaştırma + "bu bir karar"
        "ad": "harita-yalan",
        "baslik": [("BU HARİTA", False), ("YALAN", True), ("SÖYLÜYOR", False)],
        "parcalar": [(0.60, 11.55, 110), (42.75, 50.85), (70.15, 78.12), (92.12, 106.20)],
    },
    {   # Bölüm 6: Türkiye
        "ad": "turkiye",
        "baslik": [("TÜRKİYE", False), ("GERÇEKTE", False), ("NE KADAR BÜYÜK?", True)],
        "parcalar": [(354.40, 383.95)],
    },
    {   # Bölüm 7: kuzey neden yukarıda
        "ad": "kuzey",
        "baslik": [("KUZEY NEDEN", False), ("YUKARIDA?", True)],
        "parcalar": [(388.95, 441.38)],
    },
]
