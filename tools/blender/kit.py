"""Bộ dựng mô hình low-poly bằng Blender (chạy nền): blender -b --python tools/blender/models.py

Quy ước: Blender +Y = phía trước (-z trong three), +Z = lên (+y trong three), đơn vị mét.
Mỗi model = nhiều "part" (primitive + modifier bevel/subsurf + màu); gộp lại, tính AO bằng ray cast vào màu đỉnh,
xuất JSON số nguyên (vị trí mm, pháp tuyến *127, màu 0-255 tuyến tính) cho src/components/scene/models.ts.
"""
import json,math,os,random
import bpy,bmesh
from mathutils import Matrix,Vector
from mathutils.bvhtree import BVHTree
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
OUT=os.path.join(ROOT,'assets','models');PREVIEW=os.path.join(ROOT,'docs','art')
def srgb(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
class Model:
    def __init__(s,name):
        s.name=name;s.parts=[]
        bpy.ops.wm.read_factory_settings(use_empty=True)
    def add(s,kind,color,loc=(0,0,0),rot=(0,0,0),scale=(1,1,1),bevel=0.0,subdiv=0,smooth=False,jitter=0.0,seed=1,**k):
        """kind: cube|sphere|ico|cone|cyl|torus. rot theo độ. bevel>0 bo cạnh; subdiv>0 làm mịn; jitter làm méo đỉnh (đá)."""
        bm=bmesh.new()
        if kind=='cube':bmesh.ops.create_cube(bm,size=1.0)
        elif kind=='sphere':bmesh.ops.create_uvsphere(bm,u_segments=k.get('u',10),v_segments=k.get('v',7),radius=.5)
        elif kind=='ico':bmesh.ops.create_icosphere(bm,subdivisions=k.get('sub',1),radius=.5)
        elif kind=='cone':bmesh.ops.create_cone(bm,cap_ends=True,segments=k.get('seg',8),radius1=.5,radius2=k.get('top',0.0)*.5,depth=1.0)
        elif kind=='cyl':bmesh.ops.create_cone(bm,cap_ends=True,segments=k.get('seg',8),radius1=.5,radius2=.5*k.get('top',1.0),depth=1.0)
        elif kind=='torus':
            R,r,a,b=.5,k.get('tube',.18),k.get('seg',20),k.get('ring',8);vs=[]
            for i in range(a):
                u=2*math.pi*i/a;row=[]
                for j in range(b):
                    v=2*math.pi*j/b;row.append(bm.verts.new(((R+r*math.cos(v))*math.cos(u),(R+r*math.cos(v))*math.sin(u),r*math.sin(v))))
                vs.append(row)
            for i in range(a):
                for j in range(b):bm.faces.new((vs[i][j],vs[(i+1)%a][j],vs[(i+1)%a][(j+1)%b],vs[i][(j+1)%b]))
        if jitter:
            rnd=random.Random(seed)
            for v in bm.verts:v.co+=Vector((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-1,1)))*jitter
        M=Matrix.Translation(loc)@Matrix.Rotation(math.radians(rot[2]),4,'Z')@Matrix.Rotation(math.radians(rot[1]),4,'Y')@Matrix.Rotation(math.radians(rot[0]),4,'X')@Matrix.Diagonal((*scale,1))
        bmesh.ops.transform(bm,matrix=M,verts=bm.verts)
        me=bpy.data.meshes.new('p');bm.to_mesh(me);bm.free()
        ob=bpy.data.objects.new('p',me);bpy.context.scene.collection.objects.link(ob)
        if bevel:
            m=ob.modifiers.new('b','BEVEL');m.width=bevel;m.segments=1;m.limit_method='ANGLE';m.angle_limit=math.radians(40)
        if subdiv:
            m=ob.modifiers.new('s','SUBSURF');m.levels=subdiv;m.render_levels=subdiv
        s.parts.append((ob,srgb(color),smooth));return ob
    def tris(s):
        dg=bpy.context.evaluated_depsgraph_get();out=[]
        for ob,col,smooth in s.parts:
            ev=ob.evaluated_get(dg);me=ev.to_mesh();me.calc_loop_triangles()
            if smooth:me.calc_normals() if hasattr(me,'calc_normals') else None
            for t in me.loop_triangles:
                ps=[me.vertices[i].co.copy() for i in t.vertices]
                ns=[me.vertices[i].normal.copy() if smooth else t.normal.copy() for i in t.vertices]
                out.append((ps,ns,col))
            ev.to_mesh_clear()
        return out
    def build(s,ao=.55,rays=24,reach=.3):
        T=s.tris()
        verts=[p for ps,_,_ in T for p in ps]
        tree=BVHTree.FromPolygons(verts,[(i*3,i*3+1,i*3+2) for i in range(len(T))])
        rnd=random.Random(7);dirs=[]
        while len(dirs)<rays:
            d=Vector((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-1,1)))
            if 0<d.length<=1:dirs.append(d.normalized())
        P,N,C=[],[],[]
        for ps,ns,col in T:
            for p,n in zip(ps,ns):
                n=n.normalized() if n.length else Vector((0,0,1));hit=0;n_ok=0
                for d in dirs:
                    if d.dot(n)<=0.05:continue
                    n_ok+=1
                    if tree.ray_cast(p+n*.004,d,reach)[0] is not None:hit+=1
                occ=hit/n_ok if n_ok else 0;k=1-ao*occ
                # lên cao hơn thì sáng hơn một chút (giả ánh sáng bầu trời)
                k*=.9+.1*max(-1,min(1,n.z))
                # Blender (x,y,z) -> three (x,z,-y)
                P+= [round(p.x*1000),round(p.z*1000),round(-p.y*1000)]
                N+= [round(n.x*127),round(n.z*127),round(-n.y*127)]
                C+= [min(255,round(col[0]*k*255)),min(255,round(col[1]*k*255)),min(255,round(col[2]*k*255))]
        s.data={'p':P,'n':N,'c':C};s.tri_count=len(T);return s
    def export(s):
        os.makedirs(OUT,exist_ok=True)
        with open(os.path.join(OUT,s.name+'.json'),'w') as f:json.dump(s.data,f,separators=(',',':'))
        print('EXPORT',s.name,'tris',s.tri_count,'bytes',os.path.getsize(os.path.join(OUT,s.name+'.json')))
    def preview(s,png,cam=(1.6,-2.2,1.2),target=(0,.3,.3),res=420):
        """Render xem trước bằng Eevee: đỉnh màu -> Base Color; không dùng cho game."""
        sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE';sc.view_settings.view_transform='Standard';sc.view_settings.look='None'
        sc.render.resolution_x=sc.render.resolution_y=res;sc.render.film_transparent=False
        w=bpy.data.worlds.new('w');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.8,.92,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55;sc.world=w
        me=bpy.data.meshes.new('v');P,N,C=s.data['p'],s.data['n'],s.data['c'];n=len(P)//9
        vs=[(P[i*3]/1000,-P[i*3+2]/1000,P[i*3+1]/1000) for i in range(n*3)]
        me.from_pydata(vs,[],[(i*3,i*3+1,i*3+2) for i in range(n)])
        ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
        for li,l in enumerate(me.loops):
            vi=l.vertex_index;ca.data[li].color=(C[vi*3]/255,C[vi*3+1]/255,C[vi*3+2]/255,1)
        ob=bpy.data.objects.new('view',me);sc.collection.objects.link(ob)
        mat=bpy.data.materials.new('m');mat.use_nodes=True;nt=mat.node_tree
        attr=nt.nodes.new('ShaderNodeAttribute');attr.attribute_name='Col'
        bsdf=nt.nodes['Principled BSDF'];bsdf.inputs['Roughness'].default_value=.85;bsdf.inputs['Specular IOR Level'].default_value=0
        nt.links.new(attr.outputs['Color'],bsdf.inputs['Base Color']);me.materials.append(mat)
        sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));sun.data.energy=1.0;sun.rotation_euler=(math.radians(50),0,math.radians(30));sc.collection.objects.link(sun)
        c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(c);sc.camera=c
        c.location=cam;d=Vector(target)-Vector(cam);c.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
        os.makedirs(PREVIEW,exist_ok=True);sc.render.filepath=os.path.join(PREVIEW,png);bpy.ops.render.render(write_still=True)
        print('PREVIEW',png)
