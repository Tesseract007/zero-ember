"""Publish the open native scene without changing its authored construction."""
import argparse
import sys
from pathlib import Path

import bpy
sys.path.insert(0, str(Path(__file__).resolve().parent))
from gltf_compat import repair_tangents

parser = argparse.ArgumentParser()
parser.add_argument("--source-dir", required=True)
parser.add_argument("--glb", required=True)
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
source = Path(args.source_dir)
source.mkdir(parents=True, exist_ok=True)
bpy.context.scene.frame_set(1)
for image in bpy.data.images:
    if image.type == "IMAGE" and image.packed_file:
        image.filepath = "//textures/" + image.name + ".png"
bpy.ops.wm.save_as_mainfile(filepath=str(source / "concordance.blend"))
root = bpy.data.objects["Concordance_Asset"]
bpy.ops.object.select_all(action="DESELECT")
for obj in [root] + list(root.children_recursive):
    if obj.name != "Studio_floor":
        obj.select_set(True)
        if obj.type == "MESH":
            # Export-only triangulation permits MikkTSpace tangent evaluation on n-gons.
            # The saved native file above retains its editable construction.
            modifier = obj.modifiers.new("Delivery_triangulation", "TRIANGULATE")
            modifier.quad_method = "FIXED"
bpy.ops.export_scene.gltf(
    filepath=str(Path(args.glb).resolve()),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_tangents=True,
    export_animations=True,
    export_animation_mode="NLA_TRACKS",
    export_frame_range=False,
    export_force_sampling=True,
    export_yup=True,
    export_extras=True,
    export_cameras=False,
    export_lights=False,
)
print("GLB tangent-corner repairs:", repair_tangents(args.glb))
