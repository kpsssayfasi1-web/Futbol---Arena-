// Bu dosyayı deger.py yazar (Stockfish); elle değiştirme. not: ?? ağır hata, ? hata, ! tek iyi hamle, !! kazandıran feda, !? tuzak fedası, # mat
export const DEGERLER = [
  {"san": "Ng4", "not": "", "kayip": 10.5, "sans": 37.4, "enIyi": "f6e4", "feda": false},
  {"san": "h3", "not": "", "kayip": 0.0, "sans": 63.9, "enIyi": "h2h3", "feda": false},
  {"san": "h5", "not": "!?", "kayip": 1.5, "sans": 34.6, "enIyi": "g4f6", "feda": true},
  {"san": "hxg4", "not": "??", "kayip": 40.8, "sans": 26.0, "enIyi": "d2d4", "feda": false},
  {"san": "hxg4", "not": "!", "kayip": 0.0, "sans": 73.1, "enIyi": "h5g4", "feda": false},
  {"san": "Ne1", "not": "??", "kayip": 25.6, "sans": 0.0, "enIyi": "c2c3", "feda": false},
  {"san": "Qh4", "not": "!", "kayip": 0.0, "sans": 100.0, "enIyi": "d8h4", "feda": false},
  {"san": "Bxc6", "not": "", "kayip": 0.0, "sans": 0.0, "enIyi": "f2f4", "feda": true},
  {"san": "Qh1#", "not": "#", "kayip": 0.0, "sans": 100.0, "enIyi": "h4h1", "feda": false},
];
