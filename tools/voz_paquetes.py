# Junta las frases en un archivo por mundo e idioma (voz/es-rio.mp3…) y anota dónde empieza cada una en js/voces.js
import json, os, re, sys
S=sys.argv[1] if len(sys.argv)>1 else '/home/claude/voz_src/'; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); W=dict(r='rio',b='baldes',f='ranas',p='puente',t='torre',c='balanza',q='quien'); I={}
for l in ('es','en'):
    packs={}; I[l]={}
    for f in sorted(os.listdir(S+l)):
        k=f[:-4]; m=re.match(r'^([rbfptcq])\d+(_|$)',k); p=W[m.group(1)] if m else 'comun'; d=open(S+l+'/'+f,'rb').read(); b=packs.setdefault(p,bytearray()); I[l][k]=[p,len(b),len(d)]; b+=d
    for p,b in packs.items(): open(f'{R}/voz/{l}-{p}.mp3','wb').write(b); print(l,p,len(b)//1024,'KB')
open(R+'/js/voces.js','w').write('/* generado por tools/voz_paquetes.py */\nwindow.VOCES='+json.dumps(I,separators=(',',':'))+';\n')
