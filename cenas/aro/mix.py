import json
config=json.load(open("projeto.json"))
import numpy as np, soundfile as sf
from scipy.signal import resample,butter,sosfilt
R=44100
mix=np.zeros((round(config['frames']*R/config['fps']),2));rng=np.random.default_rng(15)
stems={}
track='Passos e aro'
def clip(name):
 a,sr=sf.read(name+'.wav',always_2d=True)
 x=a.mean(1)
 x=sosfilt(butter(2,65,fs=sr,btype='highpass',output='sos'),x)
 first=np.flatnonzero(abs(x)>.13*abs(x).max())[0]
 return x[max(0,first-900):]
def add(start,x,gain,pan=0,rate=1,dur=20):
 if rate!=1:x=resample(x,int(len(x)/rate))
 i=round(start*R);x=x[:min(len(mix)-i,int(dur*R))]
 y=x/max(1e-8,abs(x).max())*gain
 ramp=np.minimum(1,np.minimum(np.arange(len(y))/(R*.006),np.arange(len(y))[::-1]/(R*.028)))
 stems.setdefault(track,np.zeros_like(mix))[i:i+len(y)]+=np.outer(y*ramp,np.sqrt([1-pan,1+pan]))
def fx(at,d,f,g,vol,pan=0,noisy=0,attack=0):
 t=np.arange(int(R*d))/R
 y=np.sin(2*np.pi*(f*t+(g-f)*t*t/(2*d)))
 z=sosfilt(butter(2,min(8000,max(f,g)*4),fs=R,output='sos'),rng.normal(size=len(t)))
 env=(np.sin(np.pi*t/d)**1.4 if attack else np.exp(-5*t/d))
 add(at,(y*(1-noisy)+z*noisy)*env,vol,pan)
steps=clip('passos')
add(.02,steps,.21,-.16,.89,2.44)
add(3.02,steps,.31,.18,1.24,3.32)
for i,t in enumerate(np.arange(.13,6.25,.16)):
 if 2.48<t<3:continue
 fx(t,.087,230,67,.13 if t<3 else .09,.1,.58)
 if i%3==0:fx(t,.13,1660,1450,.045,.46,.03)
for t in np.arange(3.8,6.25,.095):fx(t,.077,340,101,.097,-.4,.63)
track='Latido'
add(2.36,clip('latido'),.63,-.52,1,3.55)
track='Susto e salto'
fx(2.48,.23,440,1420,.21,-.12,.04,1)
fx(2.69,.24,1450,710,.12,-.12,.05,1)
fx(3,.48,480,1300,.17,0,1,1)
for i in range(6):fx(5.84+.058*i,.34,1100-117*i,120,.24,-.7+.22*i,1,1)
track='Nuvem'
fx(6.32,.38,188,34,.64,.15,.25)
add(6.4,clip('confusao'),.41,0,1,1.92)
for i in range(11):
 t=6.42+i*.16
 fx(t,.21,410 if i%3 else 157,73,.27,.27*np.sin(i*2),.46)
 if i%3==2:fx(t,.18,790,1510,.15,.16,0,1)
fx(8.24,.36,200,48,.55,0,.26)
fx(8.49,.22,420,1080,.18,.08,.04,1)
track='Risada'
add(8.71,clip('risada'),.44,-.23,1,4.22)
track='Lambidas'
lick=sf.read('lambida.wav',always_2d=True)[0].mean(1)
for i in range(9):
 t=8.25+(2*i+1)*np.pi/13
 offset=[.36,.87,1.46,2.25,3.0][i%5]
 add(t-.11,lick[int(offset*R):int((offset+.33)*R)],.32,.14,1+.04*np.sin(i*5))
 fx(t-.112,.135,350,831,.138,.13,.47,1)
 fx(t,.09,519,190,.156,.15,.37)
for n,(label,x) in enumerate(stems.items()):
 sf.write('faixa-'+config['tracks'][n]+'.wav',x,R)
 mix+=x
mix=np.tanh(1.63*mix)
mix[-8000:]*=np.linspace(1,0,8000)[:,None]
sf.write('efeitos.wav',mix*.94/abs(mix).max(),R)
