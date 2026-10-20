"""Read-only native/GLB verification and selected construction renders."""
import bpy,json,math,sys,argparse
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree

p=argparse.ArgumentParser();p.add_argument('--output',required=True);p.add_argument('--render',action='store_true');a=p.parse_args(sys.argv[sys.argv.index('--')+1:]);out=Path(a.output);out.mkdir(exist_ok=True,parents=True)
sc=bpy.context.scene;root=bpy.data.objects['Concordance_Asset']

def bvh(objects):
    deps=bpy.context.evaluated_depsgraph_get();vertices=[];faces=[]
    for o in objects:
        if o.type not in {'MESH','CURVE'}:continue
        ev=o.evaluated_get(deps);m=ev.to_mesh();offset=len(vertices)
        vertices.extend(ev.matrix_world@v.co for v in m.vertices)
        faces.extend(tuple(offset+i for i in f.vertices) for f in m.polygons);ev.to_mesh_clear()
    return BVHTree.FromPolygons(vertices,faces,epsilon=.000001)

groups={f'leaf{i}':list(bpy.data.objects[f'Context_Leaf_{i}'].children_recursive) for i in range(1,5)}
groups['binder']=list(bpy.data.objects['Binding_Slide'].children_recursive)
collisions=[]
for frame in (1,49,97,145,193,241,289,337,385,433,481):
    sc.frame_set(frame);trees={k:bvh(v) for k,v in groups.items()}
    keys=list(trees)
    for i,k in enumerate(keys):
        for other in keys[i+1:]:
            overlap=trees[k].overlap(trees[other])
            if overlap:collisions.append({'frame':frame,'a':k,'b':other,'trianglePairs':len(overlap)})
sc.frame_set(1)
images=[{'name':im.name,'size':list(im.size),'packed':bool(im.packed_file)} for im in bpy.data.images if im.type=='IMAGE']
report={'blender':bpy.app.version_string,'sourceObjects':len(root.children_recursive),'packedTextures':images,'sampledMovingGroupIntersections':collisions,'frameSamples':[1,49,97,145,193,241,289,337,385,433,481],'scope':'Cross-group surface intersections among leaves and binding hardware. Intragroup intended attachment/contact not tested.'}
(out/'native-inspection.json').write_text(json.dumps(report,indent=2))
print(json.dumps({'collision_samples':len(collisions),'images':len(images),'objects':len(root.children_recursive)}))

if a.render:
    sc.render.resolution_x=1600;sc.render.resolution_y=1000;sc.cycles.samples=48
    camera=sc.camera
    for name,xyz,target,frame in [
        ('rear',(9,14,9),(.1,0,2),1),('overhead',(3,-3,18),(.1,0,1.8),1),
        ('bound-detail',(5.6,-7,5.1),(1.4,-.1,1.8),481),
        ('mechanism',(0,-4.6,3.5),(.3,-.13,1.9),289)]:
        sc.frame_set(frame)
        camera.location=xyz;camera.rotation_euler=(Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.lens=49
        sc.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
