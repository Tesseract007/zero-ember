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
 'stone':material('Warm calcite | honed architecture','c9c2af',.9),
 'ivory':material('Limestone record | fine edge','e8e0cb',.82),
 'green':material('Evergreen mineral | structural folds','183b31',.86,0),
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

def incline(name,points,height,thick,mat,parent=None):
    """A dressed slab with a continuous inclined top, not a row of supports."""
    n=len(points)
    vertices=[(x,y,height(x,y)) for x,y in points]
    vertices += [(x,y,height(x,y)+thick) for x,y in points]
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vertices,[],faces);mesh.update()
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
    return finish(o,name,mat,parent,.02)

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

exec(compile((SOURCE / 'kinetic_world.py').read_text(encoding='utf-8-sig'), str(SOURCE / 'kinetic_world.py'), 'exec'))

def build():
    # A: terraced atelier. Structural cuts are directional, with no enclosing loop or perimeter track.
    root=group('ZE_ATELIER')
    groups={n:group('ZE_'+n,parent=root) for n in ['ARCHIVE','REVIEW','CONSENT','RELAY','RETURN','CONTEXT','DOCK']}
    A,R,C,F,T,L,D=[groups[n] for n in groups]
    # Shared terrain is carved into two elevations, with a real consent cleft.
    # No perimeter track, isolated feet or single enclosing monolith.
    poly('ZE_ARCHIVE_WestTerrain',[(-6.0,-1.7),(-6.0,2.95),(-5.45,3.9),(-2.3,3.9),(-1.7,2.9),(-.55,2.8),(-.55,.1),(-1.18,-.85),(-3.75,-.85),(-4.2,-1.7)],-.02,.55,'stone',A,.045)
    poly('ZE_REVIEW_SharedRetainingMass',[(-4.38,-.78),(-4.38,1.88),(-1.1,1.88),(-.56,1.4),(-.56,.1),(-1.12,-.78)],.53,.67,'stone',R,.025)
    poly('ZE_REVIEW_RecessedWatercourse',[(-4.4,-.8),(-1.12,-.8),(-.54,.1),(-.54,1.43),(-.64,1.43),(-.64,.16),(-1.18,-.69),(-4.4,-.69)],.88,.052,'dark',R,.007)
    poly('ZE_CONSENT_WestAbutment',[(-1.28,-.5),(-1.28,2.86),(.42,2.86),(.42,-.5)],.05,.47,'stone',C,.035)
    # The low southern terrace physically joins receiving court and context court.
    poly('ZE_CONTEXT_SharedLowerTerrain',[(-6.0,-3.12),(-5.43,-4.18),(-3.2,-4.18),(-2.36,-3.73),(1.64,-3.73),(2.24,-2.77),(1.55,-1.1),(-1.62,-1.02),(-2.26,-1.58),(-4.2,-1.58),(-4.2,-1.7),(-6.0,-1.7)],-.02,.45,'stone',L,.045)
    poly('ZE_DOCK_WestRetainingFold',[(-6.0,-3.12),(-5.43,-4.18),(-5.27,-4.18),(-5.8,-3.05),(-5.8,.08),(-6.0,.08)],.43,.47,'green',D,.02)
    # A massive back ridge grounds the upper correspondence terrace and its reverse facade.
    poly('ZE_RELAY_EastRidge',[(1.46,2.49),(5.61,2.49),(5.85,3.02),(5.22,3.75),(1.46,3.75)],.02,1.9,'stone',F,.025)
    poly('ZE_RELAY_WestLoadFold',[(1.46,.35),(2.12,.5),(2.4,2.68),(1.46,3.1)],.04,1.89,'green',F,.025)
    poly('ZE_RELAY_EastLoadFold',[(4.64,1.25),(5.55,1.3),(5.82,2.76),(4.64,2.76)],.04,1.89,'stone',F,.025)
    poly('ZE_RELAY_Terrace',[(1.46,.38),(3.03,.53),(3.47,.85),(5.4,.93),(5.85,2.74),(5.22,3.53),(1.46,3.53)],1.78,.28,'stone',F,.03)
    # Archive folios rest in three broad steps. No cartridge fronts or registration combs.
    for row in range(3):
        y=.75+row*.92;z=.73+row*.3
        poly('ZE_ARCHIVE_ReadingStep'+str(row),[(-5.77,y-.29),(-3.17,y-.29),(-2.96,y+.53),(-5.77,y+.53)],.53,z-.53,'stone',A,.025)
        box('ZE_ARCHIVE_StepReveal',(-4.45,y-.296,z-.075),(2.58,.012,.034),'dark',A,.003)
        for col in range(4):
            x=-5.35+col*.57;selected=row==0 and col==3
            p=group('ZE_ARCHIVE_ESTIMATE' if selected else f'ZE_ARCHIVE_Record_{row}_{col}',(x,y-.09 if selected else y+.07,z+.032),A)
            p.rotation_euler[2]=-.11 if selected else .03*(col%2)
            poly('QuietFolio',[(-.22,-.27),(.19,-.27),(.25,-.21),(.25,.29),(-.22,.29)],0,.055,'ivory' if selected else ('smoke' if row==1 else 'stone'),p,.008)
            box('FolioPageSeam',(0,-.274,.026),(.37,.009,.009),'dark',p,.002)
            box('FolioSpine',(-.203,.02,.06),(.017,.5,.009),'copper' if selected else 'green',p,.002)
    poly('ZE_ARCHIVE_BackCrest',[(-5.77,3.05),(-2.77,3.05),(-2.53,3.35),(-2.6,3.61),(-5.49,3.61),(-5.77,3.33)],.53,1.15,'green',A,.025)
    poly('ZE_ARCHIVE_CrestCoping',[(-5.8,3.03),(-2.77,3.03),(-2.5,3.35),(-2.58,3.64),(-5.49,3.64),(-5.8,3.33)],1.68,.095,'stone',A,.018)
    # A joined stone landing carries the selected record toward the reading terrace.
    poly('ZE_ARCHIVE_ReadingLanding',[(-3.9,.28),(-3.2,.28),(-2.85,.86),(-3.72,.86)],1.14,.14,'stone',A)
    # Review works: an open reading terrace and a single sheltered inspection recess.
    poly('ZE_REVIEW_ReadingFloor',[(-3.95,-.3),(-1.08,-.3),(-.92,.5),(-1.45,1.02),(-3.95,1.02)],1.23,.12,'stone',R,.025)
    poly('ZE_REVIEW_JudgmentRecess',[(-3.13,-.14),(-2.12,-.14),(-2.12,.77),(-3.13,.77)],1.352,.018,'dark',R,.008)
    carriage=group('ZE_REVIEW_SELECTED',(-2.67,.3,1.4),R)
    box('ReadingFolio',(0,0,0),(.56,.69,.055),'ivory',carriage,.012)
    box('ReadingSpine',(-.266,0,.03),(.018,.65,.018),'copper',carriage,.003)
    poly('ZE_REVIEW_ConsiderationWall',[(-4.08,.92),(-4.08,1.88),(-1.58,1.88),(-1.58,1.64),(-3.77,1.64),(-3.77,.92)],1.2,.43,'green',R,.02)
    poly('ZE_REVIEW_FoldedCoping',[(-4.12,.88),(-4.12,1.94),(-1.55,1.94),(-1.55,1.56),(-3.7,1.56),(-3.7,.88)],1.63,.10,'stone',R,.018)
    poly('ZE_REVIEW_ReadingLedge',[(-2.1,.96),(-1.05,.96),(-.93,.75),(-1.08,-.26),(-1.43,-.26),(-1.55,.55),(-2.1,.55)],1.29,.23,'stone',R)
    box('ZE_REVIEW_WallJoint',(-2.96,1.632,1.42),(.019,.018,.38),'dark',R,.003)
    # A visibly capped exclusion receiver, not a route that silently rejoins.
    exclusion=group('ZE_REVIEW_EXCLUSION',(-3.5,-.83,1.16),R)
    box('BlindRecessFloor',(0,-.3,0),(.9,.87,.16),'stone',exclusion,.025)
    box('UnbrokenTerminalWall',(0,-.68,.29),(1.05,.23,.72),'green',exclusion,.025)
    box('ExclusionEndSeam',(0,-.555,.34),(.58,.015,.035),'dark',exclusion,.002)
    box('ExcludedRecord',(0,-.25,.11),(.48,.43,.055),'smoke',exclusion,.012)
    box('ExclusionBlindSide',(-.43,-.32,.28),(.12,.6,.6),'stone',exclusion,.015)
    # A separate side alcove holds uncertainty for a human, with no forward exit.
    hold=group('ZE_REVIEW_HUMAN_HOLD',(-1.6,-1.16,.98),R)
    poly('HoldingAlcove',[(-.66,-.54),(.55,-.54),(.67,.2),(.4,.54),(-.66,.54)],0,.21,'stone',hold,.025)
    poly('HoldingSideWall',[(.36,-.54),(.55,-.54),(.67,.2),(.4,.54),(.2,.54),(.47,.12)],.2,.53,'green',hold,.018)
    box('HeldRecord',(-.1,-.04,.256),(.55,.48,.07),'ivory',hold,.012)
    box('HoldMargin',(-.365,-.04,.297),(.022,.46,.01),'dark',hold,.002)
    poly('ZE_REVIEW_HoldLanding',[(-2.52,-.27),(-2.18,-.27),(-1.5,-.97),(-1.88,-1.12)],1.13,.12,'stone',R)
    poly('ZE_REVIEW_HoldSupport',[(-2.26,-1.6),(-1.03,-1.6),(-.86,-.92),(-1.25,-.6),(-2.26,-.6)],.43,.55,'stone',R,.018)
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
    bridge.rotation_euler[1]=math.radians(88)
    box('BridgeTongue',(-.49,0,0),(.98,1.0,.16),'green',bridge)
    box('StowedBridgeFace',(-.49,0,.085),(.86,.84,.025),'stone',bridge,.008)
    cylinder('ZE_CONSENT_BridgeTrunnion',(1.36,.85,1.91),.09,1.12,'dark',C,'Y')
    # The bridge is upright inside the far abutment; the open air gap is deliberate.
    for y in [.15,1.57]:
        box('ZE_CONSENT_BridgePocket',(1.43,y,1.47),(.22,.18,1.03),'green',C,.02)
    # The correspondence spaces are carved into a single irregular terrace.
    # Setbacks and shielding differ; a shared spine supports the kinetic roof folds.
    poly('ZE_RELAY_RearEnclosure',[(1.46,2.94),(2.75,2.94),(2.75,3.24),(4.14,3.24),(4.14,2.83),(5.77,2.83),(5.22,3.75),(1.46,3.75)],1.91,1.72,'stone',F,.024)
    bays=[(1.75,1.04,.82,2.94,2.07),(3.05,1.12,1.48,3.24,2.2),(4.42,.99,1.12,2.83,2.11)]
    for i,(x,w,front,back,z) in enumerate(bays):
        g=group(f'ZE_RELAY_BAY_{i}',parent=F)
        poly('CorrespondenceRecess',[(x,front),(x+w,front),(x+w,back),(x,back)],2.05,z-2.05+.06,'green',g,.012)
        poly('RecessStoneFloor',[(x+.06,front+.1),(x+w-.06,front+.1),(x+w-.06,back-.08),(x+.06,back-.08)],z+.06,.06,'stone',g,.012)
        box('RecessShadowFace',(x+w/2,back-.012,2.88),(w,.018,1.02),'green',g,.006)
        # Low inset leaves sit within architectural rooms, never on furniture legs.
        poly('CorrespondenceLeaf',[(x+.24,front+.42),(x+w-.18,front+.42),(x+w-.18,front+1.0),(x+.24,front+1.0)],z+.125,.023,'ivory',g,.005)
        box('LeafMargin',(x+.26,front+.69,z+.15),(.012,.48,.006),'dark',g,.002)
    poly('ZE_RELAY_WestShelter',[(1.46,.4),(1.73,.53),(1.9,1.95),(1.73,3.08),(1.46,3.08)],2.05,1.42,'green',F,.023)
    poly('ZE_RELAY_FirstShield',[(2.8,1.18),(3.05,1.39),(3.05,3.28),(2.75,3.28)],2.05,1.47,'stone',F,.019)
    poly('ZE_RELAY_SecondShield',[(4.14,1.87),(4.4,1.65),(4.48,2.96),(4.14,3.35)],2.05,1.54,'green',F,.019)
    poly('ZE_RELAY_EastShelter',[(5.4,1.28),(5.64,1.44),(5.84,2.98),(5.43,3.2)],1.93,1.7,'stone',F,.023)
    roof=[(1.43,.38),(2.72,.52),(3.16,.92),(4.15,1.13),(4.44,.83),(5.57,.98),(5.94,3.02),(5.24,3.79),(1.43,3.79)]
    roofHeight=lambda x,y:3.25+.07*(x-1.43)+.07*(y-.38)
    # Dress each supporting wall to the same inclined soffit, avoiding roof penetrations.
    for wallName in ['WestShelter','FirstShield','SecondShield','EastShelter','RearEnclosure']:
        wall=bpy.data.objects['ZE_RELAY_'+wallName]
        for vertex in wall.data.vertices:
            vertex.co.z=min(vertex.co.z,roofHeight(vertex.co.x,vertex.co.y)-.045)
        wall.data.update()
    kinetic_world(A,R,F,bays)
    # M2: a real side passage connects the approved bridge to correspondence.
    # The outer shelter and roof retain their silhouette above this local opening.
    shelter=bpy.data.objects['ZE_RELAY_WestShelter']
    cutter=box('M2_PassageTool',(1.65,.88,2.47),(1.0,1.20,.90),'dark',F,0)
    bpy.context.view_layer.objects.active=shelter
    cut=shelter.modifiers.new('ApprovedCorrespondencePassage','BOOLEAN')
    cut.operation='DIFFERENCE';cut.solver='EXACT';cut.object=cutter
    bpy.ops.object.modifier_apply(modifier=cut.name)
    bpy.data.objects.remove(cutter,do_unlink=True)
    poly('ZE_M2_CorrespondenceLanding',[(1.30,.30),(2.78,.28),(3.50,.58),(5.30,.67),(5.73,.95),(5.70,1.17),(3.35,1.17),(2.50,.90),(1.30,1.20)],1.99,.095,'stone',F,.018)
    # Deep reverse-side rebates break the retaining mass without repetitive fixtures.
    for x,y,w in [(2.22,3.756,.73),(3.75,3.756,1.08)]:
        box('ZE_RELAY_BackRebate',(x,y,1.22),(w,.014,.56),'dark',F,.008)
        box('ZE_RELAY_BackReveal',(x,y+.008,1.22),(w-.085,.008,.46),'green',F,.008)
    # A distinct side descent begins at the final correspondence recess.
    poly('ZE_RELAY_ReplyLanding',[(5.12,.92),(5.73,.93),(5.82,1.52),(5.55,1.79),(5.12,1.79)],1.93,.13,'stone',F,.015)
    incline('ZE_RETURN_ReplyDescent',[(5.15,-.5),(5.78,-.5),(5.78,1.2),(5.15,1.2)],lambda x,y:.7+(y+.5)/1.7*1.26,.12,'stone',T)
    # The return is a grounded lower promenade, widening toward context rather than looping.
    poly('ZE_RETURN_LowerTerrain',[(1.0,-2.5),(4.86,-1.71),(5.83,-.53),(5.83,.23),(5.1,.23),(4.64,-.93),(1.23,-1.32)],.02,.56,'stone',T,.024)
    incline('ZE_RETURN_LowerPassage',[(.8,-2.35),(4.9,-1.55),(5.76,-.51),(5.15,-.3),(4.55,-.91),(1.12,-1.5)],lambda x,y:.65+.019*(x-1),.095,'stone',T)
    poly('ZE_RETURN_ShadowRebate',[(1.34,-2.45),(4.86,-1.73),(5.65,-.78),(5.62,-.65),(4.8,-1.64),(1.34,-2.37)],.39,.065,'dark',T,.005)
    # A reply leaf marks the origin of the lower path without a moving item or conveyor.
    reply=group('ZE_RETURN_REPLY',(5.47,-.38,.86),T)
    poly('ReplyLeaf',[(-.2,-.26),(.21,-.26),(.21,.22),(-.2,.22)],0,.035,'ivory',reply,.006)
    box('ReplyFold',(-.185,-.02,.04),(.017,.44,.009),'green',reply,.002)
    # Context and Sales are two rooms of the same lower architectural court.
    poly('ZE_CONTEXT_ReceivingTerrace',[(-5.68,-3.02),(-5.12,-3.92),(-3.35,-3.92),(-2.43,-3.5),(1.42,-3.5),(1.76,-2.8),(1.18,-1.4),(-1.66,-1.4),(-2.4,-1.84),(-5.68,-1.84)],.43,.2,'stone',L,.025)
    poly('ZE_CONTEXT_InnerFold',[(-1.69,-1.38),(1.18,-1.38),(1.46,-1.94),(1.24,-2.02),(1.02,-1.63),(-1.7,-1.63),(-2.46,-2.08),(-2.62,-1.86)],.63,.49,'green',L,.02)
    poly('ZE_CONTEXT_InnerCoping',[(-1.69,-1.35),(1.2,-1.35),(1.49,-1.94),(1.22,-2.05),(1.0,-1.66),(-1.7,-1.66),(-2.46,-2.11),(-2.65,-1.85)],1.12,.075,'stone',L,.014)
    # Four subtle inlaid seams converge at one completed bound packet.
    for i in range(4):
        rail('ZE_CONTEXT_LayerSeam',(.87,-2.1-i*.22,.637),(-1.5,-2.31-i*.16,.637),.012,.006,'dark',L)
    poly('ZE_CONTEXT_BindingLanding',[(-3.78,-3.19),(-1.45,-3.19),(-1.18,-2.3),(-1.63,-1.97),(-3.78,-2.02)],.63,.17,'stone',L,.018)
    layerMats=['ivory','smoke','green','stone']
    layerLabels=['OriginalInquiry','RelevantReplyHistory','RelevantResponseContext','AgreedNextStep']
    # Compact, touching leaves form one finished object shared by Context and Sales.
    packet=group('ZE_CONTEXT_PACKET',(-2.7,-2.62,.81),L)
    packet.rotation_euler[2]=-.065
    for i,(mat,label) in enumerate(zip(layerMats,layerLabels)):
        g=group('ZE_CONTEXT_LAYER_'+label,(0,0,i*.09),packet)
        poly(label,[(-.83,-.5),(.73,-.5),(.86,-.35),(.86,.46),(-.73,.46),(-.83,.34)],0,.087,mat,g,.009)
        box('LayerEdge',(.14,-.505,.042),(.86,.012,.01),'dark',g,.002)
    spine=group('ZE_CONTEXT_COPPER_SPINE',(-.85,0,.18),packet)
    box('BindingWeb',(0,0,0),(.055,.75,.38),'copper',spine,.008)
    for z in [-.19,.19]:box('BindingTurn',(.12,0,z),(.28,.75,.026),'copper',spine,.006)
    # The court's terminal wall grows from the west retaining fold, not a detachable tray.
    poly('ZE_DOCK_TerminalMass',[(-5.79,-3.13),(-5.48,-3.2),(-5.32,-2.18),(-4.3,-2.08),(-4.16,-1.57),(-5.79,-1.57)],.43,1.0,'green',D,.02)
    poly('ZE_DOCK_CourtCoping',[(-5.82,-3.13),(-5.45,-3.23),(-5.29,-2.21),(-4.27,-2.11),(-4.12,-1.54),(-5.82,-1.54)],1.43,.1,'stone',D,.018)
    poly('ZE_DOCK_ContextWall',[(-4.32,-2.08),(-4.16,-1.57),(-2.52,-1.57),(-1.67,-1.36),(-1.67,-1.59),(-2.53,-1.84)],.63,.59,'stone',D,.018)
    # Broad open arrival floor has no onward channel, rails or raised front rim.
    poly('ZE_DOCK_ArrivalDais',[(-5.17,-3.17),(-4.7,-3.67),(-3.5,-3.67),(-2.9,-3.37),(-3.22,-3.17)],.63,.045,'ivory',D,.012)
    box('ZE_DOCK_TerminalDatum',(-5.39,-2.66,.99),(.015,.55,.022),'dark',D,.002)
    # Sparse construction joints carry one scale across all eight environments.
    for x,y,z,w,g in [(-5.56,2.22,1.34,.28,A),(-.82,-.31,.526,.32,C),(.31,-3.5,.64,.42,L),(-4.62,-3.92,.64,.37,D)]:
        box('ZE_StoneExpansionJoint',(x,y,z),(w,.011,.006),'dark',g,.002)
    # Semantic anchors, authored in the same coordinate space as the canonical scene.
    anchors={'ARCHIVE_EXTRACT':(-3.64,.66,.82),'REVIEW_REGISTER':(-2.65,.35,1.76),'REVIEW_EXCLUDED':(-3.5,-1.1,1.42),'REVIEW_HUMAN':(-1.6,-1.16,1.2),'CONSENT_STOP':(-.84,.85,2.11),'CONSENT_TRIGGER':(0,.85,2.65),'RELAY_APPROVED':(2,1.2,2.34),'RETURN_REPLY':(4.8,-.1,.9),'CONTEXT_ASSEMBLY':(-2.7,-2.62,1.0),'DOCK_HANDOFF':(-3.35,-2.7,1.0)}
    for name,pos in anchors.items():group('ZE_ANCHOR_'+name,pos,root)
    views=[
      ('hero',(-8.8,-18.5,12.5),(-.1,.15,1.50),57),
      ('archive',(-9,-5.0,6.5),(-4.1,1.7,1.15),54),
      ('review',(-7,-6.7,4.9),(-2.3,.0,1.6),57),
      ('consent',(-3.9,-8.5,6.7),(.4,.9,2.18),53),
      ('relay',(9,-5.2,5.8),(3.45,1.6,2.5),52),
      ('return',(8,-8,4.3),(2.5,-.75,1.2),52),
      ('context',(2.5,-9.6,5.7),(-1.45,-2.3,.9),58),
      ('dock',(-8.4,-8.6,4.7),(-3.7,-2.6,.95),56),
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
                value*=.97+.025*math.sin(p.x*3.1+p.y*2.3+p.z*2.7)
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
    manifest={'milestone':'V3-M2-one-estimate','canonical':'assets/recovery-v3/recovery-atelier-m0.blend','recipe':'assets/recovery-v3/author.py','runtime':['atelier-core.glb','atelier-detail.glb'],'coreMeshes':len(core),'detailMeshes':len(details),'triangles':sum(len(o.data.loop_triangles) for o in core+details),'anchors':anchors,'views':[{'id':n,'position':list(p),'target':list(t),'lens':l} for n,p,t,l in views],'materials':{k:{'name':v.name,'roughness':v.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value} for k,v in M.items() if k!='floor'},'scope':'M2 One Estimate. Isolated narrative prototype with explicit illustrative approval.'}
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
        if o.type=='MESH':
            o.visible_camera=False
            ancestor=o.parent
            while ancestor:
                if ancestor.name.startswith('ZE_KINETIC_'):o.visible_shadow=False;break
                ancestor=ancestor.parent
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
