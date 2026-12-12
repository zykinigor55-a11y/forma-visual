#!/usr/bin/env python3
"""Generate branded install icons and link cover from the existing embedded logo.
No third-party packages, network requests or changes to source photographs."""
import base64, re, struct, sys, zlib
from pathlib import Path
root = Path(sys.argv[1] if len(sys.argv)>1 else '.')
html = (root/'index.html').read_text(encoding='utf-8')
data = base64.b64decode(re.search(r"const LOGO='data:image/png;base64,([^']+)'",html).group(1))
assert data[:8] == b'\x89PNG\r\n\x1a\n'
w,h,depth,color,_,_,interlace = struct.unpack('>IIBBBBB',data[16:29])
assert depth==8 and color==6 and interlace==0, 'Unsupported logo PNG'
i=8; chunks=[]
while i<len(data):
    n=struct.unpack_from('>I',data,i)[0]
    if data[i+4:i+8]==b'IDAT': chunks.append(data[i+8:i+8+n])
    i+=n+12
raw=zlib.decompress(b''.join(chunks)); stride=w*4
assert len(raw)==h*(stride+1)
pixels=[]; prev=bytearray(stride)
def paeth(a,b,c):
    p=a+b-c; pa,pb,pc=abs(p-a),abs(p-b),abs(p-c)
    return a if pa<=pb and pa<=pc else b if pb<=pc else c
for y in range(h):
    j=y*(stride+1); f=raw[j]; row=bytearray(raw[j+1:j+1+stride])
    if f:
        for x in range(stride):
            a=row[x-4] if x>=4 else 0; b=prev[x]; c=prev[x-4] if x>=4 else 0
            v=a if f==1 else b if f==2 else (a+b)//2 if f==3 else paeth(a,b,c)
            row[x]=(row[x]+v)&255
    pixels.append(row); prev=row
# Trim transparent margins, keeping the original brand artwork.
x0,y0,x1,y1=w,h,0,0
for y,row in enumerate(pixels):
    for x in range(w):
        if row[x*4+3]>16:
            x0=min(x0,x); y0=min(y0,y); x1=max(x1,x+1); y1=max(y1,y+1)
assert x1>x0 and y1>y0
def chunk(tag,b):
    return struct.pack('>I',len(b))+tag+b+struct.pack('>I',zlib.crc32(tag+b)&0xffffffff)
def icon(name,W,H,fraction):
    bg=(26,33,30)
    ww,hh=x1-x0,y1-y0
    scale=min(W*fraction/ww,H*fraction/hh)
    dw,dh=max(1,round(ww*scale)),max(1,round(hh*scale))
    dx,dy=(W-dw)//2,(H-dh)//2
    rows=[]
    for y in range(H):
        row=bytearray(bg*W)
        if dy<=y<dy+dh:
            sy=y0+min(hh-1,int((y-dy+.5)*hh/dh))
            for x in range(dx,dx+dw):
                sx=x0+min(ww-1,int((x-dx+.5)*ww/dw))
                r,g,b,a=pixels[sy][sx*4:sx*4+4]
                row[x*3:x*3+3]=bytes((v*a+base*(255-a)+127)//255 for v,base in zip((r,g,b),bg))
        rows.append(b'\0'+row)
    result=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W,H,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows),9))+chunk(b'IEND',b'')
    (root/name).write_bytes(result)
    print(name,W,H)
icon('icon-192.png',192,192,.76)
icon('icon-512.png',512,512,.69)
icon('share-cover.png',1200,630,.74)
