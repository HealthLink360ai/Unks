import bpy, sys, math, random, bmesh
from mathutils import Vector
shot=sys.argv[-3]; W,H,SPP=[int(x) for x in sys.argv[-2].split('x')]; out=sys.argv[-1]
D='./'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; random.seed(4)
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(name,color='#ffffff',rough=.5,metal=0,**kw):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=lin(color); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for k,v in kw.items(): b.inputs[k.replace('_',' ')].default_value=v
    return m,m.node_tree.nodes,m.node_tree.links,b
def noise_bump(N,L,b,scale,strength,dist=.01,stretch=None,detail=6):
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); n=N.new('ShaderNodeTexNoise'); bp=N.new('ShaderNodeBump')
    if stretch: mp.inputs['Scale'].default_value=stretch
    n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail
    bp.inputs['Strength'].default_value=strength; bp.inputs['Distance'].default_value=dist
    L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],n.inputs['Vector']); L.new(n.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); return n
def add(ob,m,smooth=True):
    ob.data.materials.append(m)
    if smooth:
        for p in ob.data.polygons: p.use_smooth=True
    return ob
def rbox(w,d,h,z,r,seg=6):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((v.co.x*w,v.co.y*d,v.co.z*h+z+h/2))
    me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('b',me); sc.collection.objects.link(o)
    b=o.modifiers.new('b','BEVEL'); b.width=r; b.segments=seg; b.limit_method='NONE'
    o.modifiers.new('w','WEIGHTED_NORMAL'); return o
def lathe(pts,m,seg=96):
    bm=bmesh.new(); rings=[]
    for r,z in pts: rings.append([bm.verts.new((r*math.cos(a*2*math.pi/seg),r*math.sin(a*2*math.pi/seg),z)) for a in range(seg)])
    for a,b in zip(rings,rings[1:]):
        for i in range(seg): bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]))
    bm.faces.new(rings[0][::-1])
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5)
    me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('l',me); sc.collection.objects.link(o); return add(o,m)
def curve(pts,rad,m,flat=None):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=4
    for p,q in zip(s.points,pts): p.co=(*q,1)
    c.resolution_u=16
    if flat: c.extrude=flat; c.bevel_depth=rad
    else: c.bevel_depth=rad; c.bevel_resolution=6
    o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); c.materials.append(m); return o
# materials
gold,N,L,b=mat('gold','#c29a55',.27,1); noise_bump(N,L,b,9,.10,.004,(1,1,60))
foil,_,_,_=mat('foil','#d9b36c',.28,1)
def paint(name,col,label):
    m,N,L,b=mat(name,col,.34,0,Coat_Weight=.55,Coat_Roughness=.12)
    if label:
        tc=N.new('ShaderNodeTexCoord'); im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(D+label); im.image.colorspace_settings.name='Non-Color'
        sep=N.new('ShaderNodeSeparateXYZ'); cmb=N.new('ShaderNodeCombineXYZ')
        L.new(tc.outputs['Object'],sep.inputs[0])
        def ma(op,a,v,v2=None):
            n=N.new('ShaderNodeMath'); n.operation=op; L.new(a,n.inputs[0]); n.inputs[1].default_value=v
            if v2 is not None: n.inputs[2].default_value=v2
            return n.outputs[0]
        L.new(ma('MULTIPLY_ADD',sep.outputs['X'],1/1.2,.5),cmb.inputs[0]); L.new(ma('MULTIPLY_ADD',sep.outputs['Z'],1/1.6,0),cmb.inputs[1])
        L.new(cmb.outputs[0],im.inputs['Vector'])
        front=ma('LESS_THAN',sep.outputs['Y'],-.40)
        mx=N.new('ShaderNodeMath'); mx.operation='MULTIPLY'; L.new(im.outputs['Color'],mx.inputs[0]); L.new(front,mx.inputs[1])
        ms=N.new('ShaderNodeMixShader'); o=N.get('Material Output'); g=N.new('ShaderNodeBsdfPrincipled'); g.inputs['Base Color'].default_value=lin('#e0bb78'); g.inputs['Metallic'].default_value=1; g.inputs['Roughness'].default_value=.33
        L.new(mx.outputs[0],ms.inputs[0]); L.new(b.outputs[0],ms.inputs[1]); L.new(g.outputs[0],ms.inputs[2]); L.new(ms.outputs[0],o.inputs['Surface'])
    return m
green=paint('green','#0e2a1e','label-coffee.png'); burg=paint('burg','#430b14','label-tea.png')
wall,N,L,b=mat('wall','#d8c6a6',.92); n=noise_bump(N,L,b,1.6,.35,.05)
rp=N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color=lin('#c9b48f'); rp.color_ramp.elements[1].color=lin('#e6d8bd'); rp.color_ramp.elements[0].position=.3; rp.color_ramp.elements[1].position=.7; L.new(n.outputs[0],rp.inputs[0]); L.new(rp.outputs[0],b.inputs['Base Color'])
marb,N,L,b=mat('marble','#ece7de',.16,0,Coat_Weight=.3)
tc=N.new('ShaderNodeTexCoord'); n1=N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=.32; n1.inputs['Detail'].default_value=9; n1.inputs['Distortion'].default_value=1.6
s1=N.new('ShaderNodeMath'); s1.operation='SUBTRACT'; s1.inputs[1].default_value=.5; ab=N.new('ShaderNodeMath'); ab.operation='ABSOLUTE'
r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=lin('#bdb5a8'); r.color_ramp.elements[1].color=lin('#ebe5da'); r.color_ramp.elements[1].position=.028
L.new(tc.outputs['Object'],n1.inputs['Vector']); L.new(n1.outputs[0],s1.inputs[0]); L.new(s1.outputs[0],ab.inputs[0]); L.new(ab.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color'])
porc,_,_,_=mat('porc','#f4efe4',.12,0,Coat_Weight=.6)
coffee,_,_,_=mat('coffee','#1c0d06',.06)
bean,N,L,b=mat('bean','#3a1d0d',.36,0,Coat_Weight=.25); noise_bump(N,L,b,14,.15,.004)
glass,_,_,_=mat('glass','#ffffff',.01,0,Transmission_Weight=1,IOR=1.45)
teaL,_,_,_=mat('teaL','#b3122a',.0,0,Transmission_Weight=1,IOR=1.33)
def cloth_mat(col,scale=1):
    m,N,L,b=mat('cloth',col,.88,0,Sheen_Weight=.25)
    tc=N.new('ShaderNodeTexCoord'); w1=N.new('ShaderNodeTexWave'); w2=N.new('ShaderNodeTexWave'); w2.bands_direction='Y'
    for w in (w1,w2): w.inputs['Scale'].default_value=60*scale; w.inputs['Distortion'].default_value=.6; L.new(tc.outputs['UV'],w.inputs['Vector'])
    a=N.new('ShaderNodeMath'); L.new(w1.outputs[1],a.inputs[0]); L.new(w2.outputs[1],a.inputs[1]); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.004
    L.new(a.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); return m,N,L,b
def tin(kind,x,y,rot):
    e=bpy.data.objects.new('e',None); sc.collection.objects.link(e)
    bdy=add(rbox(1.2,.82,1.6,0,.085,8),green if kind=='coffee' else burg)
    lid=add(rbox(1.255,.875,.30,1.50,.07,8),gold)
    bead=add(rbox(1.275,.895,.035,1.485,.016,4),gold)
    for o in (bdy,lid,bead): o.parent=e
    e.location=(x,y,0); e.rotation_euler[2]=math.radians(rot)
def cup(x,y,rot=0,s=1):
    e=bpy.data.objects.new('e',None); sc.collection.objects.link(e)
    sau=lathe([(0,.02),(.22,.02),(.25,0.0),(.30,.02),(.52,.075),(.62,.12),(.625,.135),(.61,.135),(.50,.09),(.28,.045),(0,.04)],porc)
    c=lathe([(0,.045),(.19,.045),(.21,.06),(.30,.14),(.375,.30),(.405,.52),(.415,.60),(.405,.61),(.392,.60),(.38,.52),(.35,.31),(.28,.17),(0,.11)],porc)
    q=lathe([(0,.525),(.375,.527),(.383,.534)],coffee)
    h=curve([(.36,0,.50),(.50,0,.55),(.62,0,.48),(.60,0,.33),(.48,0,.24),(.33,0,.22)],.032,porc)
    for o in (sau,c,q,h): o.parent=e
    e.location=(x,y,0); e.scale=(s,)*3; e.rotation_euler[2]=math.radians(rot)
def teaglass(x,y,rot=0):
    e=bpy.data.objects.new('e',None); sc.collection.objects.link(e)
    g=lathe([(0,.0),(.24,0),(.29,.03),(.33,.2),(.36,.5),(.375,.82),(.368,.83),(.36,.82),(.342,.5),(.31,.2),(.26,.07),(0,.06)],glass)
    t=lathe([(0,.0605),(.2595,.0705),(.3095,.2),(.3415,.5),(.351,.66),(0,.66)],teaL)
    h=curve([(.345,0,.68),(.50,0,.72),(.60,0,.60),(.56,0,.40),(.44,0,.28),(.325,0,.25)],.03,glass)
    for o in (g,t,h): o.parent=e
    e.location=(x,y,0); e.rotation_euler[2]=math.radians(rot)
def beans(cx,cy,n,sp):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=28,v_segments=18,radius=1)
    for v in bm.verts:
        x,y,z=v.co
        if z<0: z*=.45
        g=math.exp(-((y+.12*math.sin(x*2.6))/.13)**2)*(1-abs(x)**4)
        if z<0: z+=.30*g
        v.co=Vector((x*.085,y*.058,z*.05))
    me=bpy.data.meshes.new('bean'); bm.to_mesh(me); bm.free(); me.materials.append(bean)
    for p in me.polygons: p.use_smooth=True
    pos=[]
    for _ in range(4000):
        if len(pos)>=n: break
        a=random.random()*6.28; d=sp*random.random()**.8; p=(cx+d*math.cos(a)*1.5,cy+d*math.sin(a)*.8)
        if all((p[0]-q[0])**2+(p[1]-q[1])**2>.019 for q in pos):
            pos.append(p); o=bpy.data.objects.new('bn',me); sc.collection.objects.link(o); up=random.random()<.62
            o.location=(*p,.024 if up else .046); o.rotation_euler=(math.pi if up else random.uniform(-.2,.2),random.uniform(-.2,.2),random.random()*6.28)
def apron(x,y,ztop,s=1.0,seed=0):
    # outline as function of height t (0 top..1 hem)
    nx,ny=110,170; Hh=3.0
    def half(t):
        z=t*Hh
        if z<.95: k=z/.95; return .50+ (1.12-.50)*(k**2.6)
        return 1.12+.06*(z-.95)/2.05
    bm=bmesh.new(); uv=bm.loops.layers.uv.new('u'); g=[]
    def fold(u,t):
        X=u*half(t); w=min(1,max(0,(t-.12)/.88))
        f=.10*w**1.1*math.sin(X*6.1+.7+1.2*t+seed)+.055*w*math.sin(X*11.3-1.1*t+2)+.02*w*math.sin(X*21+t*3)
        f+=-.05*math.exp(-((X)/.33)**2)*math.exp(-((t-.10)/.09)**2)   # bib sag
        return f-.10*(X/1.1)**2*(1-w*.5)
    for j in range(ny+1):
        t=j/ny; row=[]
        for i in range(nx+1):
            u=2*i/nx-1; X=u*half(t); pull=1-.10*min(1,max(0,(t-.3)/.7))
            sag=.035*(1-u*u)*math.exp(-t/.05)
            z=-t*Hh-sag-.05*t*(1-u*u)*(1)
            row.append(bm.verts.new((X*pull*s,fold(u,t)*s,z*s)))
        g.append(row)
    for j in range(ny):
        for i in range(nx):
            f=bm.faces.new((g[j][i],g[j+1][i],g[j+1][i+1],g[j][i+1])); f.smooth=True
            for l,(a,c) in zip(f.loops,((i,j),(i,j+1),(i+1,j+1),(i+1,j))): tt=c/ny; l[uv].uv=((2*a/nx-1)*half(tt),-tt*Hh)
    me=bpy.data.meshes.new('ap'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('ap',me); sc.collection.objects.link(o)
    m,N,L,b=cloth_mat('#10291d'); 
    # logo embroidered on bib
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(D+'logo.png'); im.image.colorspace_settings.name='Non-Color'; im.extension='CLIP'
    mp.inputs['Scale'].default_value=(1.45,1.45,1); mp.inputs['Location'].default_value=(.5,1.36,0)
    L.new(tc.outputs['UV'],mp.inputs[0]); L.new(mp.outputs[0],im.inputs['Vector']); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=lin('#10291d'); mx.inputs[7].default_value=lin('#cfa660'); L.new(im.outputs[0],mx.inputs[0]); L.new(mx.outputs[2],b.inputs['Base Color'])
    o.data.materials.append(m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.016
    o.location=(x,y,ztop)
    def P(u,t,off=-.02): return (x+u*half(t)*(1-.10*min(1,max(0,(t-.3)/.7)))*s,y+(fold(u,t)+off)*s,ztop-(t*Hh+.05*t*(1-u*u))*s)
    dark,_,_,_=cloth_mat('#11291f')
    # pocket: offset patch
    bm=bmesh.new(); uv=bm.loops.layers.uv.new('u'); n=50; gg=[]
    for j in range(n+1):
        t=.50+.25*j/n; gg.append([bm.verts.new(P((-.62+1.24*i/n)*1.0,t,-.035 if 0<j<n else -.03)) for i in range(n+1)])
    for j in range(n):
        for i in range(n):
            f=bm.faces.new((gg[j][i],gg[j+1][i],gg[j+1][i+1],gg[j][i+1])); f.smooth=True
            for l,(a,c) in zip(f.loops,((i,j),(i,j+1),(i+1,j+1),(i+1,j))): l[uv].uv=(a/n*1.4,-c/n*.75)
    me=bpy.data.meshes.new('pk'); bm.to_mesh(me); bm.free(); pk=bpy.data.objects.new('pk',me); sc.collection.objects.link(pk); mm,_,_,_=cloth_mat('#10291d'); pk.data.materials.append(mm); so=pk.modifiers.new('s','SOLIDIFY'); so.thickness=.02
    thread,_,_,_=mat('th','#d3ab66',.5)
    def stitch(a,bb,cnt):
        for k in range(cnt):
            q0=[a[i]+(bb[i]-a[i])*(k+.18)/cnt for i in (0,1)]; q1=[a[i]+(bb[i]-a[i])*(k+.82)/cnt for i in (0,1)]
            curve([P(*q0,-.052),P((q0[0]+q1[0])/2,(q0[1]+q1[1])/2,-.057),P(*q1,-.052)],.0065*s,thread)
    for uu in (-.60,.60,0): stitch((uu,.506),(uu,.742),16)
    stitch((-.60,.742),(.60,.742),34); stitch((-.60,.512),(.60,.512),34)
    # strap over hook, grommets, ties
    hz=ztop+.92*s
    lth,N2,L2,b2=mat('lea','#4a2a17',.5); noise_bump(N2,L2,b2,30,.2,.004)
    for sd in (-1,1):
        px=P(sd*.84,.03,-.03)
        curve([px,(x+sd*.40*s,y-.02,ztop+.25*s),(x+sd*.24*s,y+.0,ztop+.62*s),(x+sd*.06*s,y+.02,hz-.0),(x,y+.02,hz+.02)],.012*s,lth,flat=.035*s)
        bpy.ops.mesh.primitive_torus_add(major_radius=.052*s,minor_radius=.016*s,location=(px[0],px[1]-.012,px[2]),rotation=(math.pi/2,0,0),major_segments=48,minor_segments=16); add(bpy.context.object,gold)
        a=P(sd*.99,.335,0); curve([a,(a[0]+sd*.10*s,a[1]+.02,a[2]-.25*s),(a[0]+sd*.05*s,a[1]-.03,a[2]-.9*s),(a[0]+sd*.11*s,a[1]+.02,a[2]-1.5*s)],.008*s,dark,flat=.03*s)
    # brass hook
    bpy.ops.mesh.primitive_cylinder_add(radius=.13*s,depth=.04,location=(x,y+.17,hz-.02),rotation=(math.pi/2,0,0),vertices=64); add(bpy.context.object,gold)
    curve([(x,y+.17,hz-.05),(x,y+.02,hz-.08),(x,y-.09,hz-.05),(x,y-.13,hz+.05),(x,y-.12,hz+.10)],.03*s,gold)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.05*s,location=(x,y-.12,hz+.12)); add(bpy.context.object,gold)
# set
def counter(depth_back=2.0):
    c=add(rbox(30,7,.4,-.4,.03,4),marb); c.location=(0,depth_back-3.5+.0,0)
wy=2.0
def walls(y):
    bpy.ops.mesh.primitive_plane_add(size=40,location=(0,y,0),rotation=(math.pi/2,0,0)); add(bpy.context.object,wall)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
def look(loc,tgt,lens,f=None,fd=None):
    cam.location=loc; cam.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); cam.data.lens=lens
    if f: cam.data.dof.use_dof=True; cam.data.dof.aperture_fstop=f; cam.data.dof.focus_distance=fd or (Vector(tgt)-Vector(loc)).length
cam.data.sensor_width=36
if shot in('coffee','tea','duo','complete','wide'): counter(); walls(wy)
if shot=='coffee':
    tin('coffee',-.12,.0,-17); cup(1.02,-.72,-25,.92); beans(-.85,-1.05,26,.42); look((.25,-9.2,2.35),(.22,0,1.02),76,.35,9.2)
elif shot=='tea':
    tin('tea',-.12,.0,-17); teaglass(1.0,-.62,-20); look((.25,-9.2,2.35),(.22,0,1.02),76,.35,9.2)
elif shot=='duo':
    tin('coffee',-.72,.1,-10); tin('tea',.66,-.12,-20); look((.1,-10.2,2.3),(0.0,0,.98),82,.4,10.2)
elif shot=='complete':
    apron(.55,1.72,4.0,1.0); tin('coffee',-.95,-.05,-8); tin('tea',.38,-.45,-20); look((.1,-12.5,2.9),(0.05,0,2.12),62,.8,12.4)
elif shot=='wide':
    apron(3.1,1.72,3.5,1.0); tin('coffee',-.95,0,-8); tin('tea',.45,-.32,-20); cup(-2.25,-.75,200,.95); teaglass(1.75,-.85,-20); beans(-2.9,-1.5,20,.55); look((0,-13,2.5),(0,0,1.42),50,.6,12.8)
elif shot=='apron':
    walls(.32); apron(0,0,0,1.0); look((-.5,-13,-.9),(0,0,-1.05),84)
# light: low sun through a window gobo + soft fill
sun=bpy.data.lights.new('s','SUN'); sun.energy=7.2; sun.angle=math.radians(1.3); sun.color=(1,.74,.47); so=bpy.data.objects.new('s',sun); sc.collection.objects.link(so)
d=Vector((.80,.66,-.44)).normalized(); so.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
tgt=Vector((0,.2,1.15)) if shot!='apron' else Vector((0,0,-1.0))
if shot=='complete': tgt=Vector((0,.8,2.0))
blk,_,_,_=mat('blk','#050505',1)
q=d.to_track_quat('-Z','Y'); cen=tgt-d*9
def bar(cx,cy,w,h):
    bpy.ops.mesh.primitive_plane_add(size=1); o=bpy.context.object; o.scale=(w,h,1); o.rotation_mode='QUATERNION'; o.rotation_quaternion=q; o.location=cen+q@Vector((cx,cy,0)); add(o,blk,False); o.visible_camera=False; o.visible_glossy=False; o.visible_diffuse=False; o.visible_transmission=False
ow,oh=(5.2,4.0) if shot in('coffee','tea','duo') else (6.4,5.6) if shot!='wide' else (10,5)
for s_ in (-1,1): bar(s_*(ow/2+10),0,20,60); bar(0,s_*(oh/2+10),60,20)
for i in range(1,(3 if shot!='wide' else 5)): bar(-ow/2+i*ow/(3 if shot!='wide' else 5),0,.13,oh)
bar(0,oh*.12,ow,.13)
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes['Background']; bg.inputs[0].default_value=(1,.90,.78,1); bg.inputs[1].default_value=.42
def area(loc,tg,size,e,col):
    a=bpy.data.lights.new('a','AREA'); a.energy=e; a.size=size; a.color=col; o=bpy.data.objects.new('a',a); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tg)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
zc=0 if shot!='apron' else -2
area((-5,-5,4+zc),(0,0,1+zc),3.5,260,(1,.88,.72)); area((6,-6,3+zc),(0,0,1+zc),4,90,(.86,.92,1))
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=10; cy.transmission_bounces=10; cy.caustics_refractive=True; cy.sample_clamp_indirect=6
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=-.42
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.image_settings.file_format='PNG'; sc.render.filepath=out
bpy.ops.render.render(write_still=True)
