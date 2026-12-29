from kit import *
from skimage.measure import find_contours
from shapely.geometry import Polygon
from shapely.ops import unary_union
import pickle
TOP=3798; STEP=100
def polys(R=2.6,sig=1.3,up=6):
    f=f'/tmp/lay3_{R}_{sig}.pkl'
    if os.path.exists(f): return pickle.load(open(f,'rb'))
    z,res,pk=terrain(.8); n=int(R*1000/res)+2; g=np.linspace(-n,n,2*n*up//2+1); Y,X=np.meshgrid(g,g,indexing='ij'); h=MC(z,[pk[0]+Y,pk[1]+X],order=3); sm=GF(h,sig*up/2); pkk=len(g)//2
    r=np.hypot(X,Y)*res/1000; h=sm; h=(h-h[pkk,pkk])*1.0+3798; 
    w=np.clip((r-.9)/(R-.9),0,1); q=(h-2250)/(3798-2250); q=q-w**2.4*.5-np.clip(r-.1,0,9)*.02; q=q/q.max(); q=q-np.clip(r-1.85,0,9)**2*1.3; H=q*TOP
    out=[]; k=2*R/len(g)*(n*res/1000/R)
    s=(g[1]-g[0])*res/1000
    for lv in range(0,TOP,STEP):
        P=[]
        for c in find_contours(np.pad(H,1,constant_values=-9999),max(lv,20)):
            if len(c)<8: continue
            p=Polygon([((x-1-pkk)*s,-(y-1-pkk)*s) for y,x in c]).buffer(0)
            if p.area>.0025: P.append(p)
        P.sort(key=lambda p:-p.area); acc=None
        for p in P: acc=p if acc is None else acc.symmetric_difference(p)
        acc=acc.buffer(.012).buffer(-.024).buffer(.012).simplify(.0025); out.append([ (list(g.exterior.coords),[list(i.coords) for i in g.interiors if Polygon(i).area>.004]) for g in (acc.geoms if hasattr(acc,'geoms') else [acc]) if g.area>.003])
    pickle.dump(out,open(f,'wb')); return out
T=.1
def slab(shape,z,t,m,bev=.006):
    c=bpy.data.curves.new('l','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=t/2-bev-.0012; c.bevel_depth=bev; c.bevel_resolution=2
    for ext,ints in shape:
        for ring in [ext]+ints:
            s=c.splines.new('POLY'); s.points.add(len(ring)-2); s.use_cyclic_u=True
            for p,q in zip(s.points,ring[:-1]): p.co=(q[0],q[1],0,1)
    o=link(bpy.data.objects.new('l',c),m); o.location.z=z+t/2; return o
RC={0:'#c9ced6',1:'#eeb03a',2:'#8fc1cd',3:'#e39ba0',4:'#25418f',5:'#e24d2b'}
WHITE='#f3f2ee'
def mountain(bands,ghost=None,rot=0,part=None):
    # bands: list of (upto metres, colour); above the last band the model stays white
    P=polys(); 
    for i,sh in enumerate(P):
        lo=i*STEP; hi=min(TOP,lo+STEP); 
        if part and hi>part: break
        a=lo; prev=lo
        cuts=[b for b,_ in bands if lo<b<hi]+[hi]
        for q in cuts:
            col=next((c for b,c in bands if (a+q)/2<b),WHITE); slab(sh,a/STEP*T,(q-a)/STEP*T,mat(col,.7,.2)); a=q
def peak(): return (0,0,TOP/STEP*T)
def ledge(lv,yaw,side=None,front=True):
    # widest step on layer lv that faces the camera; returns x,y and z of the step
    from shapely.geometry import Point
    P=polys(); a=[Polygon(e,i) for e,i in P[lv]]; b=unary_union([Polygon(e,i) for e,i in P[lv+1]]); y=math.radians(yaw); f=np.array([math.sin(y),math.cos(y)]); r=np.array([f[1],-f[0]]); best=None
    ext=max(a,key=lambda p:p.area)
    for q in np.linspace(0,ext.exterior.length,900):
        p=ext.exterior.interpolate(q); v=np.array([p.x,p.y]); 
        if front and v@f>-.1: continue
        if side is not None and abs(v@r-side)>.35: continue
        d=p.distance(b); n=b.exterior.interpolate(b.exterior.project(p)) if b.geom_type=='Polygon' else None
        if n is None: continue
        if best is None or d>best[0]: best=(d,(v+np.array([n.x,n.y]))/2)
    return (*best[1],(lv+1)*T),best[0]
def right(yaw): y=math.radians(yaw); return Vector((math.cos(y),-math.sin(y),0))
def rope(yaw,pitch,p,L=9,r=.012,m=None):
    # a cable that rises 1:3 on the picture, through point p; returns the direction
    d=right(yaw)+Vector((0,0,1/3/math.cos(math.radians(pitch)))); p=Vector(p); tube([p-d*L,p+d*L],r,m or mat('#1b212b')); return d
DONE=[(313,RC[2]),(876,RC[3]),(1938,RC[5]),(2653,RC[4]),(2761,RC[1]),(3031,RC[2])]
