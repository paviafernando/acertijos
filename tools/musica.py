# Música original para Acertijos, tocada con muestras de instrumentos reales (FluidR3 GM, CC BY 3.0)
import numpy as np, subprocess, os, soundfile as sf
SR=44100; I='/home/claude/canta/inst/'; NN={'C':0,'Eb':3,'Gb':6,'A':9}; C={}
def smp(inst,key):
    k=(inst,key)
    if k not in C:
        w=f'/tmp/{inst}_{key}.wav'
        if not os.path.exists(w): subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{I}{inst}/{key}.mp3','-ar',str(SR),'-ac','1',w],check=True)
        a,_=sf.read(w); n=np.argmax(np.abs(a)>0.004); C[k]=a[max(0,n-60):]
    return C[k]
def note(inst,m,dur,vel=1,rel=0.18):
    b=min(((abs(12*(o+1)+NN[n]-m),n,o) for n in NN for o in range(2,8) if not(n!='C' and o==7)),key=lambda x:x[0]); base=12*(b[2]+1)+NN[b[1]]; a=smp(inst,b[1]+str(b[2])); r=2**((m-base)/12)
    n=int(min(len(a)/r-2,(dur+rel)*SR)); x=np.arange(n)*r; i=x.astype(int); f=x-i; y=a[i]*(1-f)+a[i+1]*f; e=np.ones(n); k=int(rel*SR); 
    if n>k: e[-k:]=np.linspace(1,0,k)**1.5
    return y*e*vel
class Mix:
    def __init__(s,bpm,beats): s.b=60/bpm; s.n=int(beats*s.b*SR); s.L=np.zeros(s.n); s.R=np.zeros(s.n)
    def add(s,inst,beat,m,dur,vel=1,pan=0,rel=0.18):
        y=note(inst,m,dur*s.b,vel,rel); p=int(beat*s.b*SR); i=(p+np.arange(len(y)))%s.n   # la cola vuelve al principio: loop sin cortes
        np.add.at(s.L,i,y*np.sqrt((1-pan)/2)*1.2); np.add.at(s.R,i,y*np.sqrt((1+pan)/2)*1.2)
    def perc(s,beat,kind,vel):
        rng=np.random.default_rng(int(beat*97)+7); n=int(.12*SR); t=np.arange(n)/SR
        y={'sh':rng.standard_normal(n)*np.exp(-t*60)*0.10,'cl':np.sin(2*np.pi*1900*t)*np.exp(-t*90)*0.22,'bd':np.sin(2*np.pi*(55+70*np.exp(-t*40))*t)*np.exp(-t*22)*0.8}[kind]
        if kind=='sh': y=np.diff(y,prepend=0)
        p=int(beat*s.b*SR); i=(p+np.arange(n))%s.n; np.add.at(s.L,i,y*vel); np.add.at(s.R,i,y*vel*0.9)
    def out(s,name,rv=0.18):
        for ch in ('L','R'):
            x=getattr(s,ch); w=np.zeros_like(x)
            for d,g in ((.031,.5),(.047,.42),(.071,.34),(.113,.26),(.171,.19),(.263,.13),(.387,.08)):
                w+=np.roll(x,int((d+(0.004 if ch=='R' else 0))*SR))*g
            setattr(s,ch,x+w*rv*1.6)
        a=np.stack([s.L,s.R],1); a/=np.abs(a).max()/0.86; sf.write(f'/tmp/{name}.wav',a,SR)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'/tmp/{name}.wav','-af','loudnorm=I=-19:TP=-2','-ar','44100','-b:a','96k',f'/home/claude/acertijos/music/{name}.mp3'],check=True); print(name,round(len(a)/SR,1),'s')
os.makedirs('/home/claude/acertijos/music',exist_ok=True)
G,M,F,P,A,V='acoustic_guitar_nylon','marimba','flute','acoustic_grand_piano','tango_accordion','violin'
# ---- menú: juguetón, en Sol, con marimba y acordeón
def menu():
    m=Mix(116,64); ch=[(43,[59,62,67]),(40,[59,64,67]),(48,[60,64,67]),(50,[60,62,66])]*2+[(48,[60,64,67]),(50,[62,66,69]),(47,[59,62,66]),(40,[59,64,67]),(45,[60,64,69]),(50,[60,62,66]),(43,[59,62,67]),(50,[60,62,66])]
    for b,(ba,c) in enumerate(ch):
        o=b*4; m.add(G,o,ba,1.2,.85); m.add(G,o+2,ba+7 if ba+7<55 else ba-5,1,.7)
        for q in (1,3): [m.add(G,o+q+j*.02,n,.45,.42,-.35,.1) for j,n in enumerate(c)]
        for q in (0,1,2,3): m.perc(o+q+.5,'sh',.8); 
        m.perc(o,'bd',.45); m.perc(o+2,'bd',.35); m.perc(o+1,'cl',.25); m.perc(o+3,'cl',.3)
    mel=[(0,67),(.5,71),(1,74),(1.5,71),(2,76),(3,74),(4,71),(4.5,67),(5,71),(6,69),(6.5,67),(7,64),(8,67),(8.5,72),(9,76),(9.5,72),(10,74),(11,72),(12,69),(12.5,66),(13,69),(14,74),(15,72)]
    for r in (0,16):
        for t,n in mel: m.add(M,r+t,n,.5,.95,.25); 
        if r: 
            for t,n in mel[::2]: m.add(F,r+t,n+12,.45,.22,-.1)
    B=[(0,76,1),(1,79,.5),(1.5,76,.5),(2,72,2),(4,74,1),(5,78,.5),(5.5,74,.5),(6,69,2),(8,71,1),(9,74,1),(10,78,1),(11,74,1),(12,76,3),(16,72,1),(17,76,.5),(17.5,72,.5),(18,69,2),(20,74,1),(21,72,1),(22,69,1),(23,66,1),(24,67,1.5),(25.5,71,.5),(26,74,2),(28,72,1),(29,69,1),(30,66,1),(31,69,1)]
    for t,n,d in B: m.add(A,32+t,n,d*.92,.42,-.2,.1); m.add(M,32+t,n,.4,.6,.3)
    for k in range(8): m.add(P,32+k*4,[72,74,71,76,69,74,71,74][k],3,.25,.4)
    m.out('menu')
# ---- pensar: tranquila, en Re dórico, deja lugar para la cabeza
def pensar():
    m=Mix(76,64); ch=[(50,[57,60,65]),(43,[59,62,67]),(48,[60,64,67]),(45,[60,64,67])]*2+[(46,[58,62,65]),(48,[60,64,67]),(50,[57,62,65]),(50,[57,60,64]),(46,[58,62,65]),(43,[58,62,67]),(45,[57,61,64]),(45,[57,61,67])]
    for b,(ba,c) in enumerate(ch):
        o=b*4; m.add(G,o,ba,3.6,.7,-.1,.5); arp=[c[0],c[1],c[2],c[1],c[0]+12,c[2],c[1],c[2]]
        for k,n in enumerate(arp): m.add(G,o+k*.5,n,1.1,.34+(.08 if k%4==0 else 0),-.3,.4)
        if b%2==0: m.add(P,o,c[2]+12,3.5,.22,.35,.8); m.add(P,o+2,c[1]+12,2,.17,.35,.8)
        m.perc(o+1.5,'cl',.10); m.perc(o+3,'cl',.13)
    me=[(4,74,1.5),(5.5,76,.5),(6,77,1),(7,76,1),(8,72,3),(12,69,1),(13,72,1),(14,71,1),(15,67,1),(16,69,3),(20,71,1),(21,74,1),(22,79,2),(24,76,3),(28,72,1),(29,69,1),(30,64,2)]
    for t,n,d in me: m.add(M,t,n,1,.55,.25,.5)
    f=[(32,77,2),(34,74,1),(35,70,1),(36,72,3),(40,69,1.5),(41.5,74,.5),(42,77,2),(44,76,3),(48,74,1),(49,77,1),(50,82,2),(52,79,3),(56,76,1),(57,73,1),(58,69,2),(60,73,1),(61,76,1),(62,79,2)]
    for t,n,d in f: m.add(F,t,n,d*.95,.26,.15,.35)
    m.out('pensar',.3)
# ---- noche: el puente, misterio suave
def noche():
    m=Mix(66,48); ch=[(45,[57,60,64]),(45,[57,60,64]),(41,[57,60,65]),(41,[57,60,65]),(38,[57,62,65]),(38,[57,62,65]),(40,[56,59,64]),(40,[56,62,64]),(45,[57,60,64]),(43,[59,62,67]),(41,[57,60,65]),(40,[56,59,64])]
    for b,(ba,c) in enumerate(ch):
        o=b*4; m.add(P,o,ba,3.8,.45,-.1,.8); [m.add(V,o,n,4,.06,.2,.5) for n in c]
        for k,n in enumerate([c[0]+12,c[2]+12,c[1]+12,c[2]+12]): m.add(M,o+k+.5*(k%2),n,1.4,.36,.35-.2*k,.6)
        m.perc(o+2,'cl',.1)
    for t,n,d in [(4,76,2),(6,72,1),(7,71,1),(8,69,4),(16,77,2),(18,74,2),(20,72,1),(21,71,1),(22,68,2),(24,71,2),(26,68,2),(32,72,1),(33,76,1),(34,81,2),(36,79,2),(38,74,2),(40,77,2),(42,72,2),(44,71,1),(45,68,1),(46,64,2)]: m.add(F,t,n,d*.95,.24,-.1,.5)
    m.out('noche',.42)
menu(); pensar(); noche()
