// Minimal reader for the puppy's GLB: one mesh, one primitive, one embedded PNG.
// The source file is only read, never changed.
export function parseGlb(arrayBuffer) {
  const dv = new DataView(arrayBuffer);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('Not a GLB file');
  const jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(arrayBuffer, 20, jsonLen)));
  const binOffset = 20 + jsonLen + 8;
  const view = (i) => {
    const bv = json.bufferViews[i];
    return { offset: binOffset + (bv.byteOffset || 0), length: bv.byteLength };
  };
  const accessor = (i) => {
    const a = json.accessors[i];
    const bv = view(a.bufferView);
    const size = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
    const Type = a.componentType === 5126 ? Float32Array : a.componentType === 5123 ? Uint16Array : Uint32Array;
    const start = bv.offset + (a.byteOffset || 0);
    return new Type(arrayBuffer.slice(start, start + a.count * size * Type.BYTES_PER_ELEMENT));
  };
  const prim = json.meshes[0].primitives[0];
  const img = json.images && json.images[0];
  let png = null;
  if (img) { const bv = view(img.bufferView); png = new Uint8Array(arrayBuffer.slice(bv.offset, bv.offset + bv.length)); }
  return {
    positions: accessor(prim.attributes.POSITION),
    uvs: accessor(prim.attributes.TEXCOORD_0),
    indices: accessor(prim.indices),
    png,
  };
}
