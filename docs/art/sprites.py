# Every figure of the game as its own picture with a transparent background. 1 unit = 1/107.5 m; the origin is the point where a ride holds the rope, 310 units above the snow.
from hill import *; import hill; from people import *; _f=hill._f
U=107.5; R=3.0; OUT=os.environ.get('RAW','raw/'); HEIGHT=R*cp*U # 310
def setup(x0,x1,y0,y1,q,spp,shadow=0): # box in units, y down from the origin; q: pixels per unit; shadow 1: with its shadow, 2: the shadow alone
    w,h=round((x1-x0)*q),round((y1-y0)*q); s=reset(w,h,spp,'#ffffff',.5); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; bpy.context.scene.render.threads_mode='FIXED'; bpy.context.scene.render.threads=1
    cx=(x0+x1)/2/U; cy=(y0+y1)/2/U # centre of the picture in the plane of the screen, seen from the rope point (0,0,R)
    kit.cam((cx,0,R-cy/cp),0,P0,w/q/U); return s
def ground(): # the slope as a surface that only shows shadows
    v=[(x,y,x*K) for x in (-6,6) for y in (-3,4)]; o=mesh(v,[(0,2,3,1)],mat(SNOW,.85,.1),False); o.is_shadow_catcher=True; return o
def finish(name,box,shadow):
    if shadow:
        if shadow==2:
            for o in bpy.context.scene.objects:
                if o.type not in('CAMERA','LIGHT','EMPTY'): o.visible_camera=False
        ground()
    kit.sun(-138,42,2.5,1.6); kit.render(OUT+name+'.png'); json.dump(box,open(OUT+name+'.json','w'))
def man(ph=None): e=empty((0,0,0),0,1); walker(e,ph or 0,K,ph is None)
def carry(l,on):
    if l==2: e=empty((0,0,0)); keep=kit.clamp; kit.clamp=lambda *a:None; tbar(e,on,R); kit.clamp=keep; return
    q=SC.get(l,1); e=empty((0,0,R-DROP[l]),0,q); keep=kit.clamp; kit.clamp=lambda *a:None; ride(e,l,on); kit.clamp=keep
def letter(ch,p=58): # sizes of the start screen: 1 unit = 1 px at 390 px width. All six stand on one line, the l is just taller
    f=p/U; s=1.46*f; base=R-.7*f-.53*s; rod=R-base-(.70 if ch=='l' else .53)*s; cyl((0,0,R-rod/2-.05*f),.03*s,rod+.1*f,M('dark'),None)
    for j,(col,d) in enumerate([('#ffffff',.2),(OCHRE,.09),(PALE,.09),(ROSE,.09),(BLUE,.09)]):
        if _f[0] is None: _f[0]=bpy.data.fonts.load(FONT)
        cu=bpy.data.curves.new('t','FONT'); cu.body=ch; cu.font=_f[0]; cu.size=s; cu.align_x='CENTER'; cu.extrude=d*s/2-.002; cu.bevel_depth=.002; o=link(bpy.data.objects.new('t',cu),mat(col,.6,.2)); yaw=math.radians(-27); off=(sum([.2,.09,.09,.09,.09][:j])+d/2)*s-.28*s; o.rotation_euler=(math.pi/2,0,yaw); o.location=(-math.sin(yaw)*off,math.cos(yaw)*off,base)
def tile(q=2.4,N=64,dx=.17,spp=40): # one stretch of the hill that repeats after N layers
    L=N*dx*U; W0=L+80; s=setup(-40,L+40,150-L/3,480,q,spp); s.render.threads=2
    dz=dx*K; ph=np.random.default_rng(3).uniform(0,6.28,(6,)); D=2.0; f=2*math.pi/N; Y=.8 # the walker's line is y=.8 of the picture scenes, here it is y=0
    ys=np.concatenate([np.linspace(-1.35,FRONT,60),np.linspace(FRONT,D,40)[1:]]); m=mat(SNOW,.85,.1); X1=L/U+4
    for i in range(math.floor(-3/dx)-2-round(2.2/dz),math.ceil(X1/dx)+2):
        l=(i-.5)*dz; w=.12*np.sin(1.7*ys+ph[0]+i*f)+.09*np.sin(3.3*ys+ph[1]-2*i*f)+.05*np.sin(6.1*ys+ph[2]+i*f); xs=(l+fall(ys))/K+w+(FRONT>ys)*.35*np.sin((ys-FRONT)*2.6+ph[3]+i*f)*np.clip(FRONT-ys,0,1); k=xs<X1+3
        if k.sum()<3: continue
        ring=[(float(a),float(b)-Y) for a,b in zip(xs[k],ys[k])]+[(X1+3.02,float(b)-Y) for b in ys[k][::-1]]; slab([ring],l,dz,m,.007)
    finish('snow',dict(box=[-40,150-L/3,L+40,480],L=L,q=q),0)
A={}
def add(n,box,fn,q=2.6,shadow=0,spp=64): A[n]=(box,fn,q,shadow,spp)
F=(-85,70,75,335)
add('still',F,lambda:man()); [add(f'walk{i:02d}',F,(lambda i:lambda:man(i/12))(i)) for i in range(12)]
add('man-shade',(-120,160,240,380),lambda:man(),1,2)
B={2:(-175,90,-5,380),3:(-95,140,-5,310),4:(-115,115,-5,335),5:(-185,185,-5,330)}
for l,n in {2:'tbar',3:'chair',4:'gondola',5:'goods'}.items(): add(n,B[l],(lambda l:lambda:carry(l,True))(l)); add(n+'-empty',B[l],(lambda l:lambda:carry(l,False))(l)); add(n+'-shade',(-230,260,180,440),(lambda l:lambda:carry(l,True))(l),1,2)
add('grip',(-50,50,-40,40),lambda:kit.clamp(empty((0,0,0)),R),3)
add('clip',(-24,24,-18,18),lambda:box(0,0,R,.5*1.46*58/U,.16,.13*1.46*58/U,M('dark'),None,.02,(0,-math.atan(K),0)),4)
for ch in 'weglos': add('letter-'+ch,(-48,58,-5,135),(lambda c:lambda:letter(c))(ch),3.4)
def post(): m=M('dark'); box(0,.1,R/2-.1,.12,.12,R+.2,m,None,.02); box(0,0,R-.12,.7,.3,.09,m,None,.03,(0,-math.atan(K),0))
add('post',(-60,210,-20,350),post,2.4,1)
for n in (3,5): add(f'sign{n}',(-62,62,46,108),(lambda n:lambda:box(0,0,R-.72,.2+.155*n,.06,.38,mat('#ffffff',.6,.2),None,.03))(n),2.6)
for i,(h,s) in enumerate(((1.15,2),(.95,5),(1.3,8))): add(f'fir{i}',(-60,120,130,340),(lambda h,s:lambda:tree(0,0,0,h,s))(h,s),2.2,1)
def hp(w,h,s,wh,frm=None):
    def f(): CFG.clear(); CFG.update({'from':frm} if frm else {}); CFG['_']=1; heap(0,0,0,w,h,s,wh)
    return f
add('rock0',(-130,190,190,370),hp(1.15,.62,5.3,.4),2.2,1); add('rock1',(-130,190,190,370),hp(.85,.45,7.3,.4),2.2,1)
add('peak0',(-120,190,180,370),hp(1.5,.62,4.3,1),2.2,1); add('peak1',(-120,190,180,370),hp(1.2,.6,6.3,1),2.2,1)
# Both ends of the rope. The same wheel turns it around in the valley and on the Grossglockner.
def wheel(x,y,z): # three discs, like everything here a stack of layers
    for r,h,dz,c in((.38,.05,.055,'dark'),(.31,.06,0,'cabin'),(.38,.05,-.055,'dark')): cyl((x,y,z+dz),r,h,M(c),None,bev=.012)
    cyl((x,y,z),.07,.3,M('dark'),None)
TIP=R-150/U/cp # the summit is 150 units below the rope
def glockner(front=True):
    px=[-3.6,-2.9,-2.2,-1.75,-1.35,-1.08,-.88,-.70,-.46,-.24,0,.24,.52,.9,1.4,2.0,2.7,3.5]; pz=[-1.3,-1.02,-.66,-.30,.18,.62,1.02,.80,.86,1.16,TIP+.03,1.10,.74,.50,.22,.0,-.2,-.42] # the ridge from left to right: Kleinglockner, the gap, Grossglockner
    g=.02; xs=np.arange(-3.8,3.8,g); ys=np.arange(-2.6,2.2,g); X,Y=np.meshgrid(xs,ys); r=np.random.default_rng(5); n=GF(r.normal(size=X.shape),9)*9*2+GF(r.normal(size=X.shape),22)*22*2.2
    from scipy.interpolate import PchipInterpolator as PI
    d=np.abs(Y+.10*np.sin(2.3*X)); H=PI(px,pz)(X)-1.30*d**.92-.12*d**2+n*.030*np.clip(np.hypot(X,Y)*2.4-.25,0,1); t=.17*K
    for i in range(math.floor(-1.6/t),math.ceil(TIP/t)):
        for c in find_contours(np.pad(H,1,constant_values=-99),(i+.5)*t):
            p=[((x-1)*g+xs[0],(y-1)*g+ys[0]) for y,x in c[:-1]][::2]
            if len(p)>7: slab([p],i*t,t*1.02,mat(SNOW,.85,.1),.007)
def mast(): m=M('dark'); box(0,0,(R+TIP)/2-.1,.12,.12,R-TIP+.1,m,None,.02); wheel(0,0,R)
def top(on='top'): # the mountain with the shadow of the mast, or the mast as far as it stands out of the snow
    glockner(); a=set(bpy.context.scene.objects); mast(); b=set(bpy.context.scene.objects)-a
    if on=='top': [setattr(o,'visible_camera',False) for o in b]
    else: [setattr(o,'is_holdout',True) for o in a if o.type=='CURVE']
add('top',(-400,390,120,470),top,2.0); add('mast',(-70,70,-40,190),lambda:top('mast'),2.6)
def base(): # the valley station: a wooden house under a roof that climbs like the rope. The rides come out of its right side
    m=M('dark'); al=-math.atan(K); n=17; z0,z1=-.95,3.2; t=(z1-z0)/n; w=[mat(c,.7,.2) for c in('#c58f58','#b98149')]; x0,x1,yf,yb=-1.62,-.46,-.5,.62
    top=lambda x:3.34+x*K; v=[(x,y,z) for y in(yf+.02,yb-.02) for x,z in((x0+.02,z0),(x1-.02,z0),(x1-.02,top(x1)),(x0+.02,top(x0)))]; mesh(v,[(0,1,2,3),(7,6,5,4),(0,3,7,4),(1,5,6,2),(3,2,6,7)],w[1],False)
    for i in range(n): # boards, one layer each; the top ones get shorter where the roof comes down
        z=z0+(i+.5)*t; lo=max(x0,(z+t/2-3.3)/K)
        if lo<x1-.08: box((lo+x1)/2,(yf+yb)/2,z,x1-lo+(.03 if i%2 else 0),yb-yf+(.03 if i%2 else 0),t*.97,w[i%2],None,.015)
    box((x0+x1)/2,(yf+yb)/2,-.72,x1-x0+.12,yb-yf+.12,1.0,mat(STONE,.8,.15),None,.03)
    for y in(-.36,.5): box(.40,y,1.4,.09,.09,4.0,m,None,.02) # the open bay where the rides stop
    def roof(dz,h,ex,c,bev=.012): box(-.56,.06,3.36-.56*K+dz,(2.5+ex)/math.cos(al),1.46+ex,h,c,None,bev,(0,al,0))
    roof(0,.07,0,m); roof(.075,.07,.02,mat(RED,.6,.2)); roof(.15,.07,0,mat(OCHRE,.6,.2)); roof(.27,.17,-.07,mat(SNOW,.85,.1),.075)
    wheel(0,.06,R); cyl((0,.06,3.2),.06,.35,m,None)
    xm=-.87; box(xm,yf-.03,.02,.46,.05,1.16,m,None,.02) # door
    box(xm,yf-.03,1.22,.66,.05,.44,mat('#ffffff',.6,.2),None,.02); [box(xm+d,yf-.055,1.22,.255,.05,.34,mat(OCHRE,.5,.3),None,.01) for d in(-.145,.145)] # window with the light on
    box(xm,yf-.03,2.02,.62,.06,.42,m,None,.03) # the game writes on it
B0=(-230,120,-150,420); add('base',B0,base,2.4); add('base-shade',(-230,330,120,440),base,1,2)
# Gitti walks and rides like him, with the same rides and the same shadows, so only the pictures with her on board are new
def her(fn): return lambda:(be('g'),GLASS.__setitem__(0,'on'),fn())
add('g-still',F,her(lambda:man())); [add(f'g-walk{i:02d}',F,her((lambda i:lambda:man(i/12))(i))) for i in range(12)]
for l,n in {2:'tbar',3:'chair',4:'gondola',5:'goods'}.items(): add('g-'+n,B[l],her((lambda l:lambda:carry(l,True))(l)))
# Both from the front: f- is Ferdl, g- is Gitti
def front(w,arms,eyes=1,glass='up',hat=0,more=None):
    def f(): be(w); EYES[0]=eyes; GLASS[0]=glass; HAT[0]=hat; e=empty((0,0,0),-96 if arms==('rest','hip') else -84,1); stand(e,arms); more and more(e)
    return f
def watch(e): tube([(.150,-.225,1.235),(.172,-.195,1.25)],.066,mat(RED,.5,.3),e); cyl((.225,-.205,1.262),.045,.02,mat('#ffffff',.4,.3),e,'x')
FRONT_={'f-front':front('f','strap'),'f-pick':front('f','strap',0,hat=1),'f-wait':front('f','hold',more=lambda e:semmel(.31,0,1.27,e)),'f-wrong':front('f','shrug'),'f-top':front('f',('rest','up'),0,hat=1,more=lambda e:beer(.03,.31,2.0,e)),'f-wave':front('f',('rest','wave')),
 'g-front':front('g',('rest','hip')),'g-pick':front('g',('rest','hip'),0,'on'),'g-wait':front('g',('watch','rest'),more=watch),'g-wrong':front('g','fold',1,'low'),'g-top':front('g',('rest','up'),0,'on'),'g-wave':front('g',('rest','wave'))}
for n,fn in FRONT_.items(): add(n,(-78,78,66,338),fn,4,spp=40)
for n,fn in dict(thermos=thermos,gurkerl=gurkerl,ersatz=ersatz,semmel=lambda e:semmel(0,0,.2,e,1.9),bier=lambda e:beer(0,0,.2,e,2.0),krapfen=krapfen,zeitung=zeitung).items(): add('bag-'+n,(-40,40,220,305),(lambda fn:lambda:fn(empty((0,0,.2),-75,1)))(fn),3)
if __name__=='__main__':
    dq=float(os.environ.get('Q','1'))
    for n in sys.argv[1:]:
        _f[0]=None; be('f'); EYES[0]=HAT[0]=0; GLASS[0]='up'
        if n=='snow': tile(2.4*dq,spp=int(40*max(dq,.3))); continue
        b,fn,q,sh,spp=A[n]; setup(*b,q*dq,int(spp*max(dq,.25)),sh); fn(); finish(n,dict(box=b,q=q*dq),sh)
