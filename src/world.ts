import { Group, Scene, ShaderMaterial } from 'three'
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
  constructor(material:ShaderMaterial, range=[0,139]){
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
