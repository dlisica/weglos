# Every figure of the game as its own picture with a transparent background. 1 unit = 1/107.5 m; the origin is the point where a ride holds the rope, 310 units above the snow.
from hill import *; import hill; _f=hill._f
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
def letter(ch,rod=.7,p=58): # sizes of the start screen: 1 unit = 1 px at 390 px width
    f=p/U; s=1.46*f; rod*=f; x_=.53*s; cyl((0,0,R-rod/2-.05*f),.03*s,rod+.1*f,M('dark'),None); base=R-rod-x_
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
for ch in 'weglos': add('letter-'+ch,(-48,58,-5,135),(lambda c:lambda:letter(c,.33 if c=='l' else .7))(ch),3.4)
def post(): m=M('dark'); box(0,.1,R/2-.1,.12,.12,R+.2,m,None,.02); box(0,0,R-.12,.7,.3,.09,m,None,.03,(0,-math.atan(K),0))
add('post',(-60,210,-20,350),post,2.4,1)
for n in (3,5): add(f'sign{n}',(-62,62,46,108),(lambda n:lambda:box(0,0,R-.72,.2+.155*n,.06,.38,mat('#ffffff',.6,.2),None,.03))(n),2.6)
for i,(h,s) in enumerate(((1.15,2),(.95,5),(1.3,8))): add(f'fir{i}',(-60,120,130,340),(lambda h,s:lambda:tree(0,0,0,h,s))(h,s),2.2,1)
def hp(w,h,s,wh,frm=None):
    def f(): CFG.clear(); CFG.update({'from':frm} if frm else {}); CFG['_']=1; heap(0,0,0,w,h,s,wh)
    return f
add('rock0',(-130,190,190,370),hp(1.15,.62,5.3,.4),2.2,1); add('rock1',(-130,190,190,370),hp(.85,.45,7.3,.4),2.2,1)
add('peak0',(-120,190,180,370),hp(1.5,.62,4.3,1),2.2,1); add('peak1',(-120,190,180,370),hp(1.2,.6,6.3,1),2.2,1); add('top',(-210,330,60,400),hp(2.6,1.1,4.3,1,26),2.0,1)
if __name__=='__main__':
    dq=float(os.environ.get('Q','1'))
    for n in sys.argv[1:]:
        _f[0]=None
        if n=='snow': tile(2.4*dq,spp=int(40*max(dq,.3))); continue
        b,fn,q,sh,spp=A[n]; setup(*b,q*dq,int(spp*max(dq,.25)),sh); fn(); finish(n,dict(box=b,q=q*dq),sh)
