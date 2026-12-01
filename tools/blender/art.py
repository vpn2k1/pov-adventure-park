"""Render ảnh 2D (hero Home + banner 3 world) từ các model JSON. Chạy: blender -b --python tools/blender/art.py [-- hero water theme mountain]
Ảnh PNG ghi vào docs/art/render/, chuyển WebP vào assets/art/ bằng tools/blender/to_webp.py."""
import json,math,os,random,sys
sys.path.insert(0,os.path.dirname(__file__))
from kit import ROOT,OUT,srgb
import bpy
from mathutils import Vector
RENDER=os.path.join(ROOT,'docs','art','render')
THEMES={
 'water':dict(top='#2E8FE0',hor='#CFF3FF',sun='#FFF3C8',ground='#7CCB6B',water='#3FD2E6',wall='#0E8AA7',rim='#FFD37B',props=['palm','round_tree','rock'],sunE=3.2),
 'theme':dict(top='#6C63E8',hor='#FFC9A3',sun='#FFD9A0',ground='#93D56A',water='#3FD2E6',wall='#0E8AA7',rim='#FFD37B',props=['round_tree','round_tree','rock'],sunE=3.0,rail=True),
 'mountain':dict(top='#4F7FC8',hor='#E4F2FA',sun='#FFFFFF',ground='#E6F2F7',water='#BFEFFF',wall='#8FD3EA',rim='#FFFFFF',props=['pine_snow','pine_snow','rock'],sunE=3.0),
}
def mat_vc():
    m=bpy.data.materials.new('vc');m.use_nodes=True;nt=m.node_tree;a=nt.nodes.new('ShaderNodeAttribute');a.attribute_name='Col'
    b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0
    nt.links.new(a.outputs['Color'],b.inputs['Base Color']);return m
def mesh_from(name,verts,faces,vcols,mat):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces)
    ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    for li,l in enumerate(me.loops):c=vcols[l.vertex_index];ca.data[li].color=(c[0],c[1],c[2],1)
    me.materials.append(mat);return me
def load_model(name,mat):
    d=json.load(open(os.path.join(OUT,name+'.json')));P,C=d['p'],d['c'];n=len(P)//9
    v=[(P[i*3]/1000,-P[i*3+2]/1000,P[i*3+1]/1000) for i in range(n*3)]
    return mesh_from(name,v,[(i*3,i*3+1,i*3+2) for i in range(n)],[(C[i*3]/255,C[i*3+1]/255,C[i*3+2]/255) for i in range(n*3)],mat)
def place(sc,me,loc,rot=0,scale=1,name='o'):
    ob=bpy.data.objects.new(name,me);ob.location=loc;ob.rotation_euler=(0,0,rot);ob.scale=(scale,)*3;sc.collection.objects.link(ob);return ob
class Path:
    """Đường S-curve đơn giản: heading tích phân từ độ cong sin; trả về mẫu (pos,right,fwd)."""
    def __init__(s,length=120,amp=.045,step=.6):
        s.pts=[];p=Vector((0,0,0));h=0
        for i in range(int(length/step)+1):
            fwd=Vector((-math.sin(h),math.cos(h),0));right=Vector((math.cos(h),math.sin(h),0));s.pts.append((p.copy(),right,fwd))
            h+=amp*math.sin(i*step/length*math.pi*2.2)*step;p=p+fwd*step
    def at(s,t):return s.pts[min(len(s.pts)-1,max(0,int(t*(len(s.pts)-1))))]
def ribbon(path,shape,colors,mat,name):
    """shape: [(x,z)] ngang; colors: [rgb] theo cột. Dải theo path."""
    V,F,Cc=[],[],[];n=len(shape)
    for pi,(p,r,f) in enumerate(path.pts):
        for j,(x,z) in enumerate(shape):V.append((p.x+r.x*x,p.y+r.y*x,p.z+z));Cc.append(colors(pi,j) if callable(colors) else colors[j])
        if pi:
            for j in range(n-1):a=(pi-1)*n+j;F.append((a,a+1,a+1+n,a+n))
    return mesh_from(name,V,F,Cc,mat)
def sky(sc,t):
    w=bpy.data.worlds.new('w');w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background']
    tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');cr=nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs['Z'],cr.inputs[0]);nt.links.new(cr.outputs['Color'],bg.inputs['Color'])
    cr.color_ramp.elements[0].position=.5;cr.color_ramp.elements[0].color=(*srgb(t['hor']),1)
    cr.color_ramp.elements[1].position=.85;cr.color_ramp.elements[1].color=(*srgb(t['top']),1);bg.inputs['Strength'].default_value=1.0;sc.world=w
def scene(world,res,cam_loc,cam_target,fov=66,pov=False,seed=3,length=140):
    t=THEMES[world];bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    sc.render.engine='BLENDER_EEVEE';sc.view_settings.view_transform='Standard';sc.render.resolution_x,sc.render.resolution_y=res
    sc.eevee.taa_render_samples=24;sky(sc,t);vc=mat_vc();path=Path(length)
    # máng/đường ray
    if t.get('rail'):
        for sx in (-1,1):
            sc.collection.objects.link(bpy.data.objects.new('rail',ribbon(path,[(sx*.9-.07,.2),(sx*.9-.07,.34),(sx*.9+.07,.34),(sx*.9+.07,.2)],[srgb('#F2B84B')]*4,vc,'r')))
        sl=mesh_from('sl',[(-1.3,-.18,.0),(1.3,-.18,.0),(1.3,.18,.0),(-1.3,.18,.0),(-1.3,-.18,.18),(1.3,-.18,.18),(1.3,.18,.18),(-1.3,.18,.18)],
         [(0,1,2,3),(4,5,6,7),(0,1,5,4),(2,3,7,6),(1,2,6,5),(0,3,7,4)],[srgb('#7A5638')]*8,vc)
        for i in range(0,len(path.pts),2):
            p,r,f=path.pts[i];place(sc,sl,(p.x,p.y,.0),math.atan2(r.y,r.x)).name='sleeper'
    else:
        w=1.5;shp=[(w*math.sin(a)/math.sin(1.42),w*(1-math.cos(a))*.78) for a in [-1.42+i*2.84/16 for i in range(17)]]
        W,R=srgb(t['wall']),srgb(t['rim'])
        def wallc(pi,j):
            c=R if j in (0,1,15,16) else W;k=1.0 if (pi//7)%2==0 else .88
            return [x*k for x in c]
        sc.collection.objects.link(bpy.data.objects.new('trough',ribbon(path,shp,wallc,vc,'t')))
        wsh=[(w*.7*(-1+i*2/8),.1) for i in range(9)]
        def waterc(pi,j):
            e=abs(j-4)/4;base=srgb(t['water']);k=(1.0 if (pi//5)%2==0 else .9)*(1-.18*e)
            foam=max(0,e-.82)*4;return [min(1,x*k+foam*.5) for x in base]
        sc.collection.objects.link(bpy.data.objects.new('water',ribbon(path,wsh,waterc,vc,'w')))
    gx=[-60,-30,-4,4,30,60];gz=[-6,-1.5,-.9,-.9,-1.5,-6]
    gcol=[srgb(t['ground'])]*6
    g=ribbon(path,list(zip(gx,gz)),gcol,vc,'g');sc.collection.objects.link(bpy.data.objects.new('ground',g))
    # props
    meshes={n:load_model(n,vc) for n in set(t['props']+['legs'])};rnd=random.Random(seed)
    for i in range(70):
        p,r,f=path.at(rnd.random());side=rnd.choice((-1,1));off=side*(rnd.uniform(3.6,14))
        kind=t['props'][i%len(t['props'])];sz=rnd.uniform(.9,1.6)*(1.0 if kind!='rock' else 1.3)
        place(sc,meshes[kind],(p.x+r.x*off,p.y+r.y*off,-1.0 if abs(off)>4.5 else -.9),rnd.random()*6.28,sz,kind)
    import bmesh
    cm=bpy.data.meshes.new('cloud');bm=bmesh.new()
    for (x,z,r) in [(0,0,5),(-5,-1,3.6),(5,-.8,3.8),(1.8,2.2,3.4)]:
        bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r,matrix=__import__('mathutils').Matrix.Translation((x,0,z)))
    bm.to_mesh(cm);bm.free();cm.materials.append(mat_vc());ca=cm.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    for li in range(len(cm.loops)):ca.data[li].color=(1,1,1,1)
    for i in range(9):
        o=place(sc,cm,(rnd.uniform(-90,90),rnd.uniform(90,200),rnd.uniform(28,60)),0,rnd.uniform(.8,1.5),'cloud');o.scale.y*=.45
    if pov:place(sc,meshes['legs'],(0,.8,.3),0,.62,'legs')
    sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));sun.data.energy=t['sunE'];sun.data.color=srgb(t['sun']);sun.rotation_euler=(math.radians(48),math.radians(8),math.radians(-35));sc.collection.objects.link(sun)
    c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));c.data.sensor_fit='VERTICAL';c.data.angle=math.radians(fov);c.data.clip_start=.05;c.data.clip_end=400
    c.location=cam_loc;c.rotation_euler=(Vector(cam_target)-Vector(cam_loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(c);sc.camera=c
    return sc
def render(sc,name):
    os.makedirs(RENDER,exist_ok=True);sc.render.filepath=os.path.join(RENDER,name+'.png');bpy.ops.render.render(write_still=True);print('RENDER',name)
JOBS={
 'hero':lambda:('water',dict(res=(720,1600),cam_loc=(0,0,.64),cam_target=(0,10,.35),pov=True)),
 'water':lambda:('water',dict(res=(720,300),cam_loc=(9,12,5.5),cam_target=(0,24,.5),fov=44)),
 'theme':lambda:('theme',dict(res=(720,300),cam_loc=(9,12,5.5),cam_target=(0,24,.5),fov=44)),
 'mountain':lambda:('mountain',dict(res=(720,300),cam_loc=(9,12,5.5),cam_target=(0,24,.5),fov=44)),
}
if __name__=='__main__':
    names=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(JOBS)
    for n in names:
        w,k=JOBS[n]();render(scene(w,**k),n)
