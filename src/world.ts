import { Group, Scene, ShaderMaterial, Mesh, Vector3, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Batch } from './mesh'
import { surface } from './world/surface'
import { forest } from './world/forest'
import { fault } from './world/fault'
import { goblets } from './world/goblets'
import { sea } from './world/sea'
import { capital } from './world/capital'

export type Animate=(group:Group, t:number)=>void
export type Add = (name:string,start:number,end:number,build:(b:Batch)=>void,animation?:Animate)=>void
export class World {
  scene=new Scene()
  parts:{group:Group,start:number,end:number,animation?:Animate}[]=[]
  constructor(material:ShaderMaterial, range=[0,139],focus?:{point:Vector3,radius:number}){
    // Keep alpha testing out of the opaque shader. This lets the GPU reject
    // hidden stone, leaves and buildings before running their fragment code.
    const cutout=new ShaderMaterial({
      vertexShader:material.vertexShader,fragmentShader:material.fragmentShader,
      side:material.side,uniforms:material.uniforms,defines:{CUTOUT:1},
    })
    const add:Add=(name,start,end,build,animation)=>{
      if(end<range[0]||start>range[1])return
      const b=new Batch(name==='Meadow / petals'?cutout:material)
      build(b)
      const group=b.finish()
      if(focus&&!animation) simplify(group,focus.point,focus.radius)
      group.name=name
      group.visible=false
      this.parts.push({group,start,end,animation})
      this.scene.add(group)
    }
    for(const build of [surface,forest,fault,goblets,sea,capital]) build(add)
  }
  setTime(t:number){
    for (const {group,start,end,animation} of this.parts){
      const active=t>=start&&t<=end
      if(active)animation?.(group,t)
      if(group.visible&&!active) group.traverse(o=>{ if('geometry' in o)(o.geometry as {dispose():void}).dispose() })
      group.visible=active
    }
    this.scene.updateMatrixWorld()
  }
}


// Combine the original generator's repeated batches into spatial chunks, preserving
// all retained vertices, indices, materials and UVs; far-away geometry is already hidden by fog.
function simplify(group:Group, eye:Vector3, radius:number){
  const cells=new Map<string,{material:ShaderMaterial,geometries:BufferGeometry[]}>()
  for(const mesh of [...group.children]){
    if(!(mesh instanceof Mesh))continue
    const geo=mesh.geometry as BufferGeometry;geo.computeBoundingBox()
    group.remove(mesh)
    if(geo.boundingBox!.distanceToPoint(eye)>radius){geo.dispose();continue}
    const c=geo.boundingBox!.getCenter(new Vector3())
    const key=[Math.floor(c.x/80),Math.floor(c.y/80),Math.floor(c.z/80)].join(',')
    let cell=cells.get(key);if(!cell)cells.set(key,cell={material:mesh.material,geometries:[]})
    cell.geometries.push(geo)
  }
  for(const cell of cells.values()){
    const all=cell.geometries
    const g=all.length===1?all[0]:mergeGeometries(all)
    if(!g){for(const geo of all)group.add(new Mesh(geo,cell.material));continue}
    if(all.length>1)all.forEach(a=>a.dispose())
    g.computeBoundingSphere();group.add(new Mesh(g,cell.material))
  }
}
