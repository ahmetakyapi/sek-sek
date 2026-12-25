"""Harbin çekirdek taslakları: her parça 24 satır; dosyalar harita/<ad>.txt"""
import os, sys
OUT = os.path.join(os.path.dirname(__file__), 'harita')
class M:
    def __init__(s, w, h=24): s.w, s.h, s.g = w, h, [[' '] * w for _ in range(h)]
    def put(s, x, y, ch): s.g[y][x] = ch; return s
    def box(s, x0, y0, x1, y1, ch='#'):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.g[y][x] = ch
        return s
    def row(s, x, y, text):
        for i, ch in enumerate(text): s.g[y][x + i] = ch
        return s
    def save(s, name):
        open(os.path.join(OUT, name + '.txt'), 'w').write('\n'.join(''.join(r) for r in s.g) + '\n')
    def show(s):
        w = s.w
        print('     ' + ''.join(str(i // 10) if i % 10 == 0 else ' ' for i in range(w)))
        print('     ' + ''.join(str(i % 10) for i in range(w)))
        for i, r in enumerate(s.g): print(f'{i:3d}  ' + ''.join(r))

def p1():
    """Songhua, buz kesicileri: yuva + delik, peşinden in"""
    m = M(48)
    m.box(0, 14, 47, 23)                      # zemin
    m.put(13, 14, '^')                        # öğretici yuva: 1 geniş, dibi diken
    m.box(24, 0, 47, 15)                      # son duvar (göğe dek) + üst kütle
    m.box(24, 14, 24, 15, ' ')                # delik H (sütun 24) galeri tabanında
    m.box(24, 0, 24, 13, ' ')
    m.box(21, 16, 47, 20, ' ')                # dip oda
    m.box(21, 21, 30, 21, '^')                # 3 + 1 + 6
    m.box(41, 9, 43, 20, ' ')                 # çıkış bacası
    m.box(41, 0, 47, 8, ' ')
    m.box(44, 9, 47, 23)
    m.row(0, 13, '  P     Ō ')
    m.put(18, 13, 'Ō')
    m.row(15, 12, '=='); m.put(15, 11, 'ō')
    m.put(46, 8, 'E')
    return m

def p2():
    """Zhongyang Caddesi: X köprü, geri vur"""
    m = M(40)
    m.box(0, 10, 39, 23)
    m.box(10, 10, 13, 16, ' ')                # çukur
    m.row(10, 10, 'XXXX')
    m.box(14, 12, 39, 16, ' ')                # sağ kıyının altındaki tünel
    m.box(10, 17, 19, 17, '^')
    m.box(22, 0, 39, 11)                      # göğe dek duvar
    m.row(1, 9, 'P')
    m.put(17, 9, 'Ō')
    m.row(20, 8, '=='); m.put(21, 7, 'ō')
    m.put(36, 16, 'E')
    return m

def p3():
    """Ayasofya: blok bloğu kaldırır"""
    m = M(44)
    m.box(0, 6, 43, 23)
    m.box(18, 0, 43, 5)                       # galerinin sonu (göğe dek)
    m.box(13, 6, 13, 15, ' ')                 # kuyu 1: B buradan sol kefeye düşer
    m.box(14, 15, 16, 15, ' ')                # tahtanın kalkma payı
    m.row(13, 16, 'ëëëëÏë')
    m.box(17, 6, 17, 14, ' ')                 # kuyu 2: oyuncu
    m.box(18, 12, 27, 14, ' ')                # alt yol tüneli (3 yüksek)
    m.put(18, 15, ' '); m.put(18, 14, 'Ō')    # A: bir satır yukarı yazılır
    m.box(27, 15, 27, 16, ' ')                # H
    m.box(24, 17, 43, 20, ' ')                # dip oda (4 yüksek)
    m.box(24, 21, 33, 21, '^')
    m.put(9, 5, 'Ō')
    m.put(2, 5, 'P')
    m.row(6, 4, '=='); m.put(6, 3, 'ō')
    m.put(40, 20, 'E')
    return m

def p4():
    """Zhaolin Parkı: tek ışık iki kapı; blok eşikteki yuvada kapıyı tutar"""
    m = M(32)
    m.box(0, 17, 31, 23)
    m.put(4, 16, 'Ş'); m.put(7, 16, 'Ñ'); m.put(7, 13, 'Ü')
    m.box(7, 17, 7, 18, ' '); m.put(7, 19, 'Ñ')
    m.box(8, 19, 22, 19, ' '); m.put(23, 19, 'Ü')
    m.box(14, 0, 14, 13); m.box(14, 14, 14, 17, 'Ä')
    m.box(23, 0, 23, 13); m.box(23, 14, 23, 16, 'Ä')
    m.put(10, 16, 'Ō')
    m.put(1, 16, 'P')
    m.put(28, 16, 'E')
    return m

def p5():
    """Kış yüzücüleri: sana su, bloğa buz"""
    m = M(40)
    m.box(0, 11, 39, 23)
    m.box(6, 0, 6, 10)
    m.row(4, 11, 'ZZ#ZZ'); m.box(4, 12, 8, 13, 'W')
    m.row(14, 11, 'ZZZZ'); m.box(14, 12, 17, 12, 'W')
    m.box(21, 11, 21, 12, ' ')
    m.box(22, 0, 39, 10)
    m.box(18, 13, 39, 17, ' ')
    m.box(18, 18, 27, 19, '~')
    m.put(11, 10, 'Ō')
    m.put(7, 9, '='); m.put(7, 8, 'ō')
    m.put(1, 10, 'P')
    m.put(36, 17, 'E')
    return m

def p6():
    """Buz ve Kar Dünyası: S kaydırağı, arkandan yıkılan zemin"""
    m = M(36)
    m.box(0, 0, 35, 23)
    m.box(1, 0, 20, 4, ' ')                   # A katı
    m.box(1, 5, 5, 5); m.box(6, 5, 17, 5, 'X'); m.box(18, 5, 20, 5, ' ')
    m.box(5, 6, 20, 9, ' ')                   # B katı
    m.box(5, 10, 15, 10, 'X')
    m.box(5, 11, 15, 12, ' ')                 # X'in altı: 2 satır, sonra taş
    m.box(4, 6, 4, 14, ' ')                   # B'nin deliği (tek sütun)
    m.box(1, 15, 35, 19, ' ')
    m.box(1, 20, 10, 20, '^')
    m.put(3, 4, 'Ō'); m.put(1, 4, 'P')
    m.put(32, 19, 'E')
    return m

def fin():
    """Buz Sarayı: üç blok (ağırlık, dolgu, ada)"""
    m = M(44)
    m.box(0, 14, 43, 23)
    # galeri: baca sütun 2-4, taban satır 6-7, sütun 5-9; B sütun 7; kenar sütun 10
    m.box(5, 6, 9, 7)
    m.box(0, 0, 1, 13)
    m.box(5, 8, 5, 10)                        # baca duvarı (altı açık: 3 satır geçit)
    m.put(7, 5, 'Ō')
    # tahterevalli: sol kefe sütun 10, dayanak 11, sağ yarı 12-15; A sütun 15
    m.box(10, 14, 10, 15, ' ')
    m.box(12, 15, 15, 15, ' ')
    m.put(15, 14, ' ')
    m.row(10, 16, 'ëÏëëëë')
    m.put(15, 14, 'Ō')                        # A bir satır yukarı yazılır (dolgu yeri)
    m.put(13, 13, 'Ō')                        # C
    m.box(21, 14, 21, 15, ' ')                # H
    m.box(22, 0, 43, 13)
    m.box(18, 16, 43, 19, ' ')
    m.box(18, 20, 27, 20, '^')
    m.put(3, 13, 'P')
    m.put(38, 19, 'E')
    return m

MAPS = dict(p1=p1, p2=p2, p3=p3, p4=p4, p5=p5, p6=p6, fin=fin)
if __name__ == '__main__':
    pick = sys.argv[1:] or list(MAPS)
    for k in pick:
        m = MAPS[k](); m.save(k); print(f'== {k}: {MAPS[k].__doc__}'); m.show()
