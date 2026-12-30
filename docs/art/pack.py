# raw figures -> art/*.webp for the game, and the table of their places (units, origin = rope point)
import os,json,glob,re
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates as MC, label
R=os.environ.get('RAW','raw/'); OUT='../../art/'; os.makedirs(OUT,exist_ok=True); T={}; S=1/3
def load(n): 
    a=np.asarray(Image.open(R+n+'.png').convert('RGBA')).astype('f4')/255; m=json.load(open(R+n+'.json')); return a,m['box'],m['q'],m
def white(a): # snow and paint without the cream of the sun
    c=a[...,:3]; mx=c.max(-1); mn=c.min(-1); s=(mx-mn)/np.maximum(mx,1e-3); w=np.clip((.20-s)/.10,0,1)*np.clip((mx-.45)/.2,0,1); w=w*w*(3-2*w); t=np.stack([mx*.985,mx*.993,mx],-1); t=t+(1-t)*np.clip((mx-.95)/.05,0,1)[...,None]; a[...,:3]=c*(1-w[...,None])+t*w[...,None]; return a
def shade(a,alone): # cast shadows: slate instead of black, and no veil around them
    al=a[...,3]; dark=np.ones_like(al) if alone else np.clip((.10-a[...,:3].max(-1))/.05,0,1)*np.clip((.93-al)/.05,0,1); k=np.clip((al-.10)/.90,0,1)*.62; a[...,3]=al*(1-dark)+k*dark; a[...,:3]=a[...,:3]*(1-dark[...,None])+np.array([.16,.21,.27])*dark[...,None]; return a
def save(n,a,box,q,qual=88,crop=True,tip=False):
    if crop:
        ys,xs=np.where(a[...,3]>.02); y0,y1,x0,x1=max(ys.min()-1,0),min(ys.max()+2,a.shape[0]),max(xs.min()-1,0),min(xs.max()+2,a.shape[1]); a=a[y0:y1,x0:x1]
    else: x0=y0=0
    Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'),'RGBA').save(OUT+n+'.webp',quality=qual,alpha_quality=80,method=6); T[n]=[round(box[0]+x0/q,1),round(box[2]+y0/q,1),round(a.shape[1]/q,1),round(a.shape[0]/q,1)]
    if tip: r=int(np.where((a[...,3]>.9).any(1))[0][0]); c=np.where(a[r+4,:,3]>.9)[0]; print(n,'tip',round(T[n][0]+c.mean()/q,1),round(T[n][1]+r/q,1))
for f in sorted(glob.glob(R+'*.png')):
    n=os.path.basename(f)[:-4]
    if not os.path.exists(R+n+'.json') or n=='snow' or 'walk' in n: continue
    a,b,q,_=load(n); a=a if n[:2] in('f-','g-') or n[:4]=='bag-' else white(a); al=n.endswith('-shade')
    if al or n=='post' or n[:-1] in('fir','rock','peak'): a=shade(a,al)
    if n[:-1] in('rock','peak'): # only the shadow that falls to the right, no loose bits
        dk=(a[...,:3].max(-1)<.30)&(a[...,3]<.64); xx=np.arange(a.shape[1])/q+b[0]; mid=np.average(np.broadcast_to(xx,a.shape[:2]),weights=(a[...,3]>.9)); a[...,3][dk&(xx[None]<mid)]=0;
        if n[:-1]!='rock': m=a[...,:3].max(-1); e=(m<.66)&(a[...,3]>=.64); a[...,3][e&(xx[None]<mid)]=0; a[...,:3][e&(xx[None]>=mid)]=[.80,.82,.85]
        lb,_=label(a[...,3]>.02); big=np.argmax(np.bincount(lb.ravel())[1:])+1; a[...,3][lb!=big]=0
    if al: # a shadow cut off by the edge of its picture fades out there
        H_,W_=a.shape[:2]; e=int(34*q); yy=np.arange(H_)[:,None]; xx=np.arange(W_)[None]
        for edge,d in((a[:,2,3],xx),(a[:,-3,3],W_-1-xx),(a[2,:,3],yy),(a[-3,:,3],H_-1-yy)):
            if edge.max()>.05: print(n,'fades'); t=np.clip(d/e,0,1); a[...,3]*=t*t*(3-2*t)
    if n=='top': # its foot runs out into the white of the hill: to the left the layers of the slope show through, under the peak they end behind it
        yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]/q; xx=xx+b[0]; yy=yy+b[2]; st=lambda v:(lambda t:t*t*(3-2*t))(np.clip(v,0,1)); d=yy-(310-np.minimum(xx,0)/3); a[...,:3]+=(1-a[...,:3])*st((d+30)/80)[...,None]; near=st((xx+240)/150); a[...,3]*=(1-st((d+12)/50))*(1-near)+(1-st((d-90)/40))*near; a[...,3]*=np.clip((386-xx)/50,0,1)
    if n=='base': yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]/q; a[...,3]*=np.clip((12-(yy+b[2]-310+(xx+b[0])/3))/1.2+.5,0,1) # it stands in the snow
    if n in('base','mast'): lb,_=label(a[...,3]>.02); a[...,3][lb!=np.argmax(np.bincount(lb.ravel())[1:])+1]=0
    if n in('base-shade','post'): # no shadow in the sky behind the edge of the hill
        yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]/q; xx=xx+b[0]; cut=np.clip((yy+b[2]-310+xx/3+44)/12,0,1); a[...,3]*=np.where((n=='post')&((xx<8)|(a[...,3]>.7)),1,cut)
    if n=='post': x=np.arange(a.shape[1])/q+b[0]; a[...,3]*=np.where(np.arange(a.shape[0])[:,None]>0,1,1)*np.clip((200-x)/110,0,1)[None]
    save(n,a,b,q,tip=n[:-1]=='peak')
for w_ in('walk','g-walk'): # twelve steps side by side. Gitti's cream jacket stays cream
    W=[load(f'{w_}{i:02d}') for i in range(12) if os.path.exists(R+f'{w_}{i:02d}.json')]
    if len(W)<12: continue
    st=np.max([w[0][...,3] for w in W],0); ys,xs=np.where(st>.02); y0,y1,x0,x1=ys.min()-1,ys.max()+2,xs.min()-1,xs.max()+2; b,q=W[0][1],W[0][2]
    fr=np.concatenate([(white(w[0].copy()) if w_=='walk' else w[0])[y0:y1,x0:x1] for w in W],1); Image.fromarray((fr*255+.5).astype('u1'),'RGBA').save(OUT+w_+'.webp',quality=86,alpha_quality=80,method=6); T[w_]=[round(b[0]+x0/q,1),round(b[2]+y0/q,1),round((x1-x0)/q,2),round((y1-y0)/q,2)]
if os.path.exists(R+'snow.json'): # the hill: sheared level, one period plus a little, runs out into white below
    a,b,q,m=load('snow'); L=m['L']; o=2.0; w=round(L*o); ow=w+4; top,bot=228,436; h=round((bot-top)*o); X=np.arange(ow)/o; Y=top+np.arange(h)/o; XX,YY=np.meshgrid(X,Y); sx=(XX-b[0])*q-.5; sy=(YY-XX*S-b[1])*q-.5; pre=a.copy(); pre[...,:3]*=pre[...,3:]
    r=np.stack([MC(pre[...,i],[sy,sx],order=3,mode='nearest') for i in range(4)],-1); al=np.clip(r[...,3:],1e-3,1); r=np.concatenate([np.clip(r[...,:3]/al,0,1),np.clip(r[...,3:],0,1)],-1); r=white(r); d=YY-334; t=np.clip((d-14)/72,0,1); t=t*t*(3-2*t); r[...,:3]=r[...,:3]*(1-t[...,None])+t[...,None]; r[...,3]=np.where(d>-6,1-t,r[...,3])*np.where(d>-6,1,1)
    Image.fromarray((r*255+.5).astype('u1'),'RGBA').save(OUT+'snow.webp',quality=84,alpha_quality=80,method=6); T['snow']=[0,top,round(ow/o,1),bot-top]; T['_L']=round(L,1)
# the table goes straight into rides.js
f='../../rides.js'; s=open(f).read(); L=T.pop('_L',None)
for a,b in re.findall(r"'?([\w-]+)'?: (\[[^\]]*\])",re.search(r'const BOX = \{(.*?)\};',s,re.S)[1]): T.setdefault(a,json.loads(b)) # pictures that were not drawn this time keep their place
it=[f"'{k}': {json.dumps(v)}" if '-' in k else f"{k}: {json.dumps(v)}" for k,v in T.items()]
s=re.sub(r'const BOX = \{.*?\};',lambda m:'const BOX = {\n    '+',\n    '.join(', '.join(it[i:i+4]) for i in range(0,len(it),4))+' };',s,flags=re.S)
if L: s=re.sub(r'const HILL = [\d.]+',f'const HILL = {L}',s)
open(f,'w').write(s)
print(sum(os.path.getsize(f) for f in glob.glob(OUT+'*'))//1024,'KB')
