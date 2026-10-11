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

def material(name, color, rough=.45, metal=0, transmission=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*rgb(color),1)
    p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if name.startswith('Evergreen'):
        p.inputs['Coat Weight'].default_value=.24
        p.inputs['Coat Roughness'].default_value=.28
    if transmission:
        p.inputs['Alpha'].default_value=.58
        m.surface_render_method='DITHERED'
    m.diffuse_color=(*rgb(color),1)
    return m

M={
 'stone':material('Warm calcite | honed shell','d9d0ba',.55),
 'ivory':material('Ceramic record | satin edge','ede4d0',.31),
 'green':material('Evergreen enamel | structural castings','183f34',.31,.22),
 'dark':material('Graphite | internal mechanism','26312e',.45,.52),
 'metal':material('Brushed neutral alloy | registration','8d9b93',.31,.75),
 'copper':material('Burnished copper | earned continuity','b46942',.33,.72),
 'smoke':material('Smoked mineral | context/history','365a49',.25,.12,.14),
 'floor':material('Studio ground','c1c7bc',.8),
}

def group(name, pos=(0,0,0), parent=None):
    o=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(o)
    o.location=pos; o.parent=parent; return o

def finish(o,name,mat,parent=None,bevel=.035):
    o.name=name; o.data.materials.append(M[mat]); o.parent=parent
    if bevel:
        mod=o.modifiers.new('Machined edge radius','BEVEL');mod.width=bevel;mod.segments=3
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
    for name,pos,energy,size,target in [('Key',(-5,-7,12),2100,8,(0,0,1)),('Edge',(6,5,9),2600,7,(0,0,1)),('Fill',(-8,4,6),1000,6,(0,0,1))]:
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
        screw('ZE_ARCHIVE_IndexSpindle',(-5.5,y+.52,z+.14),(-2.85,y+.52,z+.14),.049,A)
    # Archive extraction fork and rail down to review.
    for y in [.46,.79]:rail('ZE_ARCHIVE_ExtractGuide',(-3.6,y,1.19),(-2.8,y,1.37),.065,.08,'metal',A)
    # Review works: two outboard calipers and a registration bed.
    box('ZE_REVIEW_Bed',(-2.6,.35,1.26),(2.8,1.5,.12),'metal',R)
    box('ZE_REVIEW_Recess',(-2.6,.35,1.335),(2.6,1.28,.035),'dark',R,.015)
    for y in [-.15,.85]:
        rail('ZE_REVIEW_InspectionRail',(-3.95,y,1.48),(-1.05,y,1.48),.09,.1,'metal',R)
    carriage=group('ZE_REVIEW_CARRIAGE',(-2.65,.35,1.54),R)
    box('InspectionShoe',(0,0,0),(.64,1.25,.16),'green',carriage)
    for x in [-.25,.25]:
        box('ShoeGuide',(x,0,.13),(.09,.92,.14),'metal',carriage,.015)
    for x in [-3.6,-1.55]:
        for y in [-.38,1.08]:
            blade('ZE_REVIEW_CaliperCheek',[(y-.15,1.15),(y+.15,1.15),(y+.12,2.35),(y-.12,2.51)],x,.17,'stone',R)
            cylinder('ZE_REVIEW_Pivot',(x+.1,y,2.13),.15,.14,'dark',R,'X')
            cylinder('ZE_REVIEW_Axle',(x+.18,y,2.13),.078,.15,'metal',R,'X')
        box('ZE_REVIEW_CaliperCrosshead',(x,.35,2.39),(.27,1.62,.19),'green',R)
        box('ZE_REVIEW_InspectionAperture',(x,.35,2.23),(.16,.78,.075),'metal',R)
        screw('ZE_REVIEW_Calibration',(x,-.33,2.57),(x,1.05,2.57),.061,R)
        for z in [1.32,1.55,1.78,2.01]:
            box('ZE_REVIEW_DatumTick',(x-.01,-.487,z),(.095,.013,.014),'metal',R,.003)
    # A visibly capped exclusion receiver, not a route that silently rejoins.
    exclusion=group('ZE_REVIEW_EXCLUSION',(-3.5,-.83,1.16),R)
    box('ExcludedReceiver',(0,-.3,0),(.85,.7,.12),'dark',exclusion)
    box('TerminalEnd',(0,-.64,.25),(.89,.14,.62),'green',exclusion)
    for x in [-.36,.36]:box('TerminalCheek',(x,-.25,.19),(.1,.67,.48),'metal',exclusion,.015)
    # Human review is a lateral accessible holding cradle.
    hold=group('ZE_REVIEW_HUMAN_CRADLE',(-1.6,-1.16,.98),R)
    box('HoldingBase',(0,0,0),(1.03,.83,.16),'stone',hold)
    for x in [-.41,.41]:box('HoldingJaw',(x,0,.2),(.15,.65,.3),'green',hold)
    box('HoldingTray',(0,.06,.12),(.72,.48,.05),'metal',hold,.014)
    cylinder('ZE_REVIEW_DiverterPivot',(-2.32,-.24,1.58),.18,.12,'metal',R)
    bar('ZE_REVIEW_Selector',(-2.32,-.24,1.66),(-1.75,-.76,1.2),.057,'green',R)
    # Consent: paired interlocking blades, independent retractable pins and bridge pivot.
    # The asymmetric tall spine is the hero landmark; the inspection opening remains legible.
    for y,height in [(-.18,4.15),(1.94,4.7)]:
        blade('ZE_CONSENT_CastWing',[(y-.28,.5),(y+.27,.5),(y+.27,height-.5),(y+.06,height),(y-.28,height-.28)],-.25,.5,'stone',C)
        box('ZE_CONSENT_InternalSpine',(.05,y,2.36),(.54,.14,3.2),'green',C)
        for z in [1.12,1.62,2.12,2.62,3.12,3.62]:
            box('ZE_CONSENT_Rib',(.36,y,z),(.43,.42,.105),'green',C,.02)
    box('ZE_CONSENT_Crown',(.02,.85,4.08),(.8,2.35,.28),'green',C,.055,rot=(.06,0,0))
    box('ZE_CONSENT_RecessedHeader',(-.08,.85,3.81),(.26,1.78,.18),'dark',C)
    # Open gearing cavities and pin housings stay readable in the still locked condition.
    for y in [-.18,1.94]:
        box('ZE_CONSENT_ServiceRecess',(-.283,y,3.52),(.04,.27,.73),'dark',C,.028)
        screw('ZE_CONSENT_TensionSpindle',(-.37,y,3.23),(-.37,y,3.79),.062,C)
        for z in [1.04,1.51,3.09,3.94]:
            cylinder('ZE_CONSENT_FaceCollar',(-.286,y,z),.058,.035,'metal',C,'X',16)
        bar('ZE_CONSENT_OuterTie',(.49,y,1.0),(.49,y,3.75),.041,'metal',C)
    for y in [.15,.5,.85,1.2,1.55]:
        box('ZE_CONSENT_CrownFin',(.12,y,4.3),(.65,.07,.32),'metal',C,.015)
    for side in [-1,1]:
        leaf=group('ZE_CONSENT_LEAF_'+('A' if side<0 else 'B'),(0,.85,1.86),C)
        pts=[(-.88,0),(-.1,0),(.05,.26),(-.1,.61),(.08,.9),(-.1,1.16),(-.1,1.42),(-.88,1.42)] if side<0 else [(.9,0),(.01,0),(.17,.26),(.01,.61),(.2,.9),(.01,1.16),(.01,1.42),(.9,1.42)]
        blade('InterlockingBlade',pts,-.37,.29,'green',leaf)
        for y in ([-.7,-.47] if side<0 else [.42,.67]):box('BladeRegistration',(-.395,y,.69),(.06,.07,1.13),'metal',leaf,.012)
    for y in [.06,1.66]:
        pin=group('ZE_CONSENT_PIN_'+str(y),(-.48,y,2.54),C)
        cylinder('LockCollar',(0,0,0),.17,.19,'dark',pin,'X')
        cylinder('LockPin',(-.14,0,0),.09,.47,'metal',pin,'X')
        cylinder('WitnessRing',(-.37,0,0),.107,.045,'copper',pin,'X')
    box('ZE_CONSENT_Registration',(-.82,.85,1.77),(.62,1.12,.16),'stone',C)
    for y in [.37,1.34]:rail('ZE_CONSENT_Approach',(-1.55,y,1.63),(-.45,y,1.84),.075,.09,'metal',C)
    bridge=group('ZE_CONSENT_BRIDGE',(1.37,.86,1.92),C)
    bridge.rotation_euler[1]=math.radians(-76)
    box('BridgeTongue',(-.49,0,0),(.98,1.0,.12),'green',bridge)
    for y in [-.36,.36]:box('BridgeGuide',(-.49,y,.09),(.93,.085,.085),'metal',bridge,.012)
    cylinder('ZE_CONSENT_BridgeTrunnion',(1.36,.85,1.91),.14,1.33,'metal',C,'Y')
    for y in [.15,1.57]:
        bar('ZE_CONSENT_BridgeLink',(.63,y,1.3),(1.35,y,1.9),.053,'dark',C)
        cylinder('ZE_CONSENT_LinkPin',(.63,y,1.3),.09,.14,'metal',C,'Y')
    # Relay: three related articulated guides, varied orientations/heights instead of identical boxes.
    for i,(x,y,h) in enumerate([(2.0,1.2,2.06),(3.25,1.58,2.31),(4.55,1.96,2.53)]):
        g=group(f'ZE_RELAY_GUIDE_{i}',(x,y,h),F)
        # Raised mechanisms sit on paired splayed castings, never in free space.
        if i:
            for dx in [-.3,.31]:
                blade('ZE_RELAY_Riser',[(y-.62,1.91),(y+.57,1.91),(y+.43,h-.16),(y-.47,h-.16)],x+dx,.17,'green',F)
        poly('RelayFoot',[(-.42,-.7),(.5,-.62),(.6,.52),(-.3,.64)],-.18,.15,'green',g)
        for sy in [-.5,.46]:
            box('PrecisionUpright',(.08,sy,.49),(.18,.19,.96),'dark',g)
            cylinder('GuidePivot',(.08,sy,.83),.18,.13,'metal',g,'Y')
            bar('ArticulatedArm',(.08,sy,.83),(-.36,sy,.35),.065,'green',g)
            box('GuideJaw',(-.36,sy*.6,.3),(.45,.24,.14),'ivory',g,.025)
        box('CrossRegistration',(.06,-.01,1.01),(.25,1.29,.12),'green',g)
        for sy in [-.27,.27]:rail('LocalGuide',(-.52,sy,.13),(.64,sy,.13),.07,.085,'metal',g)
        box('Shutter',(.52,0,.4),(.07,.68,.47),'smoke',g,.018)
        screw('RelayLeadScrew',(-.54,.69,.08),(.52,.69,.08),.045,g)
        for z in [.29,.41,.53,.65]:
            box('GuideRegistrationMark',(-.016,-.606,z),(.025,.02,.015),'metal',g,.002)
        bolts('RelayAnchor',[(-.3,-.52,-.01),(.38,.42,-.01)],g)
    # Distinct lower return: open two-part channel, with gaps and shadows under the outbound overhang.
    poly('ZE_RETURN_LowerChannel',[(4.85,.65),(5.22,.34),(4.85,-1.46),(1.35,-1.97),(.94,-1.35),(4.2,-.89)],.58,.14,'green',T)
    rail('ZE_RETURN_GuideOuter',(4.72,.25,.85),(4.43,-1.11,.85),.055,.07,'metal',T)
    rail('ZE_RETURN_GuideHome',(4.43,-1.11,.85),(1.26,-1.62,.85),.055,.07,'metal',T)
    for x in [2.25,3.2,4.15]:
        box('ZE_RETURN_ChannelBrace',(x,-1.22,.41),(.1,.82,.47),'dark',T,.018,rot=(0,0,.15))
    lift=group('ZE_RELAY_RETURN_TRANSFER',(5.0,.55,1.22),F)
    for y in [-.2,.2]:bar('TransferGuide',(0,y,-.53),(0,y,1.3),.053,'metal',lift)
    box('ReturnTransfer',(0,0,0),(.46,.75,.18),'green',lift)
    # Context Loom: nested four-axis registration, bound folio as separate modeled leaves.
    box('ZE_CONTEXT_Well',(.1,-2.11,.5),(2.4,1.81,.17),'dark',L,.055)
    for x in [-1.03,1.23]:
        box('ZE_CONTEXT_RailBed',(x,-2.1,.73),(.28,1.82,.26),'green',L)
        bar('ZE_CONTEXT_AlignmentRail',(x,-2.86,.91),(x,-1.34,.91),.065,'metal',L)
    for y in [-2.84,-1.34]:
        box('ZE_CONTEXT_EndCasting',(.1,y,.81),(2.38,.24,.55),'stone',L)
        for x in [-.78,.98]:cylinder('ZE_CONTEXT_RegistrationPin',(x,y,1.15),.073,.36,'metal',L)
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
    screw('ZE_CONTEXT_Compression',(-1.23,-2.08,.53),(-1.23,-2.08,1.7),.065,L)
    for z in [.72,1.15,1.57]:box('ZE_CONTEXT_CompressionCollar',(-1.23,-2.08,z),(.23,.22,.13),'green',L,.025)
    for y in [-2.62,-1.63]:
        arm=group('ZE_CONTEXT_GUIDE_'+str(y),(.12,y,1.62),L)
        bar('ArticulatedClamp',(-1.1,0,-.62),(-.86,0,.25),.06,'metal',arm)
        box('AlignmentJaw',(-.63,0,.24),(.46,.12,.16),'green',arm,.019)
    # Support spine underneath the loom shows the mechanics from the return view.
    for i in range(7):box('ZE_CONTEXT_UnderRib',(-.83+i*.31,-2.05,.36),(.075,1.37,.2),'green',L,.012)
    # Sales dock: open receiving book, deep inset saddle, substantial fork rather than a station box.
    poly('ZE_DOCK_Saddle',[(-5.3,-3.73),(-2.78,-3.73),(-2.51,-3.2),(-2.89,-2.15),(-5.44,-2.15)],.54,.23,'stone',D,.055)
    box('ZE_DOCK_ReceivingWell',(-4.08,-2.96,.79),(1.7,1.17,.095),'dark',D,.035)
    for x in [-5.1,-3.02]:
        blade('ZE_DOCK_FoldedCheek',[(-3.55,.71),(-3.55,1.15),(-3.16,1.38),(-2.5,1.1),(-2.28,.71)],x,.16,'green',D)
        cylinder('ZE_DOCK_ClampPivot',(x,-3.08,1.12),.12,.18,'metal',D,'X')
    for y in [-3.43,-2.48]:
        g=group('ZE_DOCK_CLAMP_'+str(y),(-4.06,y,.95),D)
        box('CaptureJaw',(0,0,0),(1.46,.18,.24),'metal',g,.025)
        box('ContactPad',(0,.08 if y< -3 else -.08,0),(1.13,.1,.12),'green',g,.015)
    for y in [-3.29,-2.67]:rail('ZE_DOCK_EntryGuide',(-2.68,y,.89),(-1.68,y,.93),.07,.065,'metal',D)
    box('ZE_DOCK_LandingDatum',(-4.93,-2.95,.863),(.045,.75,.035),'copper',D,.008)
    # Structural attachment detail is sparse but consistent throughout.
    for prefix,points,g in [('ARCHIVE',[(-5.6,.4,.7),(-2.65,.5,.7)],A),('CONSENT',[(-.8,-.32,.56),(.68,2.42,.56)],C),('CONTEXT',[(-1.47,-3.17,.47),(1.48,-3.17,.47)],L),('DOCK',[(-5.18,-3.73,.8),(-2.92,-3.7,.8)],D)]:bolts('ZE_'+prefix+'_Fastener',points,g)
    # Semantic anchors, authored in the same coordinate space as the canonical scene.
    anchors={'ARCHIVE_EXTRACT':(-3.62,.77,1.3),'REVIEW_REGISTER':(-2.65,.35,1.76),'REVIEW_EXCLUDED':(-3.5,-1.1,1.42),'REVIEW_HUMAN':(-1.6,-1.16,1.2),'CONSENT_STOP':(-.84,.85,2.11),'CONSENT_TRIGGER':(0,.85,2.65),'RELAY_APPROVED':(2,1.2,2.34),'RETURN_REPLY':(4.8,-.1,.9),'CONTEXT_ASSEMBLY':(.1,-2.09,1.4),'DOCK_HANDOFF':(-4.06,-2.96,1.01)}
    for name,pos in anchors.items():group('ZE_ANCHOR_'+name,pos,root)
    views=[
      ('hero',(-10,-19,10),(-.1,0,.95),54),
      ('archive',(-9,-5.0,6.5),(-4.1,1.7,1.3),54),
      ('review',(-7,-6.7,4.9),(-2.3,.0,1.6),57),
      ('consent',(-7,-3.1,4.1),(.05,.88,2.45),53),
      ('relay',(9,-5.2,5.8),(3.45,1.6,2.3),52),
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
            value=max(.56,1-blocked/12*.65)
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
    manifest={'milestone':'V3-M0','canonical':'assets/recovery-v3/recovery-atelier-m0.blend','recipe':'assets/recovery-v3/author.py','runtime':['atelier-core.glb','atelier-detail.glb'],'coreMeshes':len(core),'detailMeshes':len(details),'triangles':sum(len(o.data.loop_triangles) for o in core+details),'anchors':anchors,'views':[{'id':n,'position':list(p),'target':list(t),'lens':l} for n,p,t,l in views],'materials':{k:{'name':v.name,'roughness':v.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value} for k,v in M.items() if k!='floor'},'scope':'Still world and inspection only. Ambient, Boundaries and One Estimate await M0 approval.'}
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
