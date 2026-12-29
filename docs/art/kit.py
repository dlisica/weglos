import bpy, numpy as np, math, os
from mathutils import Vector, Matrix
from scipy.ndimage import gaussian_filter as GF, map_coordinates as MC
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def reset(w,h,spp=48,world='#ffffff',ws=.6,scale=100):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; r=s.render; r.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.max_bounces=5; s.cycles.diffuse_bounces=3
    r.resolution_x=int(round(w)); r.resolution_y=int(round(h)); r.resolution_percentage=scale; r.threads_mode='AUTO'; s.view_settings.view_transform='Standard'; s.render.image_settings.file_format='PNG'
    W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True; b=W.node_tree.nodes.get('Background') or W.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=lin(world); b.inputs[1].default_value=ws
    o=W.node_tree.nodes.get('World Output') or W.node_tree.nodes.new('ShaderNodeOutputWorld'); W.node_tree.links.new(b.outputs[0],o.inputs[0]); return s
_m={}
def mat(c,rough=.75,spec=.25,sss=0,alpha=1,name=None):
    k=(c,rough,spec,sss,alpha)
    if k in _m:
        try: _m[k].name; return _m[k]
        except ReferenceError: pass
    m=bpy.data.materials.new(name or c); m.use_nodes=True; p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); p.inputs['Base Color'].default_value=lin(c); p.inputs['Roughness'].default_value=rough; p.inputs['Specular IOR Level'].default_value=spec
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(.4,.6,1); p.inputs['Subsurface Scale'].default_value=.12
    if alpha<1: p.inputs['Alpha'].default_value=alpha
    _m[k]=m; return m
def link(o,m=None,parent=None):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if parent: o.parent=parent
    return o
def mesh(v,f,m,smooth=True,parent=None,name='m'):
    d=bpy.data.meshes.new(name); d.from_pydata([tuple(map(float,x)) for x in v],[],[tuple(map(int,x)) for x in f]); d.update()
    if smooth: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    return link(bpy.data.objects.new(name,d),m,parent)
def cam(target,yaw,pitch,width,shift=(0,0),dist=200):
    # orthographic: pitch 90 = straight down, yaw 0 looks along +y; width = metres across the picture
    d=bpy.data.cameras.new('c'); d.type='ORTHO'; s=bpy.context.scene; asp=s.render.resolution_y/s.render.resolution_x; d.ortho_scale=width*max(1,asp); d.clip_end=5000; d.shift_x,d.shift_y=shift
    o=link(bpy.data.objects.new('c',d)); y,p=math.radians(yaw),math.radians(pitch); f=Vector((math.sin(y)*math.cos(p),math.cos(y)*math.cos(p),-math.sin(p))); o.location=Vector(target)-f*dist; o.rotation_euler=f.to_track_quat('-Z','Y').to_euler(); s.camera=o; return o
def sun(az,el,power=3,soft=1.2,col='#fff4e6'):
    # az = compass direction the light comes FROM, el = height above the horizon
    d=bpy.data.lights.new('s','SUN'); d.energy=power; d.angle=math.radians(soft); d.color=lin(col)[:3]; o=link(bpy.data.objects.new('s',d)); a,e=math.radians(az),math.radians(el); f=-Vector((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e))); o.rotation_euler=f.to_track_quat('-Z','Y').to_euler(); return o
def tube(pts,r,m,parent=None,cyc=False,smooth=False):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; c.use_fill_caps=True; s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=cyc
    for p,q in zip(s.points,pts): p.co=(*map(float,q),1)
    return link(bpy.data.objects.new('t',c),m,parent)
def box(cx,cy,cz,sx,sy,sz,m,parent=None,bev=.02,rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(cx,cy,cz)); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if rot: o.rotation_euler=rot
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=min(bev,min(sx,sy,sz)*.45); b.segments=3; o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    o.data.materials.append(m); o.parent=parent; return o
def cyl(p,r,h,m,parent=None,axis='z',bev=.01):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=p,vertices=40); o=bpy.context.object
    if axis=='y': o.rotation_euler=(math.pi/2,0,0)
    if axis=='x': o.rotation_euler=(0,math.pi/2,0)
    b=o.modifiers.new('b','BEVEL'); b.width=min(bev,h*.4,r*.4); b.segments=2; b.limit_method='ANGLE'; o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); o.data.materials.append(m); o.parent=parent; return o
from skimage.measure import marching_cubes
def blob(prims,m,parent=None,k=.05,res=.022):
    # smooth union of capsules (a,b,r1,r2) and boxes ('b',centre,half,round)
    P=[]; 
    for p in prims:
        if p[0]=='b': c,h=np.array(p[1]),np.array(p[2]); P+=[c-h-p[3],c+h+p[3]]
        else: a,b,r1,r2=p; P+=[np.array(a)-max(r1,r2),np.array(a)+max(r1,r2),np.array(b)-max(r1,r2),np.array(b)+max(r1,r2)]
    P=np.array(P); lo=P.min(0)-.08; hi=P.max(0)+.08; g=[np.arange(l,h,res) for l,h in zip(lo,hi)]; X=np.stack(np.meshgrid(*g,indexing='ij'),-1); D=None
    for p in prims:
        if p[0]=='b': q=np.abs(X-np.array(p[1]))-np.array(p[2]); d=np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-p[3]
        else: a,b,r1,r2=np.array(p[0],float),np.array(p[1],float),p[2],p[3]; ab=b-a; t=np.clip(((X-a)@ab)/max(ab@ab,1e-9),0,1); d=np.linalg.norm(X-a-t[...,None]*ab,axis=-1)-(r1+(r2-r1)*t)
        if D is None: D=d
        else: h=np.clip(.5+.5*(D-d)/k,0,1); D=D*(1-h)+d*h-k*h*(1-h)
    v,f,_,_=marching_cubes(D,0); return mesh(v*res+lo,f[:,::-1],m,True,parent)
def empty(loc=(0,0,0),yaw=0,scale=1,parent=None):
    o=bpy.data.objects.new('e',None); link(o); o.location=loc; o.rotation_euler=(0,0,math.radians(yaw)); o.scale=(scale,)*3; o.parent=parent; return o
# ---------- figures. x = direction of travel, z up, metres, feet or cabin floor at z=0
C=dict(jacket='#d9361f',trousers='#1f2a3c',skin='#e7b18c',hat='#f2b81f',boot='#15181f',pack='#2b5d57',ski='#f2b81f',metal='#8b949b',dark='#1b212b',wood='#c69a63',crate='#f2b81f',crate2='#d9361f',glass='#2e5a40',beer='#eda21a',foam='#ffffff',cabin='#d9361f')
def M(k): return mat(C[k],.6,.3)
def head(p,parent,back=False):
    x,y,z=p; blob([((x,y,z),(x+.01,y,z+.05),.125,.12),((x+.11,y,z+.01),(x+.15,y,z),.03,.03)],M('skin'),parent,.03,.015)
    blob([((x-.01,y,z+.09),(x-.02,y,z+.16),.142,.105),((x-.03,y,z+.29),(x-.03,y,z+.29),.055,.055)],M('hat'),parent,.02,.015)
    blob([((x+.12,y-.05,z-.045),(x+.12,y+.05,z-.045),.027,.027)],M('dark'),parent,.02,.012)
def skis(y,parent,z=.03,x0=-.75,x1=.95,m=None,lean=0):
    for s in (-1,1):
        pts=[(x0,y+s*.13,z)]+[(x0+(x1-x0)*t,y+s*.13,z) for t in (.3,.6,.85)]+[(x1+.1,y+s*.13,z+.06),(x1+.2,y+s*.13,z+.17)]
        v=[];f=[]
        for i,(a,b,c) in enumerate(pts): v+=[(a,b-.05,c),(a,b+.05,c),(a,b+.05,c+.03),(a,b-.05,c+.03)]
        for i in range(len(pts)-1):
            for j in range(4): f.append((4*i+j,4*i+(j+1)%4,4*i+4+(j+1)%4,4*i+4+j))
        f+=[(3,2,1,0),tuple(4*(len(pts)-1)+j for j in range(4))]; mesh(v,f,m or M('ski'),False,parent)
def pack(p,parent): x,y,z=p; blob([('b',(x,y,z),(.09,.14,.2),.06)],M('pack'),parent,.02,.02); blob([((x,y-.17,z+.31),(x,y+.17,z+.31),.075,.075)],mat('#f4efe3'),parent,.02,.015)
def walker(parent):
    e=parent
    blob([((0,.1,.92),(.2,.1,.55),.105,.085),((.2,.1,.55),(.27,.1,.16),.08,.06),((0,-.1,.92),(-.06,-.1,.52),.105,.085),((-.06,-.1,.52),(-.33,-.1,.24),.08,.06),((0,-.08,.95),(0,.08,.95),.13,.13)],M('trousers'),e)
    blob([((.27,.1,.1),(.42,.1,.07),.075,.06)],M('boot'),e); blob([((-.35,-.1,.18),(-.25,-.1,.05),.075,.055)],M('boot'),e)
    blob([((.02,0,1.02),(.08,0,1.38),.17,.165),((.08,-.17,1.4),(.08,.17,1.4),.1,.1),((.09,.22,1.4),(.2,.3,1.14),.075,.06),((.2,.3,1.14),(.42,.27,1.12),.058,.045),((.09,-.22,1.4),(.12,-.31,1.15),.075,.06),((.12,-.31,1.15),(.34,-.24,1.33),.058,.045)],M('jacket'),e)
    head((.12,0,1.66),e); pack((-.2,0,1.22),e)
    tube([(.42,.27,1.18),(.5,.27,.02)],.013,M('dark'),e)
    s=empty((.2,-.2,1.46),0,1,e); s.rotation_euler=(0,math.radians(24),0); skis(-.03,s,0,-1.25,.55)
def rider(parent): # on a T-bar, leaning back
    e=parent; skis(0,e)
    blob([((-.12,.11,.9),(.13,.12,.56),.105,.085),((.13,.12,.56),(.02,.13,.18),.08,.065),((-.12,-.11,.9),(.13,-.12,.56),.105,.085),((.13,-.12,.56),(.02,-.13,.18),.08,.065),((-.12,-.08,.93),(-.12,.08,.93),.13,.13)],M('trousers'),e)
    for s in (-1,1): blob([((0,s*.13,.17),(0,s*.13,.12),.085,.08),((0,s*.13,.12),(.14,s*.13,.1),.075,.055)],M('boot'),e)
    blob([((-.11,0,1.0),(-.06,0,1.37),.17,.165),((-.06,-.17,1.39),(-.06,.17,1.39),.1,.1),((-.05,.22,1.38),(.13,.28,1.18),.075,.06),((.13,.28,1.18),(.3,.24,1.32),.058,.045),((-.05,-.22,1.38),(.12,-.24,1.2),.075,.06),((.12,-.24,1.2),(.28,-.14,1.4),.058,.045)],M('jacket'),e)
    head((0,0,1.65),e)
def seated(parent,arm='rest',z=0): # hips at origin height z
    e=empty((0,0,z),0,1,parent)
    blob([((0,.11,.02),(.42,.12,.04),.11,.09),((.42,.12,.04),(.47,.13,-.36),.085,.065),((0,-.11,.02),(.42,-.12,.04),.11,.09),((.42,-.12,.04),(.47,-.13,-.36),.085,.065),((0,-.08,.05),(0,.08,.05),.13,.13)],M('trousers'),e)
    for s in (-1,1): blob([((.48,s*.13,-.4),(.48,s*.13,-.44),.08,.075),((.48,s*.13,-.44),(.62,s*.13,-.45),.07,.055)],M('boot'),e)
    A=[((-.02,.22,.52),(.1,.3,.26),.075,.06),((.1,.3,.26),(.36,.26,.24),.058,.045)]
    B=[((-.02,-.22,.52),(.16,-.32,.36),.075,.06),((.16,-.32,.36),(.36,-.3,.62),.058,.045)] if arm=='beer' else [((-.02,-.22,.52),(.1,-.3,.26),.075,.06),((.1,-.3,.26),(.36,-.26,.24),.058,.045)]
    blob([((0,0,.14),(-.02,0,.5),.17,.165),((-.02,-.17,.52),(-.02,.17,.52),.1,.1)]+A+B,M('jacket'),e); head((.04,0,.79),e)
    if arm=='beer': cyl((.42,-.3,.72),.075,.17,M('beer'),e); cyl((.42,-.3,.83),.085,.06,M('foam'),e,bev=.025); tube([(.49,-.3,.78),(.56,-.3,.76),(.56,-.3,.68),(.49,-.3,.66)],.014,M('beer'),e)
    return e
def clamp(parent,z): box(0,0,z,.62,.12,.12,M('dark'),parent,.04); [cyl((x,0,z+.1),.1,.1,M('dark'),parent,'y') for x in (-.2,.2)]
def tbar(parent,H=4.2):
    clamp(parent,H); cyl((0,0,H-.32),.13,.4,M('cabin'),parent); tube([(0,0,H-.5),(-.28,0,1.0)],.018,M('dark'),parent); tube([(-.32,-.5,.86),(-.32,.5,.86)],.035,M('wood'),parent); tube([(-.28,0,1.0),(-.32,0,.86)],.02,M('dark'),parent); rider(parent)
def chair(parent,H=3.2,m='dark'):
    d=M(m); clamp(parent,H); tube([(0,0,H),(0,0,H-.5),(-.55,0,H-.9),(-.55,0,.85)],.035,d,parent)
    for y in (-.62,.62): tube([(-.4,y,1.15),(-.36,y,.62),(.28,y,.6),(.34,y,.66)],.028,d,parent); tube([(-.36,y,1.0),(.3,y,1.0)],.022,d,parent)
    tube([(-.55,0,1.0),(-.4,-.62,1.15)],.028,d,parent); tube([(-.55,0,1.0),(-.4,.62,1.15)],.028,d,parent)
    for x in np.linspace(-.3,.22,5): box(x,0,.62,.09,1.24,.03,M('wood'),parent,.01)
    for z in (.78,.92,1.06): box(-.4,0,z,.03,1.24,.09,M('wood'),parent,.01)
    s=seated(parent,'rest',.74); t=empty((.5,0,-.53),0,1,s); skis(0,t)
def gondola(parent,H=3.6,inside=True):
    clamp(parent,H); tube([(0,0,H),(0,0,2.35)],.06,M('dark'),parent); box(0,0,2.3,.9,.7,.12,M('dark'),parent,.05)
    red=M('cabin'); blob([('b',(0,0,.42),(.86,.66,.3),.14)],red,parent,.02,.03); blob([('b',(0,0,2.12),(.8,.6,.02),.12)],red,parent,.02,.03)
    for x in (-.93,0,.93):
        for y in (-.74,.74): tube([(x,y,.7),(x*.95,y*.95,2.15)],.045,red,parent)
    for x in (-.96,.96): tube([(x,0,.7),(x*.95,0,2.15)],.04,red,parent)
    if inside: s=seated(parent,'rest',.85); s.location.x=.27
    for y in (-.86,): 
        for dx in (0,.13): t=empty((-.55+dx,y,.1),0,1,parent); t.rotation_euler=(math.pi/2,-math.pi/2,0); skis(0,t,0,0,1.5)
def crate(x,y,z,c,parent):
    m=M(c); t=.03; w,d,h=.46,.34,.3
    for a,b,p,q in ((x,y-d/2,w,t),(x,y+d/2,w,t),(x-w/2,y,t,d),(x+w/2,y,t,d)): box(a,b,z+h/2,p,q,h,m,parent,.012)
    box(x,y,z+.02,w,d,.03,m,parent,.005)
    for i in range(4):
        for j in range(3): px,py=x-w/2+.075+i*.103,y-d/2+.07+j*.1; cyl((px,py,z+.17),.04,.28,M('glass'),parent); cyl((px,py,z+.36),.016,.14,M('glass'),parent)
def goods(parent,H=3.2):
    clamp(parent,H)
    for x in (-1.3,1.3):
        for y in (-.5,.5): tube([(0,0,H),(x,y,.1)],.02,M('dark'),parent)
    for i,y in enumerate(np.linspace(-.44,.44,5)): box(0,y,.05,2.9,.165,.07,M('wood'),parent,.012)
    for x in (-1.1,1.1): box(x,0,-.02,.1,1.1,.08,M('wood'),parent,.012)
    crate(-.95,.2,.09,'crate2',parent); crate(-.95,-.2,.09,'crate',parent); crate(-.95,.2,.41,'crate',parent); crate(.95,.22,.09,'crate',parent)
    blob([((.98,-.22,.2),(.98,-.22,.58),.17,.17),((.98,-.22,.39),(.98,-.22,.39),.215,.215)],M('wood'),parent,.1,.02); [cyl((.98,-.22,q),.212,.035,M('metal'),parent) for q in (.27,.51)]
    seated(parent,'beer',.2).location.x=-.35
    for y in (.05,.17): t=empty((.55,y,.1),0,1,parent); t.rotation_euler=(0,math.radians(-82),0); skis(0,t,0,0,1.6) if y<.1 else None
RIDES={1:walker,2:tbar,3:chair,4:gondola,5:goods}
# ---------- real terrain
from PIL import Image
def terrain(sig=1.0):
    im=np.asarray(Image.open('/mnt/project-files/poc/game-3d/height.png')).astype('f8'); z=(im[...,0]*256+im[...,1])/65535*4200-300; pk=np.unravel_index(z.argmax(),z.shape); return GF(z,sig),22000/1024,pk
def render(path): bpy.context.scene.render.filepath=os.path.abspath(path); bpy.ops.render.render(write_still=True)
