"""Canonical Blender authoring recipe for the M0 Recovery Atelier.
Run with Blender 4.5 LTS: blender -b --python author.py -- [studies|build]
Editable .blend is saved before publishing optimized runtime assets.
"""
import bpy, math, json, sys, os
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path(__file__).resolve().parent
OUT = ROOT / 'public' / 'recovery-v3'
WORK = Path(os.environ.get('ZE_M0_WORK', str(SOURCE / 'lookdev')))
OUT.mkdir(parents=True, exist_ok=True)
WORK.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
bpy.context.preferences.filepaths.save_version=0
for block in list(bpy.data.materials): bpy.data.materials.remove(block)

def rgb(h):
    vals = [int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v < .04045 else ((v+.055)/1.055)**2.4 for v in vals)

def material(name, color, rough=.45, metal=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*rgb(color),1)
    p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if name.startswith('Evergreen'):
        p.inputs['Coat Weight'].default_value=0
    m.diffuse_color=(*rgb(color),1)
    return m

M={
 'stone':material('Warm calcite | honed architecture','d9d0ba',.83),
 'ivory':material('Limestone record | fine edge','ede4d0',.72),
 'green':material('Evergreen mineral | structural folds','183f34',.74,.02),
 'dark':material('Graphite | recessed joints','26312e',.72,.18),
 'metal':material('Patinated alloy | quiet registration','64766b',.67,.34),
 'copper':material('Burnished copper | earned continuity','a65f3b',.46,.65),
 'smoke':material('Opaque mineral | context/history','365a49',.76),
 'floor':material('Studio ground','c1c7bc',.8),
}

def group(name, pos=(0,0,0), parent=None):
    o=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(o)
    o.location=pos; o.parent=parent; return o

def finish(o,name,mat,parent=None,bevel=.035):
    o.name=name; o.data.materials.append(M[mat]); o.parent=parent
    if bevel:
        mod=o.modifiers.new('Dressed arris','BEVEL');mod.width=bevel*.7;mod.segments=3
        mod=o.modifiers.new('Area weighted normals','WEIGHTED_NORMAL');mod.keep_sharp=True;mod.weight=40
    return o

def box(name,pos,size,mat,parent=None,bevel=.035,rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    o=bpy.context.object;o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    finish(o,name,mat,parent,bevel)
    if rot: o.rotation_euler=rot
    return o

def cylinder(name,pos,r,depth,mat,parent=None,axis='Z',vertices=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=depth,location=pos)
    o=bpy.context.object
    if axis=='X':o.rotation_euler[1]=math.pi/2
    if axis=='Y':o.rotation_euler[0]=math.pi/2
    finish(o,name,mat,parent,.012)
    for p in o.data.polygons:p.use_smooth=abs(p.normal.z)<.5
    return o

def poly(name,points,z,thick,mat,parent=None,bevel=.035):
    n=len(points);v=[(x,y,z) for x,y in points]+[(x,y,z+thick) for x,y in points]
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],faces);mesh.update()
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
    return finish(o,name,mat,parent,bevel)

def blade(name,points,x,thick,mat,parent=None):
    o=poly(name,points,0,thick,mat,parent,.025)
    # XY profile becomes YZ, with thickness along X.
    for v in o.data.vertices:v.co=Vector((x+v.co.z,v.co.x,v.co.y))
    return o

def bar(name,a,b,r,mat,parent=None):
    a,b=Vector(a),Vector(b);o=cylinder(name,(a+b)/2,r,(b-a).length,mat,parent)
    o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o

def rail(name,a,b,width=.11,height=.1,mat='metal',parent=None):
    a,b=Vector(a),Vector(b);mid=(a+b)/2
    o=box(name,mid,(width,(b-a).length,height),mat,parent,.012)
    o.rotation_euler=(b-a).to_track_quat('Y','Z').to_euler();return o

def bolts(name,positions,parent=None,axis='Z'):
    for i,p in enumerate(positions):
        cylinder(name+f'_Seat_{i}',p,.076,.028,'dark',parent,axis)
        cylinder(name+f'_Pin_{i}',Vector(p)+Vector((0,0,.025)),.039,.033,'metal',parent,axis,6)

def screw(name,a,b,r,parent):
    a,b=Vector(a),Vector(b);axis=(b-a).normalized()
    bar(name+'_Shaft',a,b,r*.7,'dark',parent)
    for i in range(18):
        o=cylinder(name+'_Thread',a+(b-a)*(i/17),r,.026,'metal',parent,vertices=16)
        o.rotation_euler=axis.to_track_quat('Z','Y').to_euler()

def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()

def camera(name,pos,target,lens=47):
    bpy.ops.object.camera_add(location=pos);o=bpy.context.object;o.name=name;o.data.lens=lens;aim(o,target);return o

def studio():
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True
    s.world.color=(.32,.32,.32)
    s.view_settings.view_transform='AgX'
    for name,pos,energy,size,target in [('Key',(-5,-7,12),2400,7,(0,0,1)),('Edge',(6,5,9),2000,7,(0,0,1)),('Fill',(-8,4,6),800,6,(0,0,1))]:
        bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=energy;o.data.shape='DISK';o.data.size=size;aim(o,target)
    box('Studio floor',(0,0,-.25),(200,200,.2),'floor',bevel=0)

def render(path,cam,w=1440,h=900):
    s=bpy.context.scene;s.camera=cam;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100
    s.render.filepath=str(path);s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)

def studies():
    # Comparable silhouettes; each is a complete separate blockout, not a blended design.
    studio()
    for index,kind in enumerate(['A_terraced','B_elevated','C_vertical']):
        g=group('BLOCKOUT_'+kind)
        heights=[1,1.7,3.4,2.1,.65,.8] if index==0 else ([.7,2.8,3.7,3.1,.45,.6] if index==1 else [1.9,2.7,5.1,3.7,1.2,.8])
        for k,(x,y,sx,sy) in enumerate([(-4,2,3,2.8),(-2,0,2.4,2),(0,1,1.2,2.1),(3.5,1.8,3,2),(0,-2,3,2.1),(-3.8,-3,2,2)]):
            box(kind+str(k),(x,y,heights[k]/2),(sx,sy,heights[k]),'green' if k in [2,4] else 'stone',g,.12)
            for j in range(4):box(kind+f'_{k}_rib{j}',(x-sx/2+.25+j*.35,y-.1,heights[k]+.16),(.12,sy*.6,.32),'dark',g,.025)
        c=camera('study',(-13,-17,12),(0,0,1.1),47)
        render(WORK/(kind+'.png'),c,900,650)
        for o in list(g.children):bpy.data.objects.remove(o,do_unlink=True)
        bpy.data.objects.remove(g,do_unlink=True);bpy.data.objects.remove(c,do_unlink=True)

def build():
    # A: terraced atelier. Structural cuts are directional, with no enclosing loop or perimeter track.
    root=group('ZE_ATELIER')
    groups={n:group('ZE_'+n,parent=root) for n in ['ARCHIVE','REVIEW','CONSENT','RELAY','RETURN','CONTEXT','DOCK']}
    A,R,C,F,T,L,D=[groups[n] for n in groups]
    # An asymmetric structural foundation with a deep open forecourt.
    poly('ZE_ARCHIVE_Terrace',[(-6.1,.2),(-5.5,3.8),(-2.35,3.8),(-1.8,2.8),(-2.3,.2)],.08,.58,'stone',A,.08)
    poly('ZE_REVIEW_Cantilever',[(-4.35,-.7),(-3.8,1.7),(-.85,1.65),(-.5,.35),(-1.1,-.7)],.56,.64,'green',R,.07)
    poly('ZE_CONSENT_Foundation',[(-1.25,-.6),(-1.25,2.8),(.85,2.8),(1.15,2.25),(1.15,-.3),(.65,-.65)],.12,.4,'stone',C,.06)
    poly('ZE_RELAY_Overhang',[(1.4,.4),(1.4,3.25),(5.5,3.25),(5.95,2.55),(5.45,.5)],1.58,.35,'stone',F,.065)
    for x in [1.7,4.9]:
        blade('ZE_RELAY_Buttress',[(-.05,.18),(.48,.18),(2.75,1.65),(2.75,1.8),(.4,.7)],x,.3,'green',F)
    poly('ZE_CONTEXT_Plinth',[(-1.9,-3.55),(1.7,-3.55),(2.3,-2.75),(1.75,-.7),(-1.5,-.7),(-2.1,-1.45)],.1,.32,'stone',L,.07)
    poly('ZE_DOCK_Foundation',[(-5.5,-4.1),(-2.65,-4.1),(-2.15,-3.4),(-2.5,-1.85),(-5.7,-1.85)],.12,.38,'green',D,.07)
    # Grounded mounting shoes give every separated casting a visible load path.
    for prefix,points,top,g in [
        ('ARCHIVE',[(-5.45,.65),(-5.2,3.3),(-2.65,2.9)],.1,A),
        ('CONSENT',[(-.85,-.15),(-.8,2.4),(.65,1.7)],.14,C),
        ('CONTEXT',[(-1.45,-2.95),(1.2,-2.95),(.6,-1.05)],.12,L),
        ('DOCK',[(-5.05,-3.65),(-2.9,-3.5),(-4.4,-2.25)],.14,D),
        ('RELAY',[(1.85,.23),(5.05,.23)],.23,F),
    ]:
        for x,y in points:
            box('ZE_'+prefix+'_MountingShoe',(x,y,(top-.08)/2),(.65,.7,top+.08),'dark',g,.025)
    for x in [-3.85,-1.45]:
        blade('ZE_REVIEW_UnderCasting',[(-.24,-.08),(.57,-.08),(1.12,.59),(-.44,.59)],x,.28,'green',R)
    # Archive: staggered, individually extractable cartridges in sculpted comb racks.
    # Continuous stepped castings carry each shelf into the foundation.
    for x in [-5.68,-2.92]:
        blade('ZE_ARCHIVE_SteppedCasting',[(.55,.64),(3.03,.64),(3.03,1.63),(2.22,1.63),(2.22,1.21),(1.36,1.21),(1.36,.79),(.55,.79)],x,.16,'green',A)
    for row in range(3):
        y=.95+row*.85;z=.78+row*.42
        poly('ZE_ARCHIVE_Shelf'+str(row),[(-5.75,y-.32),(-2.8,y-.32),(-2.65,y+.35),(-5.75,y+.35)],z,.16,'green',A)
        for x in [-5.65,-2.85]:box('ZE_ARCHIVE_ShelfCheek',(x,y,z+.38),(.12,.72,.64),'stone',A)
        for col in range(6):
            x=-5.3+col*.42
            selected=row==0 and col==4
            p=group('ZE_ARCHIVE_ESTIMATE' if selected else f'ZE_ARCHIVE_Record_{row}_{col}',(x,y-.18 if selected else y,z+.43),A)
            box('RecordShell',(0,0,0),(.29,.52,.58),'ivory' if selected else ('stone' if row!=1 else 'smoke'),p,.035)
            box('RecordRecess',(0,-.271,0),(.19,.024,.39),'dark',p,.012)
            box('RecordIndex',(0,-.289,.1),(.12,.018,.035),'copper' if selected else 'metal',p,.004)
            if selected:
                box('SelectedCopperEdge',(0,-.27,.289),(.27,.09,.03),'copper',p,.006)
            box('RecordFoot',(0,0,-.3),(.35,.57,.045),'metal',p,.01)
        for j in range(8):box('ZE_ARCHIVE_IndexComb',(-5.55+j*.38,y+.32,z+.04),(.04,.16,.21),'metal',A,.008)
        box('ZE_ARCHIVE_RackBack',(-4.22,y+.39,z+.2),(3.04,.11,.48),'green',A)
        rail('ZE_ARCHIVE_IndexSeam',(-5.5,y+.48,z+.14),(-2.85,y+.48,z+.14),.027,.03,'dark',A)
    # A joined stone landing carries the selected record toward the reading terrace.
    poly('ZE_ARCHIVE_ReadingLanding',[(-3.9,.28),(-3.2,.28),(-2.85,.86),(-3.72,.86)],1.14,.14,'stone',A)
    # Review works: an open reading terrace and a single sheltered inspection recess.
    poly('ZE_REVIEW_ReadingFloor',[(-3.95,-.3),(-1.08,-.3),(-.92,.5),(-1.45,1.02),(-3.95,1.02)],1.23,.12,'stone',R,.025)
    poly('ZE_REVIEW_JudgmentRecess',[(-3.13,-.14),(-2.12,-.14),(-2.12,.77),(-3.13,.77)],1.352,.018,'dark',R,.008)
    carriage=group('ZE_REVIEW_SELECTED',(-2.67,.3,1.4),R)
    box('ReadingFolio',(0,0,0),(.56,.69,.055),'ivory',carriage,.012)
    box('ReadingSpine',(-.266,0,.03),(.018,.65,.018),'copper',carriage,.003)
    blade('ZE_REVIEW_ShelteredFold',[(.88,1.2),(1.3,1.2),(1.3,2.58),(.95,2.58),(-.42,2.19),(-.42,2.04),(.88,2.38)],-3.58,.38,'stone',R)
    blade('ZE_REVIEW_RecessLiner',[(.9,1.3),(1.04,1.3),(1.04,2.37),(-.34,2.02),(-.34,1.96),(.9,2.26)],-3.61,.09,'green',R)
    poly('ZE_REVIEW_ReadingLedge',[(-2.1,.96),(-1.05,.96),(-.93,.75),(-1.08,-.26),(-1.43,-.26),(-1.55,.55),(-2.1,.55)],1.29,.23,'stone',R)
    for i in range(4):
        box('ZE_REVIEW_RecessJoint',(-3.605,1.075,1.45+i*.22),(.06,.014,.025),'dark',R,.003)
    for x in [-2.1,-1.72,-1.34]:
        box('ZE_REVIEW_LedgeDatum',(x,.95,1.537),(.023,.3,.016),'dark',R,.003)
    # A visibly capped exclusion receiver, not a route that silently rejoins.
    exclusion=group('ZE_REVIEW_EXCLUSION',(-3.5,-.83,1.16),R)
    box('BlindRecessFloor',(0,-.3,0),(.9,.87,.16),'stone',exclusion,.025)
    box('UnbrokenTerminalWall',(0,-.68,.29),(1.05,.23,.72),'green',exclusion,.025)
    box('ExclusionEndSeam',(0,-.555,.34),(.58,.015,.035),'dark',exclusion,.002)
    box('ExcludedRecord',(0,-.25,.11),(.48,.43,.055),'smoke',exclusion,.012)
    # A separate side alcove holds uncertainty for a human, with no forward exit.
    hold=group('ZE_REVIEW_HUMAN_HOLD',(-1.6,-1.16,.98),R)
    poly('HoldingAlcove',[(-.66,-.54),(.55,-.54),(.67,.2),(.4,.54),(-.66,.54)],0,.21,'stone',hold,.025)
    poly('HoldingSideWall',[(.36,-.54),(.55,-.54),(.67,.2),(.4,.54),(.2,.54),(.47,.12)],.2,.53,'green',hold,.018)
    box('HeldRecord',(-.1,-.04,.256),(.55,.48,.07),'ivory',hold,.012)
    box('HoldMargin',(-.365,-.04,.297),(.022,.46,.01),'dark',hold,.002)
    poly('ZE_REVIEW_HoldLanding',[(-2.52,-.27),(-2.18,-.27),(-1.5,-.97),(-1.88,-1.12)],1.13,.12,'stone',R)
    # Consent: paired interlocking blades, independent retractable pins and bridge pivot.
    # Asymmetric rebated stone wings enclose a sealed, interlocking permission threshold.
    for y,height in [(-.18,4.15),(1.94,4.7)]:
        blade('ZE_CONSENT_CastWing',[(y-.28,.5),(y+.27,.5),(y+.27,height-.5),(y+.06,height),(y-.28,height-.28)],-.25,.5,'stone',C)
        box('ZE_CONSENT_InternalSpine',(.05,y,2.36),(.54,.14,3.2),'green',C)
        blade('ZE_CONSENT_ReturnRib',[(y-.2,.62),(y+.15,.62),(y+.15,height-.6),(y-.03,height-.38),(y-.2,height-.52)],.37,.16,'green',C)
        for z in [1.15,2.04,3.35]:
            box('ZE_CONSENT_StoneJoint',(-.267,y,z),(.014,.46,.023),'dark',C,.003)
    blade('ZE_CONSENT_FoldedLintel',[(-.47,3.64),(2.19,4.15),(2.19,4.48),(1.86,4.48),(-.47,3.86)],-.19,.61,'green',C)
    blade('ZE_CONSENT_LintelSoffit',[(-.25,3.59),(1.86,3.99),(1.86,4.07),(-.25,3.67)],-.12,.36,'stone',C)
    # Fine rebates and blind pin sockets replace exposed gearing and cooling fins.
    for y in [-.18,1.94]:
        box('ZE_CONSENT_ServiceRecess',(-.283,y,3.52),(.04,.27,.73),'dark',C,.028)
        box('ZE_CONSENT_RecessInlay',(-.309,y,3.52),(.02,.065,.59),'stone',C,.008)
        for z in [1.51,3.09]:
            cylinder('ZE_CONSENT_BlindPin',(-.286,y,z),.043,.024,'metal',C,'X',16)
    blade('ZE_CONSENT_RearAbutment',[(.15,.52),(1.62,.52),(1.62,1.56),(.15,1.56)],.31,.24,'green',C)
    for side in [-1,1]:
        leaf=group('ZE_CONSENT_LEAF_'+('A' if side<0 else 'B'),(0,.85,1.57),C)
        pts=[(-.88,0),(-.08,0),(.08,.36),(-.08,.77),(.08,1.13),(-.08,1.48),(-.08,1.78),(-.88,1.78)] if side<0 else [(.9,0),(-.05,0),(.11,.36),(-.05,.77),(.11,1.13),(-.05,1.48),(-.05,1.78),(.9,1.78)]
        blade('InterlockingBlade',pts,-.37,.29,'green',leaf)
        for y in ([-.7,-.47] if side<0 else [.42,.67]):box('BladeRebate',(-.389,y,.89),(.03,.045,1.37),'dark',leaf,.007)
        box('BladeStoneInlay',(-.394,-.68 if side<0 else .68,.92),(.026,.11,1.15),'stone',leaf,.009)
    for y in [.06,1.66]:
        pin=group('ZE_CONSENT_PIN_'+str(y),(-.48,y,2.54),C)
        cylinder('LockCollar',(.04,0,0),.115,.11,'dark',pin,'X')
        cylinder('LockPin',(-.015,0,0),.068,.2,'metal',pin,'X')
        cylinder('WitnessRing',(-.12,0,0),.075,.018,'copper',pin,'X')
    box('ZE_CONSENT_Registration',(-.82,.85,1.77),(.62,1.12,.16),'stone',C)
    poly('ZE_CONSENT_StopLanding',[(-1.59,.25),(-.49,.25),(-.49,1.44),(-1.59,1.44)],1.48,.12,'stone',C)
    box('ZE_CONSENT_ClosedSill',(-.39,.85,1.57),(.14,1.8,.18),'dark',C,.012)
    bridge=group('ZE_CONSENT_BRIDGE',(1.37,.86,1.92),C)
    bridge.rotation_euler[1]=math.radians(-88)
    box('BridgeTongue',(-.49,0,0),(.98,1.0,.16),'green',bridge)
    box('StowedBridgeFace',(-.49,0,.085),(.86,.84,.025),'stone',bridge,.008)
    cylinder('ZE_CONSENT_BridgeTrunnion',(1.36,.85,1.91),.09,1.12,'dark',C,'Y')
    # The bridge is upright inside the far abutment; the open air gap is deliberate.
    for y in [.15,1.57]:
        box('ZE_CONSENT_BridgePocket',(1.43,y,1.47),(.22,.18,1.03),'green',C,.02)
    # Follow-up is one inhabited terrace, not three freestanding fixtures.
    # Full-depth piers and a shared folded roof enclose three recessed bays.
    poly('ZE_RELAY_GalleryPodium',[(1.61,.64),(5.48,.64),(5.65,2.7),(5.32,3.05),(1.61,3.05)],1.91,.18,'green',F,.025)
    poly('ZE_RELAY_RearWall',[(1.61,2.72),(5.61,2.72),(5.32,3.05),(1.61,3.05)],2.08,1.35,'stone',F,.025)
    for i,(x,w,z) in enumerate([(1.83,1.0,2.1),(3.06,1.0,2.22),(4.29,.99,2.34)]):
        g=group(f'ZE_RELAY_BAY_{i}',parent=F)
        poly('RecessedCorrespondenceFloor',[(x,.8),(x+w,.8),(x+w,2.74),(x,2.74)],2.08,z-2.08+.12,'stone',g,.018)
        box('BayShadowRebate',(x+w/2,2.704,z+.64),(w-.12,.026,.79),'dark',g,.008)
        box('MineralRecessFace',(x+w/2,2.678,z+.64),(w-.24,.022,.64),'green',g,.008)
        # A single quiet sheet is recessed into the working surface, with no legs or back.
        poly('CorrespondenceLeaf',[(x+.21,1.25),(x+w-.15,1.25),(x+w-.15,1.88),(x+.21,1.88)],z+.125,.032,'ivory',g,.008)
        box('LeafMargin',(x+.24,1.56,z+.16),(.016,.55,.008),'dark',g,.002)
        box('BayThreshold',(x+w/2,.83,z+.062),(w,.14,.045),'smoke',g,.012)
    for i,x in enumerate([1.61,2.83,4.06,5.28]):
        blade('ZE_RELAY_GalleryPier',[(.67,2.08),(2.88,2.08),(2.88,3.47),(.99,3.14),(.67,3.14)],x,.22,'green',F)
        box('ZE_RELAY_PierStoneEdge',(x+.112,.662,2.61),(.18,.055,.87),'stone',F,.008)
    # One long asymmetric canopy establishes the gallery silhouette; joints stay recessed.
    blade('ZE_RELAY_ContinuousFold',[(.61,3.13),(2.9,3.49),(3.07,3.42),(3.07,3.62),(.61,3.32)],1.57,3.99,'stone',F)
    blade('ZE_RELAY_DarkSoffit',[(.67,3.1),(2.75,3.43),(2.75,3.46),(.67,3.15)],1.7,3.71,'green',F)
    for x in [2.94,4.17]:
        blade('ZE_RELAY_RoofJoint',[(.63,3.323),(2.92,3.614),(2.92,3.622),(.63,3.331)],x,.017,'dark',F)
    # A side aperture leads down, rather than around a perimeter circuit.
    poly('ZE_RELAY_ReplyLanding',[(5.23,.6),(5.69,.6),(5.83,1.35),(5.52,1.58),(5.23,1.58)],1.93,.12,'stone',F,.02)
    blade('ZE_RETURN_Descent',[(.64,.73),(.98,.73),(1.57,1.94),(1.33,2.04)],5.16,.58,'stone',T)
    blade('ZE_RETURN_DescentEdge',[(.66,.73),(.8,.73),(1.42,2.05),(1.34,2.12)],5.7,.09,'green',T)
    # An open lower passage has an explicit origin and terminates at the context landing.
    poly('ZE_RETURN_LowerChannel',[(4.85,.75),(5.73,.65),(5.07,-1.44),(1.35,-1.97),(.94,-1.35),(4.49,-.81)],.57,.18,'stone',T,.025)
    poly('ZE_RETURN_OuterFold',[(5.58,.64),(5.73,.65),(5.07,-1.44),(1.35,-1.97),(1.3,-1.8),(4.91,-1.29)],.75,.18,'green',T,.018)
    for x in [2.55,4.08]:
        blade('ZE_RETURN_LoadWall',[(-1.58,.08),(-.93,.08),(-.79,.59),(-1.45,.59)],x,.21,'green',T)
    poly('ZE_RETURN_ContextLanding',[(.75,-1.88),(1.5,-1.88),(1.61,-1.33),(.75,-1.33)],.42,.16,'stone',T,.02)
    # Context Loom: nested four-axis registration, bound folio as separate modeled leaves.
    box('ZE_CONTEXT_Well',(.1,-2.11,.5),(2.4,1.81,.17),'dark',L,.055)
    poly('ZE_CONTEXT_RecessSurround',[(-1.17,-2.98),(1.37,-2.98),(1.37,-1.17),(1.14,-1.17),(1.14,-2.73),(-1.17,-2.73)],.54,.25,'stone',L,.018)
    box('ZE_CONTEXT_RearRebate',(.1,-1.22,.72),(2.54,.16,.18),'green',L,.02)
    layerMats=['ivory','smoke','green','stone']
    layerLabels=['OriginalInquiry','RelevantReplyHistory','RelevantResponseContext','AgreedNextStep']
    # Exploded assembly in the inspection pose. These belong to one shared packet root.
    packet=group('ZE_CONTEXT_PACKET',(.1,-2.09,1.04),L)
    for i,(mat,label) in enumerate(zip(layerMats,layerLabels)):
        g=group('ZE_CONTEXT_LAYER_'+label,(i*.055,0,i*.265),packet)
        poly(label,[(-.74,-.47),(.65,-.47),(.79,-.28),(.79,.43),(-.61,.43),(-.74,.3)],0,.09,mat,g,.024)
        box('LayerIndex',(-.48,-.48,.046),(.23,.025,.033),'metal',g,.004)
        for x in [-.54,.59]:cylinder('LayerAlignment',(x,.22,.069),.045,.09,'metal',g,vertices=16)
    spine=group('ZE_CONTEXT_COPPER_SPINE',(-.91,-2.08,1.45),L)
    box('BindingWeb',(0,0,0),(.075,.38,1.05),'copper',spine,.018)
    for z in [-.5,.5]:box('BindingFold',(.13,0,z),(.34,.38,.045),'copper',spine,.012)
    blade('ZE_CONTEXT_BindingRebate',[(-2.38,.57),(-1.82,.57),(-1.82,1.91),(-2.02,2.0),(-2.38,1.85)],-1.29,.15,'stone',L)
    box('ZE_CONTEXT_BindingSeam',(-1.305,-2.08,1.29),(.017,.031,.96),'dark',L,.004)
    # The folio is supported by a single recessed wall, not registration jaws.
    box('ZE_CONTEXT_FolioSupport',(-.96,-2.11,.95),(.2,1.02,.61),'green',L,.018)
    for i in range(5):box('ZE_CONTEXT_UnderRib',(-.72+i*.4,-2.05,.36),(.065,1.37,.2),'green',L,.01)
    # A broad arrival span ends inside a quiet court. There is no onward route.
    poly('ZE_DOCK_ArrivalSpan',[(-2.76,-3.14),(-1.73,-2.96),(-1.73,-2.47),(-2.64,-2.57)],.52,.17,'stone',D,.025)
    poly('ZE_DOCK_CourtFloor',[(-5.44,-3.87),(-2.84,-3.87),(-2.44,-3.15),(-2.69,-2.07),(-5.44,-2.07)],.5,.18,'stone',D,.035)
    poly('ZE_DOCK_ReceivingInset',[(-4.84,-3.44),(-3.32,-3.44),(-3.15,-3.12),(-3.32,-2.52),(-4.84,-2.52)],.682,.022,'ivory',D,.01)
    # One continuous terminal wall shelters the west and rear edges, leaving the arrival open.
    poly('ZE_DOCK_TerminalWall',[(-5.47,-3.85),(-5.23,-3.85),(-5.23,-2.3),(-3.02,-2.3),(-2.75,-2.08),(-5.47,-2.08)],.67,.59,'green',D,.022)
    poly('ZE_DOCK_StoneCoping',[(-5.5,-3.85),(-5.2,-3.85),(-5.2,-2.33),(-3.05,-2.33),(-2.74,-2.05),(-5.5,-2.05)],1.26,.09,'stone',D,.018)
    poly('ZE_DOCK_FrontStep',[(-5.23,-4.08),(-2.94,-4.08),(-2.84,-3.87),(-5.23,-3.87)],.5,.085,'stone',D,.016)
    box('ZE_DOCK_TerminalSeam',(-5.214,-2.97,.98),(.013,.88,.018),'dark',D,.003)
    box('ZE_DOCK_ContextLandingMark',(-4.81,-2.98,.711),(.025,.57,.012),'copper',D,.003)
    # Quiet dressed-stone joints carry the same architectural scale across the world.
    for x,y,z,w,g in [(-5.72,2.0,.671,.42,A),(-.78,-.3,.526,.46,C),(.92,-3.52,.423,.48,L),(-4.72,-3.85,.691,.32,D)]:
        box('ZE_StoneExpansionJoint',(x,y,z),(w,.014,.009),'dark',g,.002)
    # Semantic anchors, authored in the same coordinate space as the canonical scene.
    anchors={'ARCHIVE_EXTRACT':(-3.62,.77,1.3),'REVIEW_REGISTER':(-2.65,.35,1.76),'REVIEW_EXCLUDED':(-3.5,-1.1,1.42),'REVIEW_HUMAN':(-1.6,-1.16,1.2),'CONSENT_STOP':(-.84,.85,2.11),'CONSENT_TRIGGER':(0,.85,2.65),'RELAY_APPROVED':(2,1.2,2.34),'RETURN_REPLY':(4.8,-.1,.9),'CONTEXT_ASSEMBLY':(.1,-2.09,1.4),'DOCK_HANDOFF':(-4.06,-2.96,1.01)}
    for name,pos in anchors.items():group('ZE_ANCHOR_'+name,pos,root)
    views=[
      ('hero',(-10,-19,10),(-.1,0,1.2),57),
      ('archive',(-9,-5.0,6.5),(-4.1,1.7,1.3),54),
      ('review',(-7,-6.7,4.9),(-2.3,.0,1.6),57),
      ('consent',(-7.9,-3.7,4.8),(.05,.88,2.45),53),
      ('relay',(9,-5.2,5.8),(3.45,1.6,2.5),52),
      ('return',(8,-8,4.3),(2.5,-.75,1.2),52),
      ('context',(4.4,-8.4,5.7),(.0,-2.1,1.25),58),
      ('dock',(-8.4,-8.6,4.7),(-3.6,-2.9,1.0),56),
    ]
    for name,pos,target,lens in views:
        camera('ZE_CAMERA_'+name,pos,target,lens)
        group('ZE_TARGET_'+name,target,root)
    # Save canonical object granularity before any mesh joining or lossy publishing.
    studio()
    bpy.context.scene.camera=bpy.data.objects['ZE_CAMERA_hero']
    bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE/'recovery-atelier-m0.blend'))
    # Publish groups by material and mechanism parent. Movable pivots stay separate.
    buckets={}
    for o in list(bpy.data.objects):
        if o.type!='MESH' or o.name=='Studio floor':continue
        key=(o.parent.name if o.parent else 'root',o.data.materials[0].name)
        buckets.setdefault(key,[]).append(o)
    for (parent,mat),objs in buckets.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:
            bpy.context.view_layer.objects.active=o;o.select_set(True)
            for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
            o.select_set(False)
        for o in objs:o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        bpy.ops.object.join();bpy.context.object.name=parent+'_'+mat.split(' |')[0].replace(' ','_')
    # Publish-only vertex AO captures local contact without a live full-screen AO pass.
    # Canonical editable source remains unjoined; the recipe reproduces the bake.
    meshes=[o for o in root.children_recursive if o.type=='MESH']
    verts=[];faces=[]
    for o in meshes:
        offset=len(verts);verts.extend([o.matrix_world@v.co for v in o.data.vertices])
        faces.extend([tuple(offset+i for i in p.vertices) for p in o.data.polygons])
    bvh=BVHTree.FromPolygons(verts,faces)
    for o in meshes:
        mesh=o.data;ao=mesh.color_attributes.new(name='ContactAO',type='FLOAT_COLOR',domain='POINT')
        normalMatrix=o.matrix_world.to_3x3().inverted().transposed()
        for v in mesh.vertices:
            n=(normalMatrix@v.normal).normalized();p=o.matrix_world@v.co+n*.018
            t=n.cross(Vector((0,0,1)) if abs(n.z)<.9 else Vector((0,1,0))).normalized();b=n.cross(t)
            blocked=0
            for i in range(12):
                z=.18+.8*(i+.5)/12;a=i*2.399963;rad=math.sqrt(1-z*z)
                d=t*(math.cos(a)*rad)+b*(math.sin(a)*rad)+n*z
                hit=bvh.ray_cast(p,d,.7)
                if hit[0] is not None:blocked+=1-hit[3]/.7
            value=max(.48,1-blocked/12*.76)
            # Low-amplitude mineral variation, baked into vertices without extra textures.
            if o.data.materials[0] in [M['stone'],M['ivory']]:
                value*=.985+.015*math.sin(p.x*9.1+p.y*7.3+p.z*6.7)
            ao.data[v.index].color=(value,value,value,1)
        mesh.color_attributes.active_color=ao
    # Secondary precision geometry loads after the core shell and mechanisms.
    core=[];details=[]
    for o in root.children_recursive:
        if o.type=='MESH':
            (details if o.data.materials[0] in [M['metal']] else core).append(o)
    def export(name,meshes):
        bpy.ops.object.select_all(action='DESELECT')
        for o in meshes:
            o.select_set(True);p=o.parent
            while p:p.select_set(True);p=p.parent
        for o in bpy.data.objects:
            if o.name.startswith(('ZE_ANCHOR_','ZE_TARGET_','ZE_CAMERA_')):o.select_set(True)
        bpy.ops.export_scene.gltf(filepath=str(OUT/name),export_format='GLB',use_selection=True,export_cameras=True,export_yup=True,export_extras=True,export_apply=True,export_vertex_color='ACTIVE',export_texcoords=False)
    export('atelier-core.raw.glb',core)
    export('atelier-detail.raw.glb',details)
    triangles=sum(len(o.data.loop_triangles) for o in core+details)
    for o in core+details:o.data.calc_loop_triangles()
    manifest={'milestone':'V3-M0.1','canonical':'assets/recovery-v3/recovery-atelier-m0.blend','recipe':'assets/recovery-v3/author.py','runtime':['atelier-core.glb','atelier-detail.glb'],'coreMeshes':len(core),'detailMeshes':len(details),'triangles':sum(len(o.data.loop_triangles) for o in core+details),'anchors':anchors,'views':[{'id':n,'position':list(p),'target':list(t),'lens':l} for n,p,t,l in views],'materials':{k:{'name':v.name,'roughness':v.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value} for k,v in M.items() if k!='floor'},'scope':'Still world and inspection only. Ambient, Boundaries and One Estimate await M0 approval.'}
    (SOURCE/'asset-manifest.json').write_text(json.dumps(manifest,indent=2))
    render(WORK/'hero-blender.png',bpy.data.objects['ZE_CAMERA_hero'])
    # Static M0 ground contact comes from the same authored area-light rig.
    # This avoids a live blur pass and keeps distant shadows soft without
    # variance-shadow contours on the mineral surfaces.
    scene=bpy.context.scene
    scene.render.film_transparent=True
    scene.cycles.samples=64
    scene.render.image_settings.color_mode='RGBA'
    floor=bpy.data.objects['Studio floor']
    floor.location.z=-.18
    floor.is_shadow_catcher=True
    for o in root.children_recursive:
        if o.type=='MESH':o.visible_camera=False
    shadowCamera=camera('M0 contact bake',(0,0,20),(0,0,0))
    shadowCamera.data.type='ORTHO';shadowCamera.data.ortho_scale=18
    render(WORK/'contact-shadow.png',shadowCamera,1024,1024)

if __name__=='__main__':
    if 'studies' in sys.argv:studies()
    elif 'mechanisms' in sys.argv:
        studio()
        for variant in range(3):
            g=group('CONSENT_STUDY_'+str(variant),(variant*4-4,1,0))
            box('Foot',(0,0,.25),(2.6,1.1,.5),'stone',g)
            if variant==0:
                for x in [-1.0,1.0]:
                    box('Spine',(x,0,1.8),(.22,.5,2.8),'stone',g)
                    cylinder('LockPin',(x,-.4,1.9),.11,.6,'metal',g,'Y')
                for x in [-.48,.48]:box('PairedLeaf',(x,.0,1.65),(.89,.27,1.5),'green',g)
                box('DeployableBridge',(0,-.68,.85),(1.5,.12,1.05),'green',g,rot=(.25,0,0))
            elif variant==1:
                for i in range(8):
                    a=i*math.tau/8
                    box('IrisLeaf',(math.cos(a)*.66,0,1.8+math.sin(a)*.66),(.34,.3,.86),'green',g,rot=(0,a,0))
                for x in [-1,1]:box('IrisMount',(x,0,1.6),(.3,.6,2.8),'stone',g)
            else:
                for i in range(4):box('NestedLeaf',(-.78+i*.51,.13*i,1.6),(.58,.16,2.0-.24*i),'green' if i%2 else 'stone',g)
            p=group('CONTEXT_STUDY_'+str(variant),(variant*4-4,-2,0))
            for i in range(4):box('ContextLayer',(0,0,.35+i*.22),(1.5,1,.1),(['ivory','smoke','green','stone'][i] if variant==0 else ('metal' if variant==1 else 'smoke')),p)
            if variant==0:box('FolioSpine',(-.83,0,.73),(.12,1.09,.91),'copper',p)
            else:
                for x in [-.85,.85]:box('Frame',(x,0,.71),(.18,1.16,1.2),'green',p)
        render(WORK/'mechanism-comparison.png',camera('mechanisms',(-10,-16,12),(0,0,1),50),1440,900)
    else:build()
