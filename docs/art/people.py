# Ferdl and Gitti: the same small model, two people. be('f') or be('g') says who is drawn from then on.
# On the rides both keep their eyes hidden, he under his hat and she behind her glasses. From the front you see them.
from hill import *; import hill, kit
_blob=kit.blob; _pack=hill.pack; _head=hill.head
WHO=['f']; EYES=[0]; HAT=[0] # HAT 1: pulled down over the eyes. GLASS: up on the forehead, on the eyes, or low on the nose
DARK='#231a1c'
LOOK=dict(f=dict(jacket=FIR,trousers='#1f2a3c',pack=RED,ski=BLUE,boot='#161b22'), g=dict(jacket='#f1ece1',trousers='#8c2a1f',pack=BLUE,ski=BLUE,boot='#161b22'))
HAIR=['#5b3423']; BAND=[RED]; GLASS=['up']
def eyes(x,y,z,parent,k=1):
    if EYES[0]:
        for s in(-1,1): _blob([((x+.121,y+s*.056,z+.024),(x+.121,y+s*.056,z+.034),.0135*k,.0135*k)],mat('#16202b',.35,.5),parent,.01,.004)
def head(p,parent,back=False):
    x,y,z=p
    if WHO[0]=='f':
        if HAT[0]: # hat pulled down over the eyes
            n0=set(bpy.context.scene.objects); _head(p,parent,back)
            for o in set(bpy.context.scene.objects)-n0:
                if o.data.materials and o.data.materials[0].name in(C['hat'],'#d9941f'): o.location.z-=.028
            return
        _head(p,parent,back); eyes(x,y,z,parent); return
    hm=mat(HAIR[0],.6,.25); bm=mat(BAND[0],.75,.15)
    _blob([((x,y,z),(x+.01,y,z+.05),.122,.12),((x+.11,y,z+.006),(x+.143,y,z-.002),.026,.024)],M('skin'),parent,.03,.012)
    # hair: a cap over the skull, open at the face
    _blob([((x-.03,y,z+.02),(x-.012,y,z+.092),.137,.135),((x-.07,y-.07,z-.03),(x-.07,y+.07,z-.03),.07,.07)],hm,parent,.05,.012)
    n=40; tube([(x-.004+.146*math.cos(a),y+.146*math.sin(a),z+.088+.012*math.cos(a)) for a in np.linspace(0,2*math.pi,n,endpoint=False)],.034,bm,parent,True)
    _blob([((x-.045,y,z+.27),(x-.045,y,z+.285),.083,.08),((x-.03,y,z+.2),(x-.04,y,z+.24),.06,.05)],hm,parent,.03,.012) # the bun
    g=GLASS[0]; dx,gz,r=dict(up=(.176,z+.112,.044),on=(.130,z+.030,.047),low=(.172,z-.030,.040))[g]
    for s in(-1,1): cyl((x+dx,y+s*.056,gz),r,.022,mat('#16202b',.15,.6),parent,'x',.006); cyl((x+dx-.004,y+s*.056,gz),r+.007,.014,mat(BAND[0],.5,.3),parent,'x',.004)
    tube([(x+dx+.002,y-.02,gz+.01),(x+dx+.002,y+.02,gz+.01)],.008,mat(BAND[0],.5,.3),parent)
    if g!='up':
        for s in(-1,1): g=='on' and box(x+.082,y+s*.118,gz+.004,.07,.016,.075,mat('#16202b',.3,.4),parent,.007,(0,0,s*-.32))
        for s in(-1,1): tube([(x+dx-.004,y+s*.1,gz+.006),(x-.02,y+s*.142,z+.045)],.008,mat('#16202b',.3,.5),parent)
    if g!='on': eyes(x,y,z,parent,1.05)
    m=[(-.030,-.052),(-.012,-.060),(.010,-.060),(.034,-.046)] # a dry half smile
    tube([(x+.127-abs(p)*.12,y+p,z+q) for p,q in m],.0065,mat('#7a3a2e',.7,.2),parent,False,True)
def blob(prims,m,parent=None,k=.05,res=.022):
    if WHO[0]=='g' and m==M('jacket'): prims=[(a,b,r*.93,q*.93) if not isinstance(a,str) else (a,b,r,q) for a,b,r,q in prims]
    return _blob(prims,m,parent,k,res)
def pack(p,parent):
    x,y,z=p; _blob([('b',(x,y,z),(.09,.14,.2),.06)],M('pack'),parent,.02,.02); _blob([((x,y-.17,z+.31),(x,y+.17,z+.31),.075,.075)],mat(OCHRE if WHO[0]=='f' else ROSE),parent,.02,.015)
kit.head=hill.head=head; kit.blob=hill.blob=blob; hill.pack=kit.pack=pack
def be(w): WHO[0]=w; C.update(LOOK[w])
def stand(e,arms='rest',gear=True,head_turn=0): # looks along +x, both feet side by side. arms: one pose, or one for each side
    for s in(-1,1):
        kit.blob([((0,s*.10,.9),(.015,s*.115,.5),.105,.085),((.015,s*.115,.5),(0,s*.12,.16),.08,.062)],M('trousers'),e)
        kit.blob([((-.03,s*.12,.09),(.13,s*.14,.07),.08,.062)],M('boot'),e)
    kit.blob([((0,-.08,.93),(0,.08,.93),.13,.13)],M('trousers'),e)
    A={'rest':lambda s:[((0,s*.22,1.4),(-.01,s*.33,1.13),.075,.06),((-.01,s*.33,1.13),(.09,s*.31,.9),.058,.045)],
       'hip':lambda s:[((0,s*.22,1.4),(-.05,s*.42,1.17),.075,.06),((-.05,s*.42,1.17),(.08,s*.21,1.0),.058,.045)],
       'wave':lambda s:[((0,s*.22,1.4),(.02,s*.41,1.3),.075,.06),((.02,s*.41,1.3),(.06,s*.45,1.6),.058,.048)],
       'strap':lambda s:[((0,s*.22,1.4),(.06,s*.36,1.14),.075,.06),((.06,s*.36,1.14),(.19,s*.14,1.27),.058,.045)],
       'up':lambda s:[((0,s*.22,1.4),(0,s*.36,1.62),.075,.06),((0,s*.36,1.62),(.02,s*.31,1.92),.058,.048)],
       'shrug':lambda s:[((0,s*.22,1.42),(.03,s*.36,1.18),.075,.06),((.03,s*.36,1.18),(.16,s*.52,1.3),.058,.05)],
       'hold':lambda s:[((0,s*.22,1.4),(.07,s*.33,1.14),.075,.06),((.07,s*.33,1.14),(.27,s*.13,1.24),.058,.045)],
       'fold':lambda s:[((0,s*.22,1.4),(.08,s*.33,1.15),.075,.06),((.08,s*.33,1.15),(.24,-s*.10,1.17+.05*s),.058,.045)],
       'watch':lambda s:[((0,s*.22,1.4),(.06,s*.35,1.17),.075,.06),((.06,s*.35,1.17),(.24,s*.10,1.3),.058,.045)]}
    a=arms if isinstance(arms,tuple) else (arms,arms)
    kit.blob([((0,-.055,1.0),(0,.055,1.0),.158,.158),((0,0,1.02),(.01,0,1.38),.17,.165),((.01,-.17,1.4),(.01,.17,1.4),.1,.1)]+A[a[0]](-1)+A[a[1]](1),M('jacket'),e)
    h=empty((.03,0,1.66),head_turn,1,e); kit.head((0,0,0),h)
    if gear:
        hill.pack((-.24,0,1.2),e)
        for s in(-1,1): tube([(-.1,s*.13,1.5),(.06,s*.135,1.52),(.16,s*.14,1.42),(.185,s*.145,1.28),(.17,s*.15,1.1),(.08,s*.19,1.0)],.022,M('pack'),e,False,True)
    return e

def semmel(x,y,z,p,k=1):
    e=empty((x,y,z),0,k,p); _blob([((0,-.05,.035),(0,.05,.035),.075,.075)],mat('#d99a4a',.6,.3),e,.03,.012); box(0,0,.0,.18,.25,.05,mat('#df8f8f',.6,.3),e,.012); box(0,0,-.022,.15,.25,.014,mat('#f3ead2',.6,.3),e,.006); _blob([((0,-.05,-.05),(0,.05,-.05),.062,.062)],mat('#d99a4a',.6,.3),e,.03,.012); return e
def beer(x,y,z,p,k=1):
    e=empty((x,y,z),0,k,p); cyl((0,0,0),.075,.17,M('beer'),e); cyl((0,0,.11),.085,.06,M('foam'),e,bev=.025); tube([(0,.07,.06),(0,.14,.04),(0,.14,-.04),(0,.07,-.06)],.014,M('beer'),e); return e

def bart(x,y,z,p,k=1): return _blob([((x,y-.012*k,z),(x,y-.055*k,z-.012*k),.026*k,.024*k),((x,y-.055*k,z-.012*k),(x,y-.085*k,z+.006*k),.024*k,.008*k),((x,y+.012*k,z),(x,y+.055*k,z-.012*k),.026*k,.024*k),((x,y+.055*k,z-.012*k),(x,y+.085*k,z+.006*k),.024*k,.008*k)],M('dark'),p,.015*k,.006*k)

# What is in the rucksack, one thing for each day of the week
def thermos(e): cyl((0,0,.22),.11,.42,M('jacket'),e,bev=.02); cyl((0,0,.10),.113,.05,mat(OCHRE,.6,.2),e); cyl((0,0,.455),.075,.05,M('dark'),e); cyl((0,0,.54),.092,.14,mat(RED,.6,.2),e,bev=.02); tube([(0,.10,.34),(0,.2,.32),(0,.2,.14),(0,.10,.12)],.02,M('dark'),e)
def gurkerl(e):
    for i in range(7): a=i*2.4; r=.075 if i else 0; _blob([((r*math.cos(a),r*math.sin(a),.09+.01*(i%3)),(r*math.cos(a+.3),r*math.sin(a+.3),.33+.012*(i%2)),.043,.038)],mat('#5f8a3a',.5,.4),e,.01,.01)
    cyl((0,0,.23),.15,.42,mat('#cfe3d6',.08,.6,0,.28),e,bev=.03); cyl((0,0,.475),.142,.075,mat(RED,.5,.3),e,bev=.012)
    box(.147,0,.2,.012,.17,.13,mat('#ffffff',.6,.2),e,.004)
def krapfen(e):
    for x,y,z in((0,-.17,.1),(.02,.17,.1),(-.02,0,.3)):
        _blob([((x-.04,y,z-.02),(x+.04,y,z-.02),.125,.125),((x,y-.03,z+.0),(x,y+.03,z),.128,.128)],mat('#c9823a',.6,.3),e,.03,.012)
        a=np.linspace(0,2*math.pi,40,endpoint=False); tube([(x+.163*math.cos(q),y+.153*math.sin(q),z-.02) for q in a],.013,mat('#f0d9a2',.7,.2),e,True)
        _blob([((x-.02,y-.02,z+.098),(x+.02,y+.02,z+.098),.05,.05)],mat('#ffffff',.9,.1),e,.02,.01)
def zeitung(e):
    g=empty((0,0,.27),0,1,e); g.rotation_euler=(0,math.radians(-14),0)
    for i,d in enumerate((0,-.03,-.06)): box(d,0,0,.026,.42,.52,mat('#f3f2ee' if i!=1 else '#d9dcdf',.8,.1),g,.006)
    X=.0145; box(X,0,.195,.006,.36,.075,mat(RED,.7,.2),g,.001); box(X,-.09,.02,.006,.17,.2,mat(PALE,.7,.2),g,.001)
    for i in range(6): box(X,.095,.105-.035*i,.006,.15,.012,M('dark'),g,.001)
    for i in range(3): box(X,0,-.13-.035*i,.006,.36,.012,M('dark'),g,.001)
def ersatz(e): g=empty((0,0,.26),0,1,e); g.rotation_euler=(0,math.radians(-12),0); box(0,0,0,.03,.5,.34,mat('#ffffff',.7,.2),g,.012); box(-.03,0,0,.03,.5,.34,mat(OCHRE,.7,.2),g,.012); bart(.035,0,.0,g,2.2)
