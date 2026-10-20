"""The Concordance. Blender 5.2 source authoring, in metres, Z up.

Run in Blender with --python author.py -- --stage form|finish --output DIR.
The editable source retains shell cages, profile curves, bevels and named pivots.
"""
import bpy, math, json, sys, argparse
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi

args = argparse.ArgumentParser()
args.add_argument('--stage', default='form')
args.add_argument('--output', required=True)
args = args.parse_args(sys.argv[sys.argv.index('--') + 1:])
OUT = Path(args.output); OUT.mkdir(parents=True, exist_ok=True)
SOURCE = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.unit_settings.system = 'METRIC'
sc.unit_settings.scale_length = 1
sc.render.fps = 30
sc.frame_start, sc.frame_end = 1, 481
COLS = {}
ROOT = bpy.data.objects.new('Concordance_Asset', None)
sc.collection.objects.link(ROOT)
ROOT['intent'] = 'Consent above. Return below. Context held together.'
ROOT['units'] = 'metres'

def collection(name):
    if name not in COLS:
        c = bpy.data.collections.new(name); sc.collection.children.link(c); COLS[name] = c
    return COLS[name]

def link(o, group, parent=None):
    for c in list(o.users_collection): c.objects.unlink(o)
    collection(group).objects.link(o)
    o.parent = parent or ROOT
    return o

def mat(name, color, rough=.5, metal=0):
    m = bpy.data.materials.new(name)
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    m.diffuse_color = (*color, 1)
    return m

stone = mat('01_Honed_calcareous_mineral', (.53,.48,.39), .67)
enamel = mat('02_Deep_evergreen_enamel', (.019,.079,.063), .28)
graphite = mat('03_Blackened_structural_titanium', (.055,.063,.059), .34, .8)
nickel = mat('04_Satin_nickel_bearings', (.43,.46,.44), .29, 1)
copper = mat('05_Brushed_copper_binding', (.55,.246,.117), .29, 1)
ivory = mat('06_Mineral_information_ceramic', (.77,.74,.64), .42)
sage = mat('07_Sage_ceramic_inlay', (.16,.265,.22), .38)
dark = mat('08_Recessed_elastomer', (.018,.022,.02), .83)

def bevel(o, r=.025, n=3):
    m=o.modifiers.new('Resolved edge radius', 'BEVEL');m.width=r;m.segments=n
    m=o.modifiers.new('Area weighted normals','WEIGHTED_NORMAL');m.keep_sharp=True;m.weight=35
    return o

def mesh(name, verts, faces, material, group, parent=None, smooth=False):
    m=bpy.data.meshes.new(name+'_control');m.from_pydata(verts, [], faces);m.update()
    o=bpy.data.objects.new(name,m);collection(group).objects.link(o);o.parent=parent or ROOT
    m.materials.append(material)
    for p in m.polygons:p.use_smooth=smooth
    # Physical planar UVs for solid slabs. Curved sections override these below.
    uv=m.uv_layers.new(name='Physical_UV')
    for p in m.polygons:
        normal=p.normal;axis=max(range(3), key=lambda a:abs(normal[a]))
        a,b=[i for i in range(3) if i!=axis]
        for li in p.loop_indices:
            v=m.vertices[m.loops[li].vertex_index].co;uv.data[li].uv=(v[a]/2,v[b]/2)
    return o

def prism(name, xy, z0, z1, material, group, parent=None, radius=.025):
    n=len(xy);verts=[(x,y,z) for z in (z0,z1) for x,y in xy]
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return bevel(mesh(name,verts,faces,material,group,parent),radius)

def box(name, dims, loc, material, group, parent=None, radius=.025):
    x,y,z=dims;lx,ly,lz=loc
    return prism(name,[(lx-x/2,ly-y/2),(lx+x/2,ly-y/2),(lx+x/2,ly+y/2),(lx-x/2,ly+y/2)],lz-z/2,lz+z/2,material,group,parent,radius)

def empty(name,loc,group):
    o=bpy.data.objects.new(name,None);collection(group).objects.link(o);o.parent=ROOT;o.location=loc
    o.empty_display_type='ARROWS';o.empty_display_size=.22
    return o

def rod(name,a,b,r,material,group,parent=None,vertices=40):
    a,b=Vector(a),Vector(b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=(b-a).length)
    o=bpy.context.object;o.name=name;link(o,group,parent);o.location=(a+b)/2
    o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();o.data.materials.append(material)
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return bevel(o,min(.012,r*.15),2)

def lathe(name, profile, loc, material, group, parent=None, segments=64):
    # Profile is an editable radial section; closed section builds a real bearing ring.
    v=[];f=[];n=len(profile)
    for k in range(segments):
        a=2*pi*k/segments
        for r,z in profile:v.append((r*cos(a),r*sin(a),z))
    for k in range(segments):
        for j in range(n):f.append((k*n+j,((k+1)%segments)*n+j,((k+1)%segments)*n+(j+1)%n,k*n+(j+1)%n))
    o=mesh(name,v,f,material,group,parent,True);o.location=loc
    return bevel(o,.008,2)

def curve(name, pts, radius, material, group, parent=None):
    c=bpy.data.curves.new(name+'_editable_path','CURVE');c.dimensions='3D';c.resolution_u=16
    c.bevel_depth=radius;c.bevel_resolution=3
    s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for p,xyz in zip(s.bezier_points,pts):p.co=xyz;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,c);collection(group).objects.link(o);o.parent=parent or ROOT;c.materials.append(material)
    return o

def ribbon(name, pts, width, thickness, material, group):
    v=[];f=[]
    for i,p in enumerate(pts):
        t=Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(0,i-1)])
        side=Vector((-t.y,t.x,0)).normalized()*width/2
        for dz in (-thickness/2,thickness/2):
            for sg in (-1,1):v.append(tuple(Vector(p)+side*sg+Vector((0,0,dz))))
    for i in range(len(pts)-1):
        a=i*4;b=(i+1)*4
        f += [(a,b,b+1,a+1),(a+2,a+3,b+3,b+2),(a,a+2,b+2,b),(a+1,b+1,b+3,a+3)]
    f += [(0,1,3,2),(len(v)-4,len(v)-2,len(v)-1,len(v)-3)]
    return bevel(mesh(name,v,f,material,group,smooth=True),.025)

def strap(name, points, width, thick, material, group, parent):
    # Rounded rectangular ribbon swept through the YZ plane, with a retained section cage.
    pts=[]
    from mathutils.geometry import interpolate_bezier
    coords=[Vector(p) for p in points]
    for i in range(len(coords)-1):
        a,b=coords[i],coords[i+1]
        ta=(b-coords[max(i-1,0)]).normalized()
        tb=(coords[min(i+2,len(coords)-1)]-a).normalized()
        d=(b-a).length*.28
        pts.extend(interpolate_bezier(a,a+ta*d,b-tb*d,b,9)[:-1])
    pts.append(coords[-1]);v=[];f=[]
    for i,p in enumerate(pts):
        t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        n=Vector((0,-t.z,t.y))*thick/2
        for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]:v.append(tuple(p+Vector((a*width/2,0,0))+n*b))
    for i in range(len(pts)-1):
        for j in range(4):f.append((i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j))
    f.extend([(3,2,1,0),tuple(range(len(v)-4,len(v)))])
    return bevel(mesh(name,v,f,material,group,parent,True),.009,3)

def cubic(p0,p1,p2,p3,t):return tuple((1-t)**3*p0[i]+3*(1-t)**2*t*p1[i]+3*(1-t)*t*t*p2[i]+t**3*p3[i] for i in range(3))

# The terrain is split into load-bearing mineral sections rather than one display base.
prism('Context_foundation', [(-2.5,-1.9),(1.6,-2.4),(3.9,-1.5),(4.1,.6),(3.4,1.8),(-2.4,1.9)],.05,.48,stone,'01_Terrain',radius=.12)
prism('Shadow_joint_under_context', [(-2.35,-1.74),(1.55,-2.22),(3.75,-1.4),(3.93,.57),(3.28,1.62),(-2.25,1.72)],0,.13,graphite,'01_Terrain',radius=.06)
prism('Context_recessed_working_dais',[(-1.45,-1.3),(1.8,-1.66),(3.12,-1.02),(3.25,.65),(2.7,1.13),(-1.5,1.25)],.49,.8,enamel,'01_Terrain',radius=.09)
prism('Consent_west_abutment',[(-5.7,.35),(-3.74,.35),(-3.74,2.35),(-5.45,2.64),(-5.8,1.9)],.04,1.72,stone,'02_Consent',radius=.08)
prism('Consent_east_abutment',[(-2.25,.35),(-.92,.35),(-1,2.45),(-2.25,2.35)],.04,1.72,stone,'02_Consent',radius=.08)
box('Upper_west_tread',(1.9,1.28,.13),(-4.75,1.28,1.8),enamel,'02_Consent')
box('Upper_east_tread',(1.24,1.28,.13),(-1.58,1.28,1.8),enamel,'02_Consent')

# Doubly curved, tapered mineral canopy. Small section cage remains editable.
def shell(name, y0, y1, material, thickness, offset=0):
    nu,nv=29,9;v=[];f=[]
    for i in range(nu):
        t=i/(nu-1)
        x,y,z=cubic((-2.3,0,.47),(-3.15,0,5.35),(.0,0,6.55),(3.9,0,3.75),t)
        for j in range(nv):
            u=j/(nv-1)
            # Tapered fore-edge, a shallow crown and deliberate twist at the free tip.
            yy=y0+(y1-y0)*u+.72*sin(pi*t*1.32)
            zz=z+.20*sin(pi*u)*sin(pi*t)+.72*(y0+(y1-y0)*u-1)*sin(pi*t)+offset
            xx=x+.24*sin(pi*u)*t
            v.append((xx,yy,zz))
    for i in range(nu-1):
        for j in range(nv-1):a=i*nv+j;f.append((a,a+nv,a+nv+1,a+1))
    o=mesh(name,v,f,material,'03_Context_enclosure',smooth=True)
    uv=o.data.uv_layers.active
    for p in o.data.polygons:
        for li in p.loop_indices:
            k=o.data.loops[li].vertex_index;uv.data[li].uv=(k//nv/(nu-1)*4,k%nv/(nv-1)*(y1-y0)/2)
    sub=o.modifiers.new('Continuous section curvature','SUBSURF');sub.levels=2;sub.render_levels=2
    sol=o.modifiers.new('Architectural wall thickness','SOLIDIFY');sol.thickness=thickness;sol.offset=0
    b=o.modifiers.new('Honed rim','BEVEL');b.width=.035;b.segments=3
    o['construction']='29 longitudinal stations, 9 transverse sections. Retained smooth cage and wall thickness.'
    return o
shell('Mineral_forward_crest',.02,.88,stone,.29)
shell('Mineral_rear_countercrest',1.04,1.95,stone,.34,.045)
shell('Evergreen_forward_intrados',.10,.80,enamel,.045,-.19)
shell('Evergreen_rear_intrados',1.12,1.87,enamel,.045,-.18)
# A precise support under the free end, with a void between two canted webs.
for y in (.96,):
    verts=[(3.22,2.9-.11,.48),(3.67,2.9-.11,.48),(3.94,y-.11,3.69),(3.69,y-.11,3.83),
           (3.22,2.9+.11,.48),(3.67,2.9+.11,.48),(3.94,y+.11,3.69),(3.69,y+.11,3.83)]
    bevel(mesh('Cantilever_return_web_'+str(y),verts,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],graphite,'03_Context_enclosure'),.035)
    box('Recessed_web_shoe_'+str(y),(.7,.4,.1),(3.46,2.9,.54),nickel,'03_Context_enclosure',radius=.025)
prism('Rear_buttress_terrace',[(2.3,1.2),(3.8,1.1),(4.0,2.75),(3.7,3.3),(3.05,3.28),(2.6,1.85)],.05,.48,stone,'01_Terrain',radius=.085)
for t in (.22,.43,.66,.85):
    x,_,z=cubic((-2.3,0,.47),(-3.15,0,5.35),(.0,0,6.55),(3.9,0,3.75),t)
    shift=.72*sin(pi*t*1.32)
    curve('Intrados_structural_seam_'+str(t),[(x,.08+shift,z-.18-.66*sin(pi*t)),(x+.08,.98+shift,z-.16),(x,1.88+shift,z-.13+.63*sin(pi*t))],.034,graphite,'03_Context_enclosure')

# Context: independent coaxial bearing collars carry four full-depth registration leaves.
CX,CY=.02,-.13
box('Context_spine_foot',(.85,.85,.18),(CX,CY,.9),graphite,'04_Context_instrument',radius=.09)
rod('Fixed_registration_spine',(CX,CY,.91),(CX,CY,3.03),.12,nickel,'04_Context_instrument')
lathe('Spine_seated_flange',[(.12,0),(.31,0),(.31,.08),(.24,.13),(.12,.13)],(CX,CY,1.01),graphite,'04_Context_instrument')
PIVOTS=[]
for i,(angle,z) in enumerate([(-53,1.27),(-19,1.69),(21,2.11),(54,2.53)]):
    p=empty('Context_Leaf_'+str(i+1),(CX,CY,z),'04_Context_instrument');p.rotation_euler.z=math.radians(angle)
    p['semantic']=['Original inquiry','Relevant reply history','Relevant response context','Agreed next step'][i]
    p['mechanism']='Rotating collar and full-depth supported leaf. Vertical collapse remains on the fixed spine.'
    PIVOTS.append(p)
    lathe('Leaf_'+str(i+1)+'_bearing',[(.124,-.09),(.225,-.09),(.245,-.055),(.245,.055),(.225,.09),(.124,.09)],(0,0,0),nickel,'04_Context_instrument',p)
    lathe('Leaf_'+str(i+1)+'_copper_datum',[(.248,-.015),(.257,-.015),(.257,.015),(.248,.015)],(0,0,0),copper,'04_Context_instrument',p)
    outline=[(.18,-.33),(.43,-.69),(2.55,-.69),(2.84,-.40),(2.84,.39),(2.55,.68),(.43,.68),(.18,.33)]
    prism('Leaf_'+str(i+1)+'_structural_carrier',outline,-.065,.015,graphite,'04_Context_instrument',p,.024)
    inset=[(.48,-.58),(2.51,-.58),(2.72,-.35),(2.72,.34),(2.51,.57),(.48,.57),(.32,.29),(.32,-.28)]
    prism('Leaf_'+str(i+1)+'_information_layer',inset,.018,.087,[ivory,sage,ivory,enamel][i],'04_Context_instrument',p,.018)
    # Side registration shoes and underside folded stiffener create a believable load path.
    for side in (-1,1):
        box('Leaf_'+str(i+1)+'_edge_guide_'+str(side),(1.84,.045,.065),(1.52,side*.64,-.015),nickel,'04_Context_instrument',p,.012)
    box('Leaf_'+str(i+1)+'_root_rib',(1.85,.16,.06),(1.2,0,-.09),graphite,'04_Context_instrument',p,.02)
    for k in range(i+1):
        box('Leaf_'+str(i+1)+'_semantic_registration_'+str(k),(.36,.016,.007),(.78+k*.38,.34,.094),copper,'04_Context_instrument',p,.003)
    if i==0:
        # The inquiry is a single recessed mineral field.
        box('Inquiry_recess_margin',(1.6,.018,.005),(1.64,-.3,.091),graphite,'04_Context_instrument',p,.002)
    if i==1:
        for k in range(3):box('Reply_history_stratum_'+str(k),(1.45,.15,.025),(1.65,-.25+k*.21,.102+k*.008),ivory,'04_Context_instrument',p,.012)
    if i==2:
        for k in range(4):box('Response_context_incise_'+str(k),(.85-k*.12,.025,.007),(1.5,-.23+k*.13,.092),graphite,'04_Context_instrument',p,.003)
    if i==3:
        prism('Agreed_step_inset',[(1.8,-.22),(2.35,-.22),(2.52,0),(2.35,.22),(1.8,.22)],.09,.103,ivory,'04_Context_instrument',p,.008)

# Circular sector guides have real endpoints and attach to each bearing carrier.
for i,p in enumerate(PIVOTS):
    points=[(.48+1.72*cos(a),1.72*sin(a),-.13) for a in [(-.38+j*.76/22) for j in range(23)]]
    curve('Leaf_'+str(i+1)+'_outer_registration_sector',points,.025,nickel,'04_Context_instrument',p)
    for a in (-.38,.38):
        rod('Leaf_'+str(i+1)+'_radial_support_'+str(a),(.22,0,-.10),(.48+1.72*cos(a),1.72*sin(a),-.13),.028,graphite,'04_Context_instrument',p)
    for k in range(6):
        a=k*pi/3
        rod('Leaf_'+str(i+1)+'_collar_socket_'+str(k),(.19*cos(a),.19*sin(a),.09),(.19*cos(a),.19*sin(a),.10),.014,graphite,'04_Context_instrument',p,vertices=6)

# Two supported split binding bows, hinged below the stack, open until registration.
BIND=[]
BIND_SLIDE=empty('Binding_Slide',(1.90,0,0),'05_Binding')
for i,x in enumerate((1.12,2.39)):
    box('Binder_foundation_'+str(i),(.25,1.85,.15),(x,CY,1.01),graphite,'05_Binding',BIND_SLIDE,radius=.03)
    for side in (-1,1):
        y=CY+side*.80
        box('Binder_seated_pillow_'+str(i)+str(side),(.24,.18,.16),(x,y,1.15),graphite,'05_Binding',BIND_SLIDE,radius=.025)
        rod('Binder_fixed_axle_'+str(i)+str(side),(x-.18,y,1.22),(x+.18,y,1.22),.065,nickel,'05_Binding',BIND_SLIDE)
        p=empty('Binding_Bow_'+str(i)+'_'+str(side),(x,y,1.22),'05_Binding')
        p.parent=BIND_SLIDE
        # In the closed pose these rise, then wrap inward above the packet.
        points=[(0,0,0),(0,0,1.045),(0,-side*.11,1.175),(0,-side*.70,1.175),(0,-side*.78,1.145)]
        strap('Copper_binding_bow_'+str(i)+'_'+str(side),points,.14,.04,copper,'05_Binding',p)
        box('Binding_contact_pad_'+str(i)+str(side),(.14,.40,.035),(0,-side*.48,1.12),dark,'05_Binding',p,.013)
        p.rotation_euler.x=math.radians(-side*78)
        BIND.append((p,side))

for y in (-.97,.71):
    box('Binder_linear_guide_'+str(y),(4.35,.09,.085),(2.66,y,1.0),nickel,'05_Binding',radius=.018)
    box('Binder_guide_support_'+str(y),(4.55,.19,.18),(2.66,y,.87),graphite,'05_Binding',radius=.035)

prism('Binding_gallery_anchor',[(3.8,-.9),(4.65,-.9),(4.85,.75),(4.55,1.0),(3.8,.8)],.05,.79,stone,'01_Terrain',radius=.08)

# Consent's sliding leaves sit ahead of the fixed reveals on a continuous captive guide.
box('Consent_upper_captive_guide',(.32,3.2,.16),(-3.70,1.28,3.92),graphite,'02_Consent',radius=.03)
rod('Consent_linear_register',(-3.59,-.22,3.92),(-3.59,2.78,3.92),.036,nickel,'02_Consent')

# Consent: two mortised leaves close a real gap. A hinged deck is stowed vertically.
for y in (.52,2.04):
    box('Consent_threshold_jamb_'+str(y),(.36,.26,2.45),(-3.97,y,2.82),enamel,'02_Consent',radius=.045)
    box('Consent_stone_reveal_'+str(y),(.28,.38,2.65),(-4.22,y,2.82),stone,'02_Consent',radius=.05)
GATES=[]
for side in (-1,1):
    p=empty('Consent_Leaf_'+str(side),(-3.65,1.28,1.9),'02_Consent');GATES.append((p,side))
    y=side*.34
    prism('Consent_interlocking_leaf_'+str(side),[(-.06,y-.36),(.16,y-.36),(.21,y+.32),(-.06,y+.36)],0,2.0,enamel,'02_Consent',p,.045)
    box('Consent_brushed_edge_'+str(side),(.035,.04,1.8),(.225,side*.035,1),nickel,'02_Consent',p,.009)
    box('Consent_guide_carriage_'+str(side),(.32,.21,.15),(-.02,side*.34,2.02),nickel,'02_Consent',p,.022)
    box('Consent_leaf_heel_'+str(side),(.29,.62,.12),(.04,y,.06),graphite,'02_Consent',p,.02)
PINS=[]
for z in (2.40,3.30):
    p=empty('Consent_Pin_'+str(z),(-3.56,1.28,z),'02_Consent');PINS.append(p)
    rod('Locked_pin_'+str(z),(0,-.27,0),(0,.27,0),.055,copper,'02_Consent',p)
    for y in (-.30,.30):
        rod('Pin_bushing_'+str(z)+str(y),(-3.56,1.28+y-.05,z),(-3.56,1.28+y+.05,z),.09,graphite,'02_Consent')
BRIDGE=empty('Consent_Bridge',(-3.74,1.28,1.79),'02_Consent')
prism('Stowed_supported_bridge',[(0,-.59),(1.51,-.59),(1.51,.59),(0,.59)],-.07,.055,enamel,'02_Consent',BRIDGE,.026)
for y in (-.5,.5):box('Bridge_edge_stiffener_'+str(y),(1.48,.055,.10),(.755,y,-.07),nickel,'02_Consent',BRIDGE,.01)
rod('Bridge_fixed_hinge',(-3.74,.60,1.79),(-3.74,1.96,1.79),.08,graphite,'02_Consent')
BRIDGE.rotation_euler.y=math.radians(88)

# Lower inbound run: one supported, open-ended swept channel, no loop.
return_pts=[cubic((5.7,2.2,.98),(6.25,-.55,.94),(4.0,-2.10,.84),(2.1,-1.30,.83),i/48) for i in range(49)]
ribbon('Return_mineral_spandrel',return_pts,.78,.22,stone,'06_Lower_return')
ribbon('Return_recessed_evergreen_bed',[(x,y,z+.14) for x,y,z in return_pts],.57,.055,enamel,'06_Lower_return')
for side in (-1,1):
    edge=[]
    for i,p in enumerate(return_pts):
        t=Vector(return_pts[min(i+1,48)])-Vector(return_pts[max(i-1,0)]);n=Vector((-t.y,t.x,0)).normalized()
        edge.append(tuple(Vector(p)+n*side*.31+Vector((0,0,.20))))
    curve('Return_edge_registration_'+str(side),edge[::4],.028,nickel,'06_Lower_return')
for i in (0,16,32):
    x,y,z=return_pts[i]
    prism('Return_grounded_pier_'+str(i),[(x-.21,y-.28),(x+.21,y-.28),(x+.16,y+.28),(x-.16,y+.28)],.05,z-.12,stone,'06_Lower_return',radius=.055)
REPLY=empty('Inbound_Reply',return_pts[0],'06_Lower_return')
prism('Reply_sage_body',[(-.24,-.16),(.19,-.16),(.28,0),(.19,.16),(-.24,.16)],.20,.30,sage,'06_Lower_return',REPLY,.028)
box('Reply_copper_return_mark',(.13,.02,.013),(.02,0,.31),copper,'06_Lower_return',REPLY,.004)

# Clear, supported registration bed at the point where the reply enters Context.
box('Inbound_terminal_receiver',(.66,.58,.13),(2.07,-1.29,.92),graphite,'06_Lower_return',radius=.04)

# Precision joints have a limited repeat count and sit on visible attachment planes.
for x,y,z in [(-.28,-.43,1.01),(.32,-.43,1.01),(-.28,.17,1.01),(.32,.17,1.01),(3.3,.45,.62),(3.6,.45,.62),(3.3,1.62,.62),(3.6,1.62,.62)]:
    rod('Recessed_socket', (x,y,z-.018),(x,y,z+.012),.032,graphite,'07_Joints',vertices=6)

sc.world=bpy.data.worlds.new('Architectural studio');sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.23,.28,.29,1)
sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.35
for name,pos,power,size,color in [('Large_key',(-5,-6,10),1900,7,(1,.90,.75)),('Cool_fill',(5,-1,7),1000,5,(.76,.87,1)),('Vault_rim',(1,6,9),2200,5,(1,.91,.78))]:
    d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=color
    o=bpy.data.objects.new(name,d);collection('90_Studio').objects.link(o);o.location=pos;o.rotation_euler=(Vector((0,0,2))-o.location).to_track_quat('-Z','Y').to_euler()
floor=box('Studio_floor',(200,200,.1),(0,0,-.09),mat('Studio_background',(.24,.28,.26),.8),'90_Studio',radius=.01)
camdata=bpy.data.cameras.new('Overview_camera');cam=bpy.data.objects.new('Overview_camera',camdata);collection('90_Studio').objects.link(cam)
cam.location=(11,-17,11);target=Vector((.1,0,2.15));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();camdata.lens=49
sc.camera=cam
sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.use_denoising=True
sc.render.resolution_x=1440;sc.render.resolution_y=1080;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'

if args.stage == 'form':
    clay=mat('Neutral_form_review',(.46,.49,.47),.65)
    for o in ROOT.children_recursive:
        if o.type in {'MESH','CURVE'} and o!=floor:
            o.data.materials.clear();o.data.materials.append(clay)
else:
    exec(compile((SOURCE/'finish.py').read_text(),str(SOURCE/'finish.py'),'exec'))

sc.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/('concordance-'+args.stage+'.blend')))
sc.render.filepath=str(OUT/('stage-'+args.stage+'-overview.png'))
bpy.ops.render.render(write_still=True)
cam.location=(-12,-14,10);cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
sc.render.filepath=str(OUT/('stage-'+args.stage+'-opposite.png'))
bpy.ops.render.render(write_still=True)
print('CONCORDANCE_AUTHOR_DONE',args.stage)
