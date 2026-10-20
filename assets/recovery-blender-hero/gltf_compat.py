"""Repair zero-length export tangents at collapsed UV corners.

Blender's triangulated bevels can produce zero MikkTSpace tangents at UV poles.
For those corners only, choose an orthogonal basis from the existing normal.
No positions, normals, UVs, materials, hierarchy or animation data are changed.
"""
import json
import math
import struct
from pathlib import Path


def repair_tangents(path):
    path = Path(path)
    data = bytearray(path.read_bytes())
    json_size = struct.unpack_from("<I", data, 12)[0]
    document = json.loads(data[20:20 + json_size])
    binary_start = 20 + json_size + 8
    repaired = 0
    visited = set()

    def address(index, item, width):
        accessor = document["accessors"][index]
        assert accessor["componentType"] == 5126
        view = document["bufferViews"][accessor["bufferView"]]
        return (binary_start + view.get("byteOffset", 0)
                + accessor.get("byteOffset", 0)
                + item * view.get("byteStride", width * 4))

    for mesh in document["meshes"]:
        for primitive in mesh["primitives"]:
            attributes = primitive["attributes"]
            tangent_index = attributes.get("TANGENT")
            if tangent_index is None or tangent_index in visited:
                continue
            visited.add(tangent_index)
            for i in range(document["accessors"][tangent_index]["count"]):
                offset = address(tangent_index, i, 4)
                x, y, z, w = struct.unpack_from("<4f", data, offset)
                length = math.sqrt(x*x + y*y + z*z)
                if math.isfinite(length) and abs(length - 1) < 0.0001:
                    continue
                if not math.isfinite(length) or length < 0.000001:
                    normal = struct.unpack_from("<3f", data, address(attributes["NORMAL"], i, 3))
                    axis = min(range(3), key=lambda j: abs(normal[j]))
                    basis = [float(j == axis) - normal[axis] * normal[j] for j in range(3)]
                    x, y, z = basis
                    length = math.sqrt(x*x + y*y + z*z)
                struct.pack_into("<4f", data, offset, x/length, y/length, z/length, -1 if w < 0 else 1)
                repaired += 1
    path.write_bytes(data)
    return repaired
