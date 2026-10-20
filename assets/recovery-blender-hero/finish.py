"""Finish and deterministic native clips, executed in author.py's scene namespace."""
import numpy as np

TEX=OUT/'textures'; TEX.mkdir(exist_ok=True)
rng=np.random.default_rng(4171)

def periodic_noise(n, grid):
    a=rng.random((grid,grid)).astype(np.float32)
    x=np.arange(n)*grid/n; ix=x.astype(int); f=x-ix; f=f*f*(3-2*f)
    lo=a[ix[:,None]%grid,ix[None,:]%grid]*(1-f[None,:])+a[ix[:,None]%grid,(ix[None,:]+1)%grid]*f[None,:]
    hi=a[(ix[:,None]+1)%grid,ix[None,:]%grid]*(1-f[None,:])+a[(ix[:,None]+1)%grid,(ix[None,:]+1)%grid]*f[None,:]
    return lo*(1-f[:,None])+hi*f[:,None]

def save_map(name, arr, color=False):
    n=arr.shape[0]
    image=bpy.data.images.new(name,width=n,height=n,alpha=True,float_buffer=False)
    image.colorspace_settings.name='sRGB' if color else 'Non-Color'
    rgba=np.ones((n,n,4),np.float32)
    if len(arr.shape)==2:rgba[:,:,:3]=arr[:,:,None]
    else:rgba[:,:,:3]=arr
    image.pixels.foreach_set(rgba.ravel());image.update()
    image.filepath_raw=str(TEX/(name+'.png'));image.file_format='PNG';image.save();image.pack()
    return image

def apply_finish(m, family, n, amount, rough, bump, brushed=False):
    # Every delivered finish is an ordinary UV image. No Blender-only shader dependency.
    coarse=periodic_noise(n,7)-.5;middle=periodic_noise(n,41)-.5
    micro=rng.random((n,n)).astype(np.float32)-.5
    variation=.5*coarse+.3*middle+.2*micro
    if brushed:
        stripe=rng.random(n).astype(np.float32)-.5
        variation=.28*coarse+.15*middle+.57*stripe[:,None]
    p=m.node_tree.nodes.get('Principled BSDF');color=np.array(p.inputs['Base Color'].default_value[:3])
    base=np.clip(color[None,None,:]*(1+amount*variation[:,:,None]),0,1)
    rm=np.clip(rough+variation*.13,.05,.95)
    height=middle*.35+micro*.15
    if brushed:height=variation*.4
    dx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*n/4*bump
    dy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*n/4*bump
    normals=np.stack((-dx,-dy,np.ones_like(dx)),axis=-1);normals/=np.linalg.norm(normals,axis=-1)[:,:,None]
    maps={'BaseColor':save_map(family+'_basecolor',base,True),'Roughness':save_map(family+'_roughness',rm),'Normal':save_map(family+'_normal',normals*.5+.5)}
    for kind,im in maps.items():
        tex=m.node_tree.nodes.new('ShaderNodeTexImage');tex.image=im;tex.label='UV tile: two metres' if not brushed else 'Directional finish'
        if kind=='Normal':
            normal=m.node_tree.nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=1
            m.node_tree.links.new(tex.outputs['Color'],normal.inputs['Color']);m.node_tree.links.new(normal.outputs['Normal'],p.inputs['Normal'])
        else:m.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color' if kind=='BaseColor' else kind])
    m['finish_provenance']='Original seeded texture authoring. No external assets.'
    m['uv_tile_metres']=2

apply_finish(stone,'honed-mineral',1024,.20,.64,.0040)
apply_finish(enamel,'evergreen-enamel',512,.08,.25,.0006)
apply_finish(graphite,'blackened-titanium',512,.10,.38,.0012,True)
apply_finish(nickel,'satin-nickel',512,.07,.29,.0007,True)
apply_finish(copper,'brushed-copper',512,.12,.30,.0009,True)
apply_finish(ivory,'information-ceramic',512,.07,.42,.0005)
apply_finish(sage,'sage-ceramic',512,.10,.36,.0006)
enamel.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.28
enamel.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value=.20

# Recessed architectural details define manufacturing joints rather than added ornaments.
for x in (-5.45,-4.85,-4.25):
    box('Consent_honed_front_joint_'+str(x),(.018,.014,1.35),(x,.343,.85),dark,'02_Consent',radius=.002)
for i,p in enumerate(PIVOTS):
    # Captive indexing shoe makes the end of each guide mechanically legible.
    box('Index_shoe_'+str(i),(.18,.18,.08),(2.11,-.12,-.09),graphite,'04_Context_instrument',p,.03)
    rod('Index_shoe_pin_'+str(i),(2.11,-.12,-.13),(2.11,-.12,-.055),.026,copper,'04_Context_instrument',p)
for x in (1.12,2.39):
    for y in (-.97,.71):
        box('Binding_stop_'+str(x)+str(y),(.11,.17,.16),(x-.12,y,1.04),graphite,'05_Binding',radius=.02)
curve('Inbound_receiver_transition',[(2.07,-1.29,.96),(1.55,-1.1,1.04),(.62,-.5,1.08)],.075,graphite,'06_Lower_return')

def smooth01(t):
    t=max(0,min(1,t));return t*t*t*(t*(t*6-15)+10)
def span(t,a,b):return smooth01((t-a)/(b-a))
def store(o, path, frame):o.keyframe_insert(data_path=path,frame=frame)

LATCHES=[]
for index,(bow,side) in enumerate(BIND):
    if side!=-1:continue
    latch=empty('Binding_Latch_'+str(index),(0,.71,1.145),'05_Binding');latch.parent=bow
    box('Captive_binding_tongue_'+str(index),(.16,.17,.05),(0,0,0),nickel,'05_Binding',latch,.012)
    box('Copper_latch_seat_'+str(index),(.19,.16,.035),(0,.66,1.145),copper,'05_Binding',bow,.01)
    LATCHES.append(latch)
CONTEXT_OBJECTS=LATCHES+PIVOTS+[p for p,side in BIND]+[BIND_SLIDE]
CONSENT_OBJECTS=[p for p,side in GATES]+PINS+[BRIDGE]
RETURN_OBJECTS=[REPLY]
initial_angles=[-53,-19,21,54]
initial_z=[1.27,1.69,2.11,2.53]

for f in range(1,482):
    t=(f-1)/30
    for latch in LATCHES:
        latch.location.y=.71+.13*span(t,14.3,15.25);store(latch,'location',f)
    # Four different reveal and registration rhythms. The collars stay on their spindle.
    for i,p in enumerate(PIVOTS):
        rotate=span(t,.7+i*1.55,2.45+i*1.55)
        p.rotation_euler.z=math.radians(initial_angles[i])*(1-rotate)
        collapse=span(t,7.9+i*.18,9.6+i*.18)
        p.location.z=initial_z[i]+(1.27+i*.315-initial_z[i])*collapse
        store(p,'rotation_euler',f);store(p,'location',f)
    # The open binder parks outside the sweep, approaches only after registration.
    BIND_SLIDE.location.x=1.90*(1-span(t,10.0,11.6));store(BIND_SLIDE,'location',f)
    for i,(p,side) in enumerate(BIND):
        close=span(t,11.8+(i//2)*.44,13.65+(i//2)*.44)
        p.rotation_euler.x=math.radians(-side*78)*(1-close)
        store(p,'rotation_euler',f)

for f in range(1,151):
    t=(f-1)/30
    for p in PINS:
        p.location.y=1.28+span(t,0,.8)*.7;store(p,'location',f)
    for p,side in GATES:
        p.location.y=1.28+side*span(t,.85,2.45)*.77;store(p,'location',f)
    BRIDGE.rotation_euler.y=math.radians(88)*(1-span(t,2.5,4.35));store(BRIDGE,'rotation_euler',f)

for f in range(1,181):
    t=(f-1)/30;v=span(t,.3,5.3)
    pos=cubic((5.7,2.2,.98),(6.25,-.55,.94),(4.0,-2.10,.84),(2.1,-1.30,.83),v)
    tangent=Vector(cubic((5.7,2.2,.98),(6.25,-.55,.94),(4.0,-2.10,.84),(2.1,-1.30,.83),min(1,v+.001)))-Vector(cubic((5.7,2.2,.98),(6.25,-.55,.94),(4.0,-2.10,.84),(2.1,-1.30,.83),max(0,v-.001)))
    REPLY.location=pos;REPLY.rotation_euler.z=math.atan2(tangent.y,tangent.x)
    store(REPLY,'location',f);store(REPLY,'rotation_euler',f)

# Same-name NLA tracks merge coordinated channels into three independent GLB clips.
for clip, objects in [('Context_Assembly',CONTEXT_OBJECTS),('Consent_Illustration',CONSENT_OBJECTS),('Inbound_Return',RETURN_OBJECTS)]:
    for o in objects:
        act=o.animation_data.action;act.name=clip+'__'+o.name
        for layer in act.layers:
            for strip in layer.strips:
                if strip.type=='KEYFRAME':
                    for bag in strip.channelbags:
                        for fc in bag.fcurves:
                            for k in fc.keyframe_points:k.interpolation='LINEAR'
        slot=o.animation_data.action_slot
        track=o.animation_data.nla_tracks.new();track.name=clip
        strip=track.strips.new(clip,1,act);strip.action_slot=slot
        o.animation_data.action=None

sc.frame_set(1)
sc['animation_contract']='Consent_Illustration is explicit and reversible. Context and Return are local demonstrations, not the full One Estimate journey.'
ROOT['asset_version']='1.0.0'
ROOT['source_environment']='Blender 5.2.2 LTS'

bpy.ops.object.select_all(action='DESELECT')
for o in [ROOT]+list(ROOT.children_recursive):
    if o.name!='Studio_floor':o.select_set(True)
export_modifiers=[]
for o in ROOT.children_recursive:
    if o.type=='MESH':
        modifier=o.modifiers.new('Delivery_triangulation','TRIANGULATE');modifier.quad_method='FIXED'
        export_modifiers.append((o,modifier))
bpy.ops.export_scene.gltf(filepath=str(OUT/'concordance.glb'),export_format='GLB',use_selection=True,export_apply=True,export_tangents=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_frame_range=False,export_force_sampling=True,export_yup=True,export_extras=True,export_cameras=False,export_lights=False)
for o,modifier in export_modifiers:o.modifiers.remove(modifier)
sys.path.insert(0,str(SOURCE))
from gltf_compat import repair_tangents
print('GLB tangent-corner repairs:',repair_tangents(OUT/'concordance.glb'))

data={'blender':bpy.app.version_string,'objects':len(ROOT.children_recursive),'materials':len([m for m in bpy.data.materials if m.users]),'images':len(bpy.data.images),'clips':{'Context_Assembly':16,'Consent_Illustration':5,'Inbound_Return':6},'units':'metres','authoring_up':'Z','delivery_up':'Y'}
(OUT/'authoring-manifest.json').write_text(json.dumps(data,indent=2))
