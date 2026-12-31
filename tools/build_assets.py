# Arma las hojas de sprites, los objetos y los íconos a partir de los renders (tools/arte/*.py)
import json, os, sys
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
A='/home/claude/art/'; R='/home/claude/acertijos/'; FE='/home/claude/src3d/fe/package/assets/'; T3='/home/claude/triples/assets/ui/'
def boost(im,c=1.22,k=1.06):
    a=im.getchannel('A'); r=ImageEnhance.Contrast(ImageEnhance.Color(im.convert('RGB')).enhance(c)).enhance(k); r.putalpha(a); return r
def crop(im,p=2):
    b=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); return (max(0,b[0]-p),max(0,b[1]-p),min(im.width,b[2]+p),min(im.height,b[3]+p))
# alto en "unidades" del juego (una persona grande ≈ 1.9)
HT=dict(lobo=1.42,zorro=1.25,huesito=1.4,perro=1.4,vaca=1.62,burro=1.8,cerdo=1.2,oveja=1.42,granjero=2.0,mama=1.92,papa=1.96,nena=1.5,nene=1.5,rey=2.1,reina=1.98,principe=1.6,principe2=1.6,princesa=1.6,princesa2=1.6,guardia=2.0,ladron=1.92,rana1=1.0,rana2=1.0)
MAXH=250
meta={}
import re
fs=os.listdir(A+'spr'); names=sorted({f.rsplit('_',2)[0] for f in fs})
for n in names:
    fr=sorted([f for f in fs if f.rsplit('_',2)[0]==n],key=lambda f:(f.split('_')[-2],int(f.split('_')[-1][:-4]))); ims=[Image.open(A+'spr/'+f).convert('RGBA') for f in fr]
    bs=[crop(i) for i in ims]; b=(min(x[0] for x in bs),min(x[1] for x in bs),max(x[2] for x in bs),max(x[3] for x in bs))
    elev=12 if n.startswith('rana') else (9 if n in ('lobo','zorro','huesito','perro','vaca','burro','cerdo','oveja') else 8)
    ground=192+0.44*np.cos(np.radians(elev))/1.12*384
    i0=[k for k,f in enumerate(fr) if '_i_0' in f][0]; h0=ground-bs[i0][1]     # alto del personaje parado
    k=min(1,MAXH/(b[3]-b[1])); w,h=round((b[2]-b[0])*k),round((b[3]-b[1])*k); cols=min(len(ims),7); rows=-(-len(ims)//cols)
    S=Image.new('RGBA',(w*cols,h*rows)); idx={}
    for q,(f,im) in enumerate(zip(fr,ims)):
        S.paste(boost(im).crop(b).resize((w,h),Image.LANCZOS),((q%cols)*w,q//cols*h)); an,num=f[:-4].split('_')[-2:]; idx.setdefault(an,[]).append(q)
    S.save(R+f'img/c/{n}.webp',quality=86,method=6)
    meta[n]=dict(w=w,h=h,cols=cols,ax=round((192-b[0])*k,1),ay=round((ground-b[1])*k,1),u=round(HT[n]/(h0*k),6),ht=HT[n],a=idx)
P={}
for n in ('balsa','remo','planta','hoja','moneda','balde','bal_base','bal_brazo','bal_plato','aro1','aro2','aro3','aro4','aro5','palo','bandera','farol','vasija','cofre'):
    im=boost(Image.open(A+f'prop/{n}.png').convert('RGBA')); 
    if n.startswith('aro'): b=crop(im)
    else: b=crop(im)
    im=im.crop(b); im.save(R+f'img/p/{n}.webp',quality=88,method=6); P[n]=[im.width,im.height]
for n in ('logo_es','logo_en'):
    im=boost(Image.open(A+f'prop/{n}.png').convert('RGBA'),1.25,1.08); im=im.crop(crop(im,12)); a=im.getchannel('A'); d=a.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1)); o=Image.new('RGBA',im.size,(20,10,45,255)); o.putalpha(d); o.alpha_composite(im); o=o.resize((900,round(900*o.height/o.width)),Image.LANCZOS); o.save(R+f'img/ui/{n}.webp',quality=90,method=6)
# íconos Fluent 3D (MIT) con contorno grueso, para que combinen con el resto
def ink(im,w=5,s=160):
    im=im.convert('RGBA'); im.thumbnail((s-2*w-2,s-2*w-2),Image.LANCZOS); c=Image.new('RGBA',(s,s)); c.paste(im,((s-im.width)//2,(s-im.height)//2)); a=c.getchannel('A').point(lambda v:255 if v>90 else 0); d=a.filter(ImageFilter.MaxFilter(2*w+1)).filter(ImageFilter.GaussianBlur(.8)); o=Image.new('RGBA',(s,s),(20,10,45,255)); o.putalpha(d); o.alpha_composite(c); return o
IC=dict(pista='1f4a1',lupa='1f50d',libro='1f4d6',ojo='1f440',deshacer='21a9-fe0f',cerebro='1f9e0',gota='1f4a7',basura='1f6ae',torta='1f370',flor='1f337',leche='1f95b',tesoro='1f4b0',maceta='1f3fa',relampago='26a1',reloj='23f1-fe0f',balanzaI='2696-fe0f',puerta='1f6aa',corazon='1f496',brillo='2728',calavera='1f635-200d-1f4ab',galera='1f3a9',coronaI='1f451',graduado='1f393',casco='26d1-fe0f',gorra='1f9e2',sombrero='1f452',lentes='1f576-fe0f',mono='1f380',megafono='1f4e3',si='2705',no='274c',duda='2753',trebol='1f340',fuego='1f525',mano='1f446',amigos='1f46a',turnos='1f501',mapa='1f5fa-fe0f',perchero='1f9e3',hueso='1f9b4',regalo='1f381',signo='2757',narrador='1f5e3-fe0f',luna='1f319',hada='1fa84')
for n,c in IC.items():
    f=FE+c+'.webp'
    if not os.path.exists(f): f=FE+c.replace('-fe0f','')+'.webp'
    if not os.path.exists(f): print('FALTA',n,c); continue
    ink(Image.open(f)).save(R+f'img/ui/{n}.webp',quality=88,method=6)
# íconos y avatares que Fernando hizo para Triples (mismo estilo)
for n in 'moneda estrella jugar volver pausa inicio ok candado sonido mudo musica nuevo editar rotar opciones princesa podio medalla pantalla qr facil normal pro robot'.split():
    im=Image.open(T3+n+'.webp').convert('RGBA'); im.thumbnail((160,160)); im.save(R+f'img/ui/{n}.webp' if n!='moneda' else R+'img/ui/monedaI.webp',quality=88,method=6)
for f in os.listdir(T3):
    if f.startswith('a_'): im=Image.open(T3+f).convert('RGBA'); im.thumbnail((160,160)); im.save(R+'img/ui/'+f,quality=88,method=6)
# íconos de los mundos: composiciones con los sprites del juego
def spr(n,an='i',k=0,flip=False):
    m=meta[n]; q=m['a'][an][k]; S=Image.open(R+f'img/c/{n}.webp'); x,y=(q%m['cols'])*m['w'],q//m['cols']*m['h']; i=S.crop((x,y,x+m['w'],y+m['h'])); i=i.crop(crop(i)); return i.transpose(Image.FLIP_LEFT_RIGHT) if flip else i
os.makedirs(R+'img/t',exist_ok=True)
for n in meta: i=spr(n); i.thumbnail((170,170),Image.LANCZOS); i.save(R+f'img/t/{n}.webp',quality=86,method=6)
def pr(n): return Image.open(R+f'img/p/{n}.webp').convert('RGBA')
def comp(name,parts,s=256):
    c=Image.new('RGBA',(s,s))
    for im,w,cx,by in parts:
        h=round(im.height*w/im.width); c.alpha_composite(im.resize((w,h),Image.LANCZOS),(max(0,round(cx-w/2)),max(0,round(by-h))))
    c.save(R+f'img/ui/{name}.webp',quality=88,method=6)
comp('w_rio',[(spr('oveja'),150,88,190),(spr('lobo',flip=True),150,170,196),(pr('balsa'),250,128,246)])
comp('w_baldes',[(pr('balde'),150,92,250),(pr('balde'),100,196,250)]); comp('w_ranas',[(pr('hoja'),236,128,240),(spr('rana1'),190,124,200)])
comp('w_puente',[(spr('zorro'),180,104,246),(pr('farol'),96,200,246)]); comp('w_torre',[(pr('palo'),50,128,236),(pr('aro5'),236,128,244),(pr('aro4'),196,128,206),(pr('aro3'),158,128,172),(pr('aro2'),122,128,142),(pr('aro1'),90,128,116)])
comp('w_balanza',[(pr('bal_base'),110,128,248),(pr('bal_brazo'),236,128,72),(pr('bal_plato'),100,56,140),(pr('bal_plato'),100,200,140),(pr('moneda'),50,56,122),(pr('moneda'),50,200,122)])
c=pr('farol'); c.thumbnail((150,150)); q=Image.new('RGBA',(160,160)); q.alpha_composite(c,((160-c.width)//2,5)); q.save(R+'img/ui/farolI.webp',quality=88)
comp('w_quien',[(spr('huesito'),220,116,250),(Image.open(R+'img/ui/lupa.webp'),120,190,226)])
im=Image.new('RGBA',(512,512),(255,159,28,255)); h=spr('huesito'); h=h.resize((400,round(h.height*400/h.width)),Image.LANCZOS); im.alpha_composite(h,(40,512-h.height-20)); b=Image.open(R+'img/ui/pista.webp').resize((190,190)); im.alpha_composite(b,(300,10)); im.convert('RGB').save(R+'icon-512.png'); im.convert('RGB').resize((192,192),Image.LANCZOS).save(R+'icon-192.png')
SC=json.load(open(A+'bg/scenes.json')); bg=[]
for f in os.listdir(A+'bg'):
    if f.endswith('.png'):
        im=Image.open(A+'bg/'+f).convert('RGB')
        if im.width<800: continue
        n=f[:-4]; im=ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.16)).enhance(1.04); im.save(R+f'img/bg/{n}.webp',quality=82,method=6); bg.append(n)
open(R+'js/arte.js','w').write('/* generado por tools/build_assets.py */\nwindow.ARTE='+json.dumps(dict(c=meta,p=P,s=SC),separators=(',',':'))+';\n')
print('fondos',sorted(bg)); print({k:round(sum(os.path.getsize(os.path.join(d,f)) for d,_,ff in os.walk(R+k) for f in ff)/1e6,2) for k in ('img/c','img/p','img/ui','img/bg','voz','music')})
