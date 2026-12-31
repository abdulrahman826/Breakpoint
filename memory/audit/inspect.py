import bpy, pathlib, json, struct,base64,numpy as np
root=pathlib.Path.cwd()
folder=root/'memory/audit'
print('VERSION',bpy.app.version_string,flush=True)
def islands(d):
 # Read-only connected-component count on vertices in the same local positions.
 xyz=np.empty(len(d.vertices)*3,dtype=np.float32)
 d.vertices.foreach_get('co',xyz)
 _,ids=np.unique(xyz.reshape(-1,3),axis=0,return_inverse=True)
 ids=ids.ravel()
 edges=np.empty(len(d.edges)*2,dtype=np.int32)
 d.edges.foreach_get('vertices',edges)
 a,b=ids[edges.reshape(-1,2)].T
 parents=np.arange(ids.max()+1)
 while True:
  a,b=parents[a],parents[b]
  diff=a!=b
  if not diff.any():break
  a,b=a[diff],b[diff]
  np.minimum.at(parents,np.maximum(a,b),np.minimum(a,b))
  while (parents!=parents[parents]).any():parents=parents[parents]
 return int(len(np.unique(parents[ids[edges]])))
for item in json.loads((folder/'groups.json').read_text()):
 k=item['id']
 src=root/('content/v2/'+('bike150' if k=='bike' else k)+'.glb' if k in ['pump','bike'] else 'assets/'+k+'.glb')
 raw=src.read_bytes()
 assert base64.b64decode((root/'dist/models'/(k+'.js')).read_text().split('"')[1])==raw
 g=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
 bpy.ops.wm.read_factory_settings(use_empty=True)
 assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=str(src))
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
 assert len(meshes)==len([n for n in g['nodes'] if 'mesh' in n])
 active=[n for p in item['parts'] if not p.get('hidden') for n in p['meshes']]
 rows=[]
 for o in meshes:
  rows.append(dict(name=o.name,data=o.data.name,tri=len(o.data.loop_triangles),islands=islands(o.data),dims=[round(c,6) for c in o.dimensions],vg=len(o.vertex_groups)))
 report=dict(id=k,total=len(meshes),unique=len(set(o.data.name for o in meshes)),active=len([n for n in g['nodes'] if n.get('mesh') in active]),groups=len([p for p in item['parts'] if not p.get('hidden')]),bones=sum(len(a.bones) for a in bpy.data.armatures),islands=sum(r['islands'] for r in rows),origins=len(set(tuple(round(x,6) for x in o.matrix_world.translation) for o in meshes)),tri=sum(r['tri'] for r in rows))
 print('DATA',report,flush=True)
 (folder/(k+'.json')).write_text(json.dumps(dict(report=report,rows=rows)))
