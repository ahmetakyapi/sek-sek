"""Harbin çekirdekleri, ikinci sürüm (şehirdeki gerçek satırlarla). dosyalar harita/<ad>.txt"""
import sys
from harita import M, OUT
MAPS = {}
def part(f): MAPS[f.__name__] = f; return f

@part
def q1():
    """1 Songhua, buz kesicileri: önce öndeki (yuva dolar), sonra arkadaki delikten düşer; altta güvenli çukur"""
    m = M(48)
    m.box(0, 14, 47, 23)
    m.box(4, 14, 6, 22, ' ')                  # iniş/çıkış bacası (3 geniş): sağ duvarı 7-8, satır 14-19
    m.box(7, 20, 8, 22, ' ')
    m.box(9, 16, 24, 22, ' ')                 # alt yol: güvenli zemin satır 23
    m.put(17, 14, '^')                        # yuva
    m.box(25, 14, 25, 20, ' ')                # delik H ve altındaki sütun
    m.put(25, 21, '^')                        # basamağın yeri (altı kaya)
    m.box(26, 0, 47, 15)                      # son duvar göğe dek
    m.box(26, 16, 47, 20, ' ')
    m.box(26, 21, 31, 21, '^')                # 6 diken
    m.box(41, 9, 43, 20, ' '); m.box(41, 0, 47, 8, ' '); m.box(44, 9, 47, 23)
    m.put(2, 13, 'P'); m.put(10, 13, 'Ō'); m.put(14, 13, 'Ō')
    m.row(1, 11, '='); m.put(1, 10, 'ō')
    m.put(46, 8, 'E')
    return m

@part
def q2():
    """2 Zhongyang Caddesi: kırılan köprü, geri vur"""
    m = M(40)
    m.box(0, 10, 39, 23)
    m.box(3, 10, 5, 18, ' ')                  # baca (P1'in çıkışı), dibi çukura açılır
    m.box(6, 16, 12, 18, ' ')                 # alt geçit
    m.box(13, 10, 15, 18, ' ')                # çukur: güvenli dip satır 19
    m.box(16, 10, 16, 16, ' '); m.put(16, 17, '^')   # basamağın yeri
    m.row(13, 10, 'XXXX')
    m.box(17, 12, 39, 16, ' ')
    m.box(17, 17, 22, 17, '^')
    m.box(25, 0, 39, 11)
    m.put(8, 9, 'P'); m.put(20, 9, 'Ō')
    m.row(23, 8, '=='); m.put(24, 7, 'ō')
    m.put(36, 16, 'E')
    return m

@part
def q3():
    """3 Ayasofya: düşen blok öbür ucu kaldırır; tek kuyu (sağı göğe dek duvar); çıkış baca"""
    m = M(44)
    m.box(0, 9, 13, 23); m.box(14, 0, 43, 23)
    m.box(13, 9, 13, 14, ' ')                 # kuyu
    m.box(14, 12, 16, 14, ' ')
    m.row(13, 15, 'ëëëëÏëëëë')
    m.box(17, 11, 29, 13, ' ')                # alt yol: 3 yüksek
    m.box(18, 14, 21, 14, ' ')                # sağ yarının kalkma payı
    m.put(21, 13, 'Ō')                        # A (bir satır yukarı yazılır, oturur)
    m.box(29, 14, 29, 15, ' ')                # H
    m.box(25, 16, 35, 19, ' ')                # dip oda
    m.box(25, 20, 35, 20, '^')
    m.box(33, 0, 35, 15, ' '); m.box(36, 0, 43, 7, ' ')
    m.put(9, 8, 'Ō'); m.put(3, 8, 'P')
    m.row(6, 7, '='); m.put(6, 6, 'ō')
    m.put(40, 7, 'E')
    return m

@part
def q4():
    """4 Zhaolin Parkı: tek ışık iki kapı; blok birinci kapının eşiğindeki yuvada kapıyı tutar"""
    m = M(32)
    m.box(0, 12, 31, 23)
    m.put(4, 11, 'Ş'); m.put(7, 11, 'Ñ'); m.put(7, 8, 'Ü')
    m.box(7, 12, 7, 13, ' '); m.put(7, 14, 'Ñ')
    m.box(8, 14, 22, 14, ' '); m.put(23, 14, 'Ü')
    m.box(14, 0, 14, 8); m.box(14, 9, 14, 12, 'Ä')
    m.box(23, 0, 23, 8); m.box(23, 9, 23, 11, 'Ä')
    m.put(10, 11, 'Ō')
    m.put(1, 11, 'P'); m.put(28, 11, 'E')
    return m

@part
def q5():
    """5 Kış yüzücüleri: sana su, bloğa buz"""
    m = M(40)
    m.box(0, 7, 39, 23)
    m.box(6, 0, 6, 6)
    m.row(4, 7, 'ZZ#ZZ'); m.box(4, 8, 8, 9, 'W')
    m.row(14, 7, 'ZZZZ'); m.box(14, 8, 17, 8, 'W')
    m.box(21, 7, 21, 8, ' ')
    m.box(22, 0, 39, 6)
    m.box(18, 9, 39, 13, ' ')
    m.box(18, 14, 27, 15, '~')
    m.put(11, 6, 'Ō')
    m.put(7, 5, '='); m.put(7, 4, 'ō')
    m.put(1, 6, 'P'); m.put(36, 13, 'E')
    return m

@part
def q6():
    """6 Buz ve Kar Dünyası: S kaydırağı; zemini sen yıkıyorsun"""
    m = M(36)
    m.box(0, 0, 35, 23)
    m.box(1, 0, 20, 4, ' ')
    m.box(1, 5, 5, 5); m.box(6, 5, 17, 5, 'X'); m.box(18, 5, 20, 5, ' ')
    m.box(4, 6, 20, 9, ' ')
    m.box(5, 10, 15, 10, 'X')
    m.box(4, 10, 4, 12, ' ')
    m.box(1, 13, 35, 17, ' ')
    m.box(1, 18, 10, 18, '^')
    m.put(3, 4, 'Ō'); m.put(1, 4, 'P')
    m.put(9, 2, 'ō')
    m.put(32, 17, 'E')
    return m

@part
def q7():
    """Meydan, Buz Sarayı: ağırlık, dolgu, ada"""
    m = M(38)
    m.box(0, 0, 2, 16); m.box(0, 20, 37, 23)
    m.box(6, 13, 37, 23)
    m.box(6, 7, 10, 8)                        # galeri
    m.box(11, 13, 11, 14, ' '); m.box(13, 14, 16, 14, ' '); m.put(16, 13, ' ')
    m.row(11, 15, 'ëÏëëëë')
    m.put(16, 13, 'Ō')                        # A (dolgu): bir satır yukarı yazılır
    m.put(15, 12, 'Ō')                        # C
    m.put(8, 6, 'Ō')                          # B
    m.box(22, 13, 22, 14, ' ')                # H
    m.box(23, 0, 37, 14)
    m.box(19, 15, 37, 19, ' ')
    m.box(19, 20, 28, 20, '^')
    m.box(15, 18, 18, 19, ' '); m.put(18, 18, '%'); m.put(18, 19, '%'); m.put(16, 19, '!')
    m.put(4, 9, 'ō')
    m.put(1, 19, 'P'); m.put(35, 19, 'E')
    return m

if __name__ == '__main__':
    for k in sys.argv[1:] or list(MAPS):
        m = MAPS[k](); m.save(k); print(f'== {k}: {MAPS[k].__doc__}'); m.show()
