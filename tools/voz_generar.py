import json, os, sys, subprocess, numpy as np, soundfile as sf
from voz_motor import *
O='/home/claude/voz_src/'; L=json.load(open(D+'lineas.json')); lang=sys.argv[1]; T=es() if lang=='es' else en(); os.makedirs(O+lang,exist_ok=True)
for x in L:
    f=O+lang+'/'+x['k']+'.mp3'; h=D+'txt_'+lang+'_'+x['k']+'.txt'
    if os.path.exists(f) and os.path.exists(h) and open(h).read()==x[lang]: continue
    a=T.generate(x[lang],sid=28 if lang=='es' else 3,speed=0.92 if lang=='es' else 0.95); s=np.array(a.samples); s=np.concatenate([np.zeros(int(.06*a.sample_rate)),s,np.zeros(int(.15*a.sample_rate))])
    sf.write(D+'tmp_%s.wav'%lang,s,a.sample_rate)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',D+'tmp_%s.wav'%lang,'-af','loudnorm=I=-17:TP=-1.5:LRA=9','-ar','22050','-ac','1','-b:a','40k',f],check=True); open(h,'w').write(x[lang])
print('LISTO',lang)
