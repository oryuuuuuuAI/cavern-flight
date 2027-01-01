import {Group,Mesh,Vector3,Ray} from 'three'
import type {V} from './stations'
type Tri={a:Vector3,b:Vector3,c:Vector3,yMin:number,yMax:number,floor:boolean}
const size=6
export class Collision {
  private grid=new Map<string,Tri[]>()
  private ray=new Ray()
  private hit=new Vector3()
  private normal=new Vector3()
  private d=new Vector3()
  count=0
  constructor(root:Group|import('three').Scene, center:V, radius=80,yRadius=55){
    root.updateMatrixWorld(true)
    root.traverse(obj=>{
      if(!(obj instanceof Mesh)||!obj.geometry?.attributes?.position||!obj.geometry.index||!obj.visible)return
      for(let p=obj.parent;p;p=p.parent)if(!p.visible)return
      const g=obj.geometry, pos=g.attributes.position, ink=g.attributes.ink
      const box=g.boundingBox??(g.computeBoundingBox(),g.boundingBox!)
      const bb=box.clone().applyMatrix4(obj.matrixWorld)
      if(bb.max.x<center[0]-radius||bb.min.x>center[0]+radius||bb.max.z<center[2]-radius||bb.min.z>center[2]+radius||bb.max.y<center[1]-yRadius||bb.min.y>center[1]+yRadius)return
      const ix=g.index!
      const a=new Vector3(),b=new Vector3(),c=new Vector3()
      for(let k=0;k<ix.count;k+=3){
        const i=ix.getX(k),j=ix.getX(k+1),l=ix.getX(k+2)
        const kind=ink?Math.round(ink.getW(i)*255):-1
        if([3,12,13,14,15,16,18,19,22].includes(kind))continue
        a.fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld)
        b.fromBufferAttribute(pos,j).applyMatrix4(obj.matrixWorld)
        c.fromBufferAttribute(pos,l).applyMatrix4(obj.matrixWorld)
        const xMin=Math.min(a.x,b.x,c.x),xMax=Math.max(a.x,b.x,c.x),zMin=Math.min(a.z,b.z,c.z),zMax=Math.max(a.z,b.z,c.z),yMin=Math.min(a.y,b.y,c.y),yMax=Math.max(a.y,b.y,c.y)
        if(xMax<center[0]-radius||xMin>center[0]+radius||zMax<center[2]-radius||zMin>center[2]+radius||yMax<center[1]-yRadius||yMin>center[1]+yRadius)continue
        const normal=this.normal.subVectors(b,a).cross(this.d.subVectors(c,a)).normalize()
        if(normal.lengthSq()<.01)continue
        const tri:Tri={a:a.clone(),b:b.clone(),c:c.clone(),yMin,yMax,floor:Math.abs(normal.y)>.42}
        for(let x=Math.floor(Math.max(xMin,center[0]-radius)/size);x<=Math.floor(Math.min(xMax,center[0]+radius)/size);x++)
          for(let z=Math.floor(Math.max(zMin,center[2]-radius)/size);z<=Math.floor(Math.min(zMax,center[2]+radius)/size);z++){
            const key=x+','+z;let list=this.grid.get(key);if(!list)this.grid.set(key,list=[]);list.push(tri)}
        this.count++
      }
    })
  }
  private at(x:number,z:number){return this.grid.get(Math.floor(x/size)+','+Math.floor(z/size))??[]}
  floor(x:number,z:number,top:number,bottom:number){
    this.ray.origin.set(x,top,z);this.ray.direction.set(0,-1,0)
    let best=-Infinity
    for(const t of this.at(x,z)){
      if(!t.floor||t.yMin>top||t.yMax<bottom||t.yMax<best)continue
      const hit=this.ray.intersectTriangle(t.a,t.b,t.c,false,this.hit)
      if(hit&&hit.y>=bottom-1e-6&&hit.y>best)best=hit.y
    }
    return best
  }
  obstruction(x:number,y:number,z:number,r=.32){
    // Sample horizontal body clearance and vertical headroom. Double-sided source geometry.
    for(const h of [.42,1.15,1.72]){
      const origin=new Vector3(x,y+h,z)
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]]){
        this.ray.origin.copy(origin);this.ray.direction.set(dx,0,dz)
        const lists=[this.at(x,z),this.at(x+dx*r,z+dz*r)]
        for(const list of lists)for(const t of list){
          if(t.yMin>origin.y||t.yMax<origin.y)continue
          const hit=this.ray.intersectTriangle(t.a,t.b,t.c,false,this.hit)
          if(hit&&hit.distanceToSquared(origin)<r*r)return true
        }
      }
    }
    return false
  }
  head(x:number,y:number,z:number){return this.floor(x,z,y+1.95,y+.16)>y+.16}
}
