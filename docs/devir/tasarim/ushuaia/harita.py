# küçük harita kurucu: satır x sütun ızgarası, dikdörtgen doldurma; dosyaya yazar ve cetvelle basar
import sys
class M:
    def __init__(s,w,h=24): s.w=w; s.h=h; s.g=[[' ']*w for _ in range(h)]
    def r(s,y0,y1,x0,x1,c='#'):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1): s.g[y][x]=c
        return s
    def t(s,y,x,text):
        for i,c in enumerate(text): s.g[y][x+i]=c
        return s
    def rows(s): return [''.join(r) for r in s.g]
    def save(s,name,top=0):
        open(name,'w').write('\n'.join(s.rows()[top:])+'\n')
    def show(s,top=0):
        print('    '+''.join(str(x//10) if x%10==0 else ' ' for x in range(s.w)))
        print('    '+''.join(str(x%10) for x in range(s.w)))
        for y,r in enumerate(s.rows()):
            if y>=top: print(f'{y:3d} '+r)
