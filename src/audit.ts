import {Matrix4, Mesh, Ray, Triangle, Vector3} from 'three'
import {point, length} from './path'
import {M} from './mesh'
import type {World} from './world'

// Check every 60 Hz sweep, not just the camera keys. Transform the path into
// local space for moving objects. Bucket the short swept segments by depth,
// then intersect both sides of every candidate triangle in the actual meshes.
export function audit(world:World,from=0,to=length){
  const path=Array.from({length:60*length+1},(_,j)=>point(j/60))
  const result=[]
  const inv=new Matrix4(),tmp=new Vector3(), tri=new Triangle(),ray=new Ray()
  const {a,b,c}=tri
  for(const {group,start,end,animation} of world.parts){
    if(start>to||end<from)continue
    const first=Math.floor(Math.max(from,start)*60),last=Math.ceil(Math.min(to,end)*60)
    type Segment={at:number,origin:Vector3,dir:Vector3,dist:number}
    const rows=new Map<number,Segment[]>()
    const local=(i:number)=>{
      if(!animation)return path[i]
      animation(group,i/60)
      group.updateMatrix()
      inv.copy(group.matrix).invert()
      return path[i].clone().applyMatrix4(inv)
    }
    let p=local(first)
    for(let i=first;i<last;i++){
      const q=local(i+1),d=q.clone().sub(p)
      const seg={at:i/60,origin:p,dir:d.clone().normalize(),dist:d.length()}
      const bucket=Math.floor(p.y/10)
      if(!rows.has(bucket))rows.set(bucket,[])
      rows.get(bucket)!.push(seg)
      p=q
    }
    let hitCount=0, closest=2, time=-1,nearest:number[]=[],quads=0
    const issues:{time:number,where:number[],kind:M}[]=[]
    group.traverse(obj=>{
      if(!(obj instanceof Mesh))return
      const g=obj.geometry, xyz=g.attributes.position,ink=g.attributes.ink
      const iv=g.index.array
      quads+=iv.length/6
      for(let i=0;i<iv.length;i+=3){
        const k=ink.array[iv[i]*4+3]
        // Only water and individual petals are permeable.
        if((k>=M.Water&&k<=M.Foam)||k===M.Skywater||k===M.Flower||k===M.Blade)continue
        a.fromBufferAttribute(xyz,iv[i]);b.fromBufferAttribute(xyz,iv[i+1]);c.fromBufferAttribute(xyz,iv[i+2])
        const x0=Math.min(a.x,b.x,c.x)-2,x1=Math.max(a.x,b.x,c.x)+2
        const y0=Math.min(a.y,b.y,c.y)-2,y1=Math.max(a.y,b.y,c.y)+2
        const z0=Math.min(a.z,b.z,c.z)-2,z1=Math.max(a.z,b.z,c.z)+2
        const hi=Math.floor(y1/10)
        for(let j=Math.floor(y0/10);j<=hi;j++){
          const bin=rows.get(j)
          if(!bin)continue
          for(const sg of bin){
            const v=sg.origin
            if(v.x<x0||v.x>x1||v.z<z0||v.z>z1||v.y<y0||v.y>y1)continue
            ray.origin.copy(v);ray.direction.copy(sg.dir)
            if(ray.intersectTriangle(a,b,c,false,tmp)&&v.distanceTo(tmp)<=sg.dist+.000001){
              if(++hitCount<=24)issues.push({time:sg.at,where:tmp.toArray(),kind:k})
            }
            if(tri.getArea()<1e-9)continue
            tri.closestPointToPoint(v,tmp)
            const gap=tmp.distanceTo(v)
            if(gap<closest){closest=gap;time=sg.at;nearest=tmp.toArray()}
          }
        }
      }
    })
    result.push({name:group.name,quads,hitCount,closest,time,nearest,issues})
  }
  return result
}
