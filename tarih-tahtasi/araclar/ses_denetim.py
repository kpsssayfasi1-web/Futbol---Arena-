"""Ses, onaylı metinle aynı mı? python3 ses_denetim.py <ses ya da video ya da kelime.json> SESLENDIRME.txt
Farkları yazar. Yazıyla okunan sayılar ("yirmi altı" / "26") ve özel adların okunuşu ("Buve") fark görünebilir; bunlara elle bakılır."""
import difflib, json, re, sys

sade = lambda t: re.findall(r'\w+', t.replace('İ', 'i').replace('I', 'ı').lower().replace("'", '').replace('’', ''))


def duyulan(yol):
    if yol.endswith('.json'):
        with open(yol) as f: return json.load(f)
    from yaziya_cevir import dinle
    return dinle(yol)


if __name__ == '__main__':
    with open(sys.argv[2]) as f: A = sade(f.read())
    B = sade(' '.join(w[0] for w in duyulan(sys.argv[1]))); print('metin', len(A), 'kelime, ses', len(B), 'kelime')
    for op, i, j, k, l in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if op != 'equal': print(op, ' '.join(A[i:j]), '->', ' '.join(B[k:l]))
