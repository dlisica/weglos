# The original scene (one slope, one rope, both 1 in 3) as a model made of layers. Pictures only: the sky is transparent, the front of the hill is the white the text stands on.
from kit import *; import kit, sys, json, os
import layers as LY
from skimage.measure import find_contours
P0=16; cp,sp=math.cos(math.radians(P0)),math.sin(math.radians(P0)); K=1/(3*cp); OUT=os.environ.get('RAW','raw/')
INK='#16202b'; OCHRE='#eeb03a'; PALE='#8fc1cd'; ROSE='#e39ba0'; BLUE='#25418f'; RED='#e24d2b'; FIR='#1f5c50'; SNOW='#f3f4f5'; STONE='#6d7a86'
C.update(jacket=FIR,trousers='#1f2a3c',hat=OCHRE,pack=RED,ski=BLUE,dark='#1b232d',cabin='#d9361f',crate=OCHRE,crate2=RED,boot='#161b22',wood='#c08d55',glass='#2b6b58')
FONT=os.environ.get('FONT','SpecialGothicExpandedOne-Regular.ttf'); _f=[None]
def slab(rings,z,t,m,bev=.008,loc=(0,0),parent=None):
    c=bpy.data.curves.new('l','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=max(.001,t/2-bev-.001); c.bevel_depth=bev; c.bevel_resolution=2
    for r in rings:
        s=c.splines.new('POLY'); s.points.add(len(r)-1); s.use_cyclic_u=True
        for p,q in zip(s.points,r): p.co=(q[0],q[1],0,1)
    o=link(bpy.data.objects.new('l',c),m,parent); o.location=(loc[0],loc[1],z+t/2); return o
def head(p,parent,back=False):
    x,y,z=p; blob([((x,y,z),(x+.01,y,z+.05),.125,.12),((x+.11,y,z+.01),(x+.15,y,z),.03,.03)],M('skin'),parent,.03,.015)
    blob([((x-.005,y,z+.1),(x-.015,y,z+.135),.142,.132),((x-.025,y,z+.285),(x-.025,y,z+.285),.05,.05)],M('hat'),parent,.02,.015); n=24
    tube([(x+.142*math.cos(a),y+.142*math.sin(a),z+.082) for a in np.linspace(0,2*math.pi,n,endpoint=False)],.03,mat('#d9941f',.75,.15),parent,True)
    blob([((x+.12,y-.05,z-.045),(x+.12,y+.05,z-.045),.027,.027)],M('dark'),parent,.02,.012)
kit.head=head
def pack(p,parent): x,y,z=p; blob([('b',(x,y,z),(.09,.14,.2),.06)],M('pack'),parent,.02,.02); blob([((x,y-.17,z+.31),(x,y+.17,z+.31),.075,.075)],mat(OCHRE),parent,.02,.015)
def walker(e,ph=.08,slope=0,still=False):
    a=[2*math.pi*(ph+q) for q in (.5,0)]; hip=.9
    for i,(y,q) in enumerate(((.1,a[0]),(-.1,a[1]))):
        x,lift=((.12,0) if i else (-.13,0)) if still else (.33*math.cos(q),.2*max(0,math.sin(q))**1.2); an=np.array([x,.13+lift+slope*x]); hp=np.array([0,hip]); d=an-hp; L=min(.835,np.hypot(*d)); d=d/np.hypot(*d); an=hp+d*L; th=math.acos(L/2/.42); c,s=math.cos(th),math.sin(th); kn=hp+.42*np.array([d[0]*c-d[1]*s,d[0]*s+d[1]*c]); t=slope*.16
        blob([((0,y,hip),(kn[0],y,kn[1]),.105,.085),((kn[0],y,kn[1]),(an[0],y,an[1]+.05),.08,.062)],M('trousers'),e); blob([((an[0]-.03,y,an[1]-.02),(an[0]+.13,y,an[1]-.05+t),.08,.062)],M('boot'),e)
    blob([((0,-.08,hip+.03),(0,.08,hip+.03),.13,.13)],M('trousers'),e); t=empty((0,0,hip-.92),0,1,e); t.rotation_euler=(0,math.radians(3),0)
    blob([((.02,0,1.02),(.07,0,1.38),.17,.165),((.07,-.17,1.4),(.07,.17,1.4),.1,.1),((.08,.22,1.4),(.2,.3,1.16),.075,.06),((.2,.3,1.16),(.38,.27,1.2),.058,.045),((.08,-.22,1.4),(.18,-.31,1.16),.075,.06),((.18,-.31,1.16),(.42,-.26,1.22),.058,.045)],M('jacket'),t)
    head((.11,0,1.66),t); pack((-.2,0,1.2),t); tube([(.42,-.26,1.3),(.5,-.26,.04+slope*.45)],.014,M('dark'),t)
    for dy in (-.09,.06): s=empty((-.42+dy*.6,dy*.8,.5),0,1,t); s.rotation_euler=(0,math.radians(-88),0); w=empty((0,0,0),0,1,s); w.rotation_euler=(math.radians(62),0,0); ski1(w,0,1.36)
def ski1(parent,x0,x1): 
    k=empty((0,0,0),0,1,parent); v=[];f=[]; pts=[(x0,0,0)]+[(x0+(x1-x0)*t,0,0) for t in (.3,.6,.85)]+[(x1+.1,0,.05),(x1+.19,0,.14)]
    for a,b,c in pts: v+=[(a,-.05,c),(a,.05,c),(a,.05,c+.03),(a,-.05,c+.03)]
    for i in range(len(pts)-1):
        for j in range(4): f.append((4*i+j,4*i+(j+1)%4,4*i+4+(j+1)%4,4*i+4+j))
    f+=[(3,2,1,0),tuple(4*(len(pts)-1)+j for j in range(4))]; mesh(v,f,M('ski'),False,k)
def clamp(parent,z):
    e=empty((0,0,z),0,1,parent); e.rotation_euler=(0,-math.atan(K),0); box(0,0,-.03,.62,.12,.1,M('dark'),e,.04); [cyl((x,0,.07),.1,.1,M('dark'),e,'y') for x in (-.2,.2)]
kit.clamp=clamp
def tbar(e,on,R,swing=0):
    kit.clamp(e,R); cyl((0,0,R-.32),.13,.4,M('cabin'),e)
    if on:
        q=empty((-.62,0,0),0,1,e); th=math.atan(K); q.rotation_euler=(0,-th,0); q.location.z=-.62*K+.02; kit.rider(q); h=Vector((-.3,0,.98)); a=q.location+Vector((h.x*math.cos(th)-h.z*math.sin(th),0,h.x*math.sin(th)+h.z*math.cos(th)))
        p=empty((-.72,0,0),0,1,e); pack((-.62-.62,0,.98),e) if False else None; b=empty((-.32,0,1.2),0,1,q); pack((0,0,0),b)
    else: a=Vector((-.1,0,1.25))
    tube([(0,0,R-.5),a],.018,M('dark'),e); tube([a+Vector((-.03,-.5,-.04)),a+Vector((-.03,.5,-.04))],.036,M('wood'),e)
def ride(e,k,on=True):
    keep=(kit.rider,kit.seated,kit.skis)
    if not on: kit.seated=lambda p,arm='rest',z=0: empty((0,0,z),0,1,p); kit.skis=lambda *a,**q: None
    {3:lambda:kit.chair(e,2.65),4:lambda:kit.gondola(e,2.95),5:lambda:kit.goods(e,2.55)}[k](); kit.rider,kit.seated,kit.skis=keep
DROP={3:2.65,4:2.95*.86,5:2.55}; SC={4:.86}
def disc(r,seed,n=40,am=.06):
    g=np.random.default_rng(int(seed*10)); p=g.uniform(0,6.28,4); a=np.linspace(0,2*math.pi,n,endpoint=False); q=r*(1+am*np.cos(2*a+p[0])+am*.8*np.cos(3*a+p[1])+am*.5*np.cos(5*a+p[2])); return [(float(x),float(y)) for x,y in zip(q*np.cos(a),q*np.sin(a))]
def tree(x,y,z,h,seed):
    n=max(7,round(h/.078)); t=h*.88/n; cyl((x,y,z+h*.05),.04,h*.2,M('dark'),None)
    for i in range(n): r=h*.25*(1-i/n)**.95+.015; slab([disc(r,seed*7+i//4,32,.05)],z+h*.12+i*t,t*1.02,mat(FIR,.75,.15),.008,(x,y))
def heap(x,y,z,w,h,seed,white=.45,stone=STONE): # the top of the Grossglockner once more, small
    P=LY.polys(); a=c.get('from',int(18+(seed*5)%6)) if (c:=CFG) else 18; lv=P[a:38]; n=len(lv); big=max((q for q,_ in lv[0]),key=len); X=[p[0] for p in big]; Yy=[p[1] for p in big]; q=w/(max(X)-min(X)); cx=(max(X)+min(X))/2; cy=(max(Yy)+min(Yy))/2; t=(h+.2)/n; rot=(seed*2.1)%1.2-.6; c,s=math.cos(rot),math.sin(rot); top=(0,0)
    for i,sh in enumerate(lv):
        for ext,_ in sh:
            R_=[((p[0]-cx)*q,(p[1]-cy)*q) for p in ext[:-1]]; R_=[(p[0]*c-p[1]*s,p[0]*s+p[1]*c) for p in R_]; slab([R_],z-.2+i*t,t*1.02,mat(SNOW if i>=n*(1-white) else stone,.8,.15),.006,(x,y)); 
            if i==n-1: top=(sum(p[0] for p in R_)/len(R_),sum(p[1] for p in R_)/len(R_))
    return z-.2+n*t,x+top[0],y+top[1]
def flag(x,y,z,s=1):
    cyl((x,y,z+.3*s),.018*s,.6*s,M('dark'),None)
    for i,c in enumerate(('#d9361f','#ffffff','#d9361f')): box(x+.2*s,y,z+(.55-.095*i)*s,.38*s,.02,.095*s,mat(c,.7,.2),None,.002)
def text(s,x,y,z,size,m,ext=.004):
    if _f[0] is None: _f[0]=bpy.data.fonts.load(FONT)
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.font=_f[0]; c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=ext; o=link(bpy.data.objects.new('t',c),m); o.location=(x,y,z); o.rotation_euler=(math.pi/2,0,0); return o
def pylon(x,y,label,R,sign=.72,s=1):
    z=x*K; m=M('dark'); box(x,y+.12,z+(R+.02)/2-.2,.12*s,.12*s,R+.35,m,None,.02); box(x,y+.02,z+R-.12,.7*s,.3,.09,m,None,.03,(0,-math.atan(K),0))
    if label:
        w=.2+.155*len(label); box(x,y-.02,z+R-sign,w*s,.06,.38*s,mat('#ffffff',.6,.2),None,.03); text(label,x,y-.055,z+R-sign,.25*s,mat(INK))
def rope(R,y,x0,x1,rr=.026): tube([(x0,y,x0*K+R),(x1,y,x1*K+R)],rr,M('dark'))
FRONT=.32
def fall(y): return 1.05*np.clip(FRONT-y,0,9)**1.7
def hill(x0,x1,D=2.0,dx=.17,seed=3,top=None):
    dz=dx*K; g=np.random.default_rng(seed); ph=g.uniform(0,6.28,(6,)); ys=np.concatenate([np.linspace(-1.35,FRONT,60),np.linspace(FRONT,D,40)[1:]]); i0=math.floor((x0-3)/dx)-2-round(2.2/dz); i1=math.ceil(x1/dx)+2
    m=mat(SNOW,.85,.1)
    for i in range(i0,i1):
        l=(i-.5)*dz; w=.12*np.sin(1.7*ys+ph[0]+i*.11)+.09*np.sin(3.3*ys+ph[1]-i*.16)+.05*np.sin(6.1*ys+ph[2]+i*.09); xs=(l+fall(ys))/K+w+(FRONT>ys)*.35*np.sin((ys-FRONT)*2.6+ph[3]+i*.05)*np.clip(FRONT-ys,0,1)
        xr=np.full(len(ys),x1+3.) if top is None else np.minimum(x1+3,top+(top*K-l-fall(ys))/.3+w)
        k=xs<xr-.02; 
        if k.sum()<3: continue
        ring=[(float(a),float(b)) for a,b in zip(xs[k],ys[k])]+[(float(a)+.02,float(b)) for a,b in zip(xr[k][::-1],ys[k][::-1])]; slab([ring],l,dz,m,.007)
CFG={}
def scene(c,pc=100,spp=70):
    CFG.clear(); CFG.update(c); CFG['_']=1
    W,Pp,g=c['w'],c['p'],c['g']; Hs=c.get('h',round(g+110)); k=c.get('k',2); s=reset(W*k,Hs*k,spp,c.get('world','#ffffff'),.5,pc); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
    v=(g-W/6-Hs/2)/Pp; kit.cam((0,0,v/cp),0,P0,W/Pp); X=lambda sx:(sx-W/2)/Pp; x0,x1=X(0),X(W); R=c.get('R',3.0); Y=c.get('y',.8)
    hill(x0-.5,x1+.5,c.get('D',2.0),c.get('dx',.17),c.get('seed',3),X(c['top']) if 'top' in c else None)
    if c.get('rope',1): rope(R,Y,x0-1,X(c['end']) if 'end' in c else x1+1,c.get('rr',.026))
    for sx,l in c.get('pylons',[]): pylon(X(sx),Y+.1,l,R,c.get('sign',.72),c.get('ps',1))
    for i,(sx,y,h) in enumerate(c.get('trees',[])): x=X(sx); tree(x,y,x*K,h,i+c.get('seed',3))
    for i,(sx,y,w,h,wh,fl) in enumerate(c.get('heaps',[])):
        x=X(sx); t,fx,fy=heap(x,y,x*K,w,h,i+1.3+c.get('seed',3),wh)
        if fl: flag(fx,fy,t-.02,fl)
    for sx,l,on in c.get('rides',[]):
        x=X(sx); S=c.get('s',1)
        if l==1: e=empty((x,Y,x*K+.02),0,S); walker(e,c.get('ph',.08),K,c.get('still',False))
        elif l==2: e=empty((x,Y,x*K+R*(1-S)),0,S); e.location.z=x*K+R-R*S if S!=1 else x*K; tbar(e,on,R if S==1 else c.get('RT',3.0))
        else: q=S*SC.get(l,1); e=empty((x,Y,x*K+R-DROP[l]*S),0,q); ride(e,l,on)
    if c.get('word'):
        w=c['word']; adv=w['at']; 
        for ch,sx,rod in zip('weglos',adv,w['rod']):
            x=X(sx); zt=x*K+R; kit.box(x,Y,zt,.5*w['s'],.16,.13*w['s'],M('dark'),None,.04,(0,-math.atan(K),0)); cyl((x,Y,zt-rod/2-.05),.03*w['s'],rod+.1,M('dark'),None); base=zt-rod-w['x']*w['s']
            for j,(col,d) in enumerate([('#ffffff',.2),(OCHRE,.09),(PALE,.09),(ROSE,.09),(BLUE,.09)]):
                if _f[0] is None: _f[0]=bpy.data.fonts.load(FONT)
                cu=bpy.data.curves.new('t','FONT'); cu.body=ch; cu.font=_f[0]; cu.size=w['s']; cu.align_x='CENTER'; cu.extrude=d*w['s']/2-.004; cu.bevel_depth=.004; o=link(bpy.data.objects.new('t',cu),mat(col,.6,.2)); yaw=math.radians(w.get('yaw',-22)); off=(sum(q for _,q in [('',.2),('',.09),('',.09),('',.09),('',.09)][:j])+d/2)*w['s']-.28*w['s']; o.rotation_euler=(math.pi/2,0,yaw); o.location=(x-math.sin(yaw)*off,Y+math.cos(yaw)*off,base)
    kit.sun(c.get('az',-138),c.get('el',42),2.5,1.6); kit.render(OUT+c['id']+'.png'); fade(OUT+c['id']+'.png',c)
def fade(f,c): # below the edge the hill runs out into the white of the page
    im=np.asarray(Image.open(f)).astype('f4').copy(); H_,W_=im.shape[:2]; q=c['w']/W_; Yp,Xp=np.mgrid[0:H_,0:W_]*q; d=Yp-(c['g']-Xp/3); a,b=c.get('fade',(22,86)); t=np.clip((d-a)/(b-a),0,1); t=t*t*(3-2*t); w=np.where(im[...,3:]>0,im[...,:3],255); im[...,:3]=w*(1-t[...,None])+255*t[...,None]; im[...,3]=np.where(d>4,im[...,3]*(1-t),im[...,3]); Image.fromarray(im.round().clip(0,255).astype('u1')).save(f)
if __name__=='__main__':
    J=json.load(open('hill.json')); pc=int(os.environ.get('PC','100')); spp=int(os.environ.get('SPP','70'))
    import os
    if os.environ.get('LOCK','1')=='1' and sys.argv[1] in ('share','thumb1','thumb5'):
        try: os.open('raw/lock-'+sys.argv[1],os.O_CREAT|os.O_EXCL)
        except FileExistsError: sys.exit(0)
    for i in sys.argv[1:]: _f[0]=None; scene(dict(J[i],id=i),pc,spp)
