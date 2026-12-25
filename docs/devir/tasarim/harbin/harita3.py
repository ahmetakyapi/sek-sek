from harita import M
def q6b():
    """6 S kaydırağı, kısa"""
    m = M(32)
    m.box(0, 0, 31, 23); m.box(1, 0, 15, 4, ' ')
    m.box(6, 5, 12, 5, 'X'); m.box(13, 5, 15, 5, ' ')
    m.box(4, 6, 15, 9, ' '); m.box(5, 10, 10, 10, 'X'); m.box(4, 10, 4, 12, ' ')
    m.box(5, 11, 10, 12, ' ')
    m.box(1, 13, 31, 17, ' '); m.box(5, 13, 31, 13); m.box(5, 13, 31, 13, '#')
    m.box(1, 14, 31, 17, ' '); m.box(1, 18, 10, 18, '^')
    m.put(3, 4, 'Ō'); m.put(1, 4, 'P'); m.put(8, 2, 'ō'); m.put(28, 17, 'E')
    return m
def q6c():
    """6 basamaklı kaskat (yedek): hep sağa"""
    m = M(40)
    m.box(0, 0, 39, 23); m.box(1, 0, 11, 4, ' ')
    m.box(5, 5, 10, 5, 'X'); m.put(11, 5, ' ')
    m.box(8, 6, 20, 9, ' '); m.box(13, 10, 19, 10, 'X'); m.box(13, 11, 19, 12, ' ')
    m.box(20, 10, 20, 13, ' ')
    m.box(17, 14, 39, 17, ' '); m.box(17, 18, 26, 18, '^')
    m.put(3, 4, 'Ō'); m.put(1, 4, 'P'); m.put(8, 6, 'ō'); m.put(36, 17, 'E')
    return m
for f in (q6b, q6c): m = f(); m.save(f.__name__); print(f.__doc__); m.show()
