from char import *
import sys, os, time
OUT='/home/claude/art/prop/'; os.makedirs(OUT,exist_ok=True)
FONT='/home/claude/art/luckiest.ttf'
def ob(o,m,ink=1):
    o.data.materials.clear(); o.data.materials.append(m); o['ink']=ink
    return o
def cyl(r,h,loc,m,rot=(0,0,0),bev=0,seg=48,ink=1,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=rot,vertices=seg)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=loc,rotation=rot,vertices=seg)
    o=bpy.context.object
    if bev: md=o.modifiers.new('b','BEVEL'); md.width=bev; md.segments=5; md.limit_method='ANGLE'
    for p in o.data.polygons: p.use_smooth=abs(p.normal.z)<0.5 or bev>0
    if bev:
        wn=o.modifiers.new('wn','WEIGHTED_NORMAL')
    return ob(o,m,ink)
def bx(sz,loc,m,bev=0.05,rot=(0,0,0),ink=1):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=sz; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: md=o.modifiers.new('b','BEVEL'); md.width=bev; md.segments=4
    return ob(o,m,ink)
def tor(R,r,loc,m,rot=(0,0,0),ink=1):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=loc,rotation=rot,major_segments=64,minor_segments=20); o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=True
    return ob(o,m,ink)
def fin(name,c,S,elev,az=0,res=(384,384),th=0.02,pad=1.06):
    ink_all(S,th); cam_ortho(Vector(c),S*pad,elev,az); s=bpy.context.scene; s.render.resolution_x,s.render.resolution_y=res; render(OUT+name+'.png'); print('OK',name,flush=True)
def st(): reset((384,384),24); lights()
W1=(0.62,0.31,0.1); W2=(0.42,0.18,0.05)
def balsa():
    st()
    for i in range(6):
        y=-1.05+i*0.42; cyl(0.23,4.3+(0.25 if i%2 else 0),(0,y,0.0),mat('l%d'%(i%2),[(0.66,0.34,0.12),(0.56,0.27,0.08)][i%2],0.8),(0,math.pi/2,0),0.04,24)
        for sx in (-1,1): cyl(0.15,0.03,(sx*(2.17+(0.12 if i%2 else 0)),y,0.0),mat('cut',(0.95,0.68,0.36),0.8),(0,math.pi/2,0),0,20,0.4)
    for x in (-1.45,1.45): bx((0.3,2.7,0.12),(x,0,0.26),mat('p',(0.5,0.22,0.06),0.8),0.04)
    for x in (-1.45,1.45):
        for y in (-1.05,-0.2,0.65): tor(0.27,0.045,(x,y,0.05),mat('rope',(0.95,0.8,0.5),0.9),(0,math.pi/2,0),0.5)
    fin('balsa',(0,0,0.05),5.0,27,0,(512,300))
def planta():
    st(); cyl(0.5,0.75,(0,0,0.38),mat('pot',(0.85,0.25,0.07),0.6),bev=0.03,r2=None); 
    o=bpy.context.object; o.scale=(1,1,1)
    cyl(0.62,0.22,(0,0,0.8),mat('pot',(0.85,0.25,0.07),0.6),bev=0.05); cyl(0.52,0.05,(0,0,0.9),mat('soil',(0.16,0.07,0.03),0.9),ink=0.4)
    L=add(G+'crops_pack/Lettuce_Harvested.glb'); mn,mx=bbox(L); P=bpy.data.objects.new('L',None); bpy.context.collection.objects.link(P)
    for q in L:
        if q.parent is None: q.parent=P
    P.scale=(1.75,)*3; P.location=(0,0,0.86); 
    for m in meshes(L): weld(m); smooth(m,1); tweak(m)
    setcol('DarkGreen',(0.2,0.68,0.08)); bpy.context.view_layer.update()
    w=mat('EyeW',(1,1,1),0.2); b=mat('EyeB',(0.01,0.01,0.02),0.15); h=mat('EyeH',(1,1,1),0.1,1.5)
    for sx in (-1,1):
        q=ball((sx*0.24+0.1,-0.52,1.28),0.2,w,(1,1,1.2)); q['ink']=0.6; q=ball((sx*0.24+0.15,-0.66,1.27),0.12,b,(1,1,1.2)); q['noink']=1; q=ball((sx*0.24+0.2,-0.77,1.35),0.04,h); q['noink']=1
    fin('planta',(0,0,1.0),2.5,9)
def lily():
    st(); L=add(G+'nature_pack/Lilypad.glb')
    for m in meshes(L):
        import bmesh
        pk=[i for i,mm in enumerate(m.data.materials) if mm and mm.name.startswith('Pink')]; bm=bmesh.new(); bm.from_mesh(m.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index in pk],context='FACES'); bm.to_mesh(m.data); bm.free(); tweak(m)
    setcol('Green',(0.12,0.56,0.1)); bpy.context.view_layer.update(); mn,mx=bbox(L); c=(mn+mx)/2; S=(mx-mn).x; fin('hoja',(c.x,c.y,c.z),S,34,20,(384,260),0.02,1.1)
def coin():
    st(); g=mat('gold',(1,0.62,0.04),0.3); d=mat('gold2',(0.95,0.45,0.02),0.35); R=(math.pi/2,0,0)
    cyl(1,0.22,(0,0,0),g,R,0.06,64); cyl(0.8,0.24,(0,-0.005,0),d,R,0.02,64,0.4); fin('moneda',(0,0,0),2.0,0,0,(256,256),0.024,1.08)
def bucket():
    st(); L=add(G+'modular_dungeon_1/Bucket.glb')
    for m in meshes(L): tweak(m,1.4,1.5)
    P=bpy.data.objects.new('L',None); bpy.context.collection.objects.link(P)
    for q in L:
        if q.parent is None: q.parent=P
    P.rotation_euler=(0,0,math.radians(22.5)); setcol('Wood',(0.62,0.28,0.08)); setcol('Metal',(0.45,0.5,0.62)); setcol('DarkMetal',(0.25,0.28,0.38)); bpy.context.view_layer.update(); mn,mx=bbox(L); fin('balde',(mn+mx)/2,(mx-mn).z,14,0,(384,420),0.02,1.08)
def scale():
    def M3(): return mat('g',(1,0.6,0.06),0.3), mat('w',(0.5,0.2,0.06),0.5), mat('r',(0.8,0.06,0.1),0.4)
    st(); gold,wd,red=M3(); cyl(1.2,0.25,(0,0,0.12),wd,bev=0.08); cyl(0.9,0.2,(0,0,0.34),gold,bev=0.08); cyl(0.14,3.6,(0,0,2.1),gold,bev=0.02); ball((0,0,0.62),0.3,gold); ball((0,0,4.02),0.26,gold); cyl(0.2,0.2,(0,0,3.3),gold,bev=0.05); fin('bal_base',(0,0,2.15),4.4,8,0,(300,512),0.018,1.06)
    st(); gold,wd,red=M3(); bx((6.0,0.2,0.2),(0,0,0),gold,0.07); ball((0,0,0),0.3,red)
    for s in (-1,1): ball((s*3,0,0),0.2,gold)
    fin('bal_brazo',(0,0,0),6.6,8,0,(640,110),0.012,1.03)
    st(); gold,wd,red=M3(); cyl(1.25,0.12,(0,0,0.06),gold,bev=0.05); o=cyl(1.0,0.3,(0,0,-0.1),gold,bev=0.05); o.scale=(0.7,0.7,1); fin('bal_plato',(0,0,0),2.7,16,0,(400,170),0.024,1.05)
def tower():
    cols=[(1,0.18,0.28),(1,0.55,0.05),(1,0.85,0.08),(0.15,0.75,0.25),(0.12,0.5,1)]
    for i,c in enumerate(cols):
        st(); R=0.62+i*0.2; cyl(R,0.44,(0,0,0.22),mat('a%d'%i,c,0.35),bev=0.16); q=cyl(0.2,0.05,(0,0,0.44),mat('hole',(0.12,0.05,0.1),0.9),ink=0.3); 
        fin('aro%d'%(i+1),(0,0,0.22),2.96,14,0,(512,200),0.0135,1.0)
    st(); cyl(0.13,3.5,(0,0,1.75),mat('p',(0.75,0.42,0.16),0.6),bev=0.08); cyl(0.5,0.12,(0,0,0.06),mat('p2',(0.5,0.22,0.07),0.6),bev=0.04); fin('palo',(0,0,1.75),3.7,14,0,(140,512),0.016,1.05)
    st(); L=add(G+'platformer_pack/Flag.glb')
    for m in meshes(L): smooth(m,0); tweak(m,1.3,1.4)
    mn,mx=bbox(L); fin('bandera',(mn+mx)/2,(mx-mn).z,6,0,(256,384),0.02,1.1)
def lamp():
    st(); br=mat('br',(0.85,0.45,0.08),0.35); cyl(0.55,0.16,(0,0,0.08),br,bev=0.05); cyl(0.55,0.14,(0,0,1.35),br,bev=0.05); cyl(0.5,0.4,(0,0,1.6),br,r2=0.16); tor(0.3,0.05,(0,0,2.05),br,(math.pi/2,0,0))
    q=cyl(0.42,1.15,(0,0,0.72),mat('fire',(1,0.72,0.22),0.5,2.2)); q['noink']=1
    for i in range(6): a=i*math.pi/3+0.3; cyl(0.045,1.2,(0.5*math.cos(a),0.5*math.sin(a),0.72),br,ink=0.5)
    fin('farol',(0,0,1.15),2.5,8,0,(300,384))
def vase():
    st(); L=add(G+'modular_dungeon_1/Vase.glb')
    for m in meshes(L): weld(m); smooth(m,1); tweak(m,1.4,1.4)
    setcol('Ceramic',(0.15,0.4,0.9)); mn,mx=bbox(L); fin('vasija',(mn+mx)/2,(mx-mn).z*1.1,12,0)
    st(); L=add(G+'modular_dungeon_1/Chest_Gold.glb')
    for m in meshes(L): tweak(m,1.4,1.4)
    P=bpy.data.objects.new('L',None); bpy.context.collection.objects.link(P)
    for q in L:
        if q.parent is None: q.parent=P
    P.rotation_euler=(0,0,math.radians(-28)); bpy.context.view_layer.update(); mn,mx=bbox(L); fin('cofre',(mn+mx)/2,(mx-mn).x,16,0)
def logo(txt,out,cols=((1,0.62,0.04),(1,0.2,0.03)),blue=(0.02,0.16,0.75),arc=0.9,tilt=9):
    reset((1400,560),32); world((0.7,0.7,0.95),0.9); sun((48,-10,-30),3.0,(1,0.96,0.9)); 
    f=bpy.data.fonts.load(FONT); m=mat('face',cols[0],0.3); nt=m.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*cols[1],1); r.color_ramp.elements[1].color=(*cols[0],1); r.color_ramp.elements[0].position=0.12; r.color_ramp.elements[1].position=0.62
    e=r.color_ramp.elements.new(0.85); e.color=(1,0.86,0.25,1); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs['Y'],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
    sd=mat('side',blue,0.4); xs=0; ls=[]
    for ch in txt:
        if ch==' ': xs+=0.35; continue
        c=bpy.data.curves.new('t','FONT'); c.body=ch; c.font=f; c.size=2; c.extrude=0.34; c.bevel_depth=0.05; c.bevel_resolution=3; o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update()
        dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); o=bpy.data.objects.new('L',me); bpy.context.collection.objects.link(o)
        me.materials.clear(); me.materials.append(m); me.materials.append(sd)
        for p in me.polygons: p.material_index=0 if p.normal.z>0.35 else 1
        w=o.dimensions.x; mnx=min(v.co.x for v in me.vertices); ls.append((o,xs-mnx,w)); xs+=w+0.07
    T=xs-0.07
    for i,(o,x,w) in enumerate(ls):
        cx=x+min(v.co.x for v in o.data.vertices)+w/2-T/2; t=cx/(T/2); y=arc*(1-t*t)*0.55; a=-t*math.radians(tilt)
        k=1+0.16*t*t; o.scale=(k,k,1); o.rotation_euler=(math.radians(90),0,0); piv=Vector((cx,0,y)); o.rotation_euler=Euler((math.radians(90),0,0)); 
        M_=Matrix.Translation(piv)@Matrix.Rotation(-a if False else a,4,'Y')@Matrix.Rotation(math.radians(90),4,'X')@Matrix.Scale(k,4)@Matrix.Translation(Vector((-(min(v.co.x for v in o.data.vertices)+w/2),-0.7,0))); o.matrix_world=M_; o['ink']=1
    bpy.context.view_layer.update(); mn,mx=bbox([o for o,_,_ in ls]); ink_all(T,0.0065)
    cam_ortho((mn+mx)/2+Vector((0,0,-0.1)),(mx-mn).x*1.09,-24,0); bpy.context.scene.render.resolution_x=1400; bpy.context.scene.render.resolution_y=int(1400*((mx-mn).z+1.1)/((mx-mn).x*1.09)); render(OUT+out+'.png'); print('OK',out,flush=True)
PR={'balsa':balsa,'planta':planta,'lily':lily,'coin':coin,'bucket':bucket,'scale':scale,'tower':tower,'lamp':lamp,'vase':vase,'logo':lambda:(logo('ACERTIJOS','logo_es'),logo('BRAINY RIDDLES','logo_en'))}
for k in (sys.argv[1:] or PR): PR[k]()
