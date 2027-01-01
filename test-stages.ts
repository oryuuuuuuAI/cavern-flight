import {StageScene} from './src/terrain'
import {stations} from './src/stations'
for(const [i,s] of stations.entries()){
 const t=Date.now()
 const stage=new StageScene(s)
 const r=stage.route
 const bad:unknown[]=[]
 let prev=r.start[1]
 for(let j=0;j<=r.length*4;j++){
  const f=j/(r.length*4),x=r.start[0]+(r.end[0]-r.start[0])*f,z=r.start[2]+(r.end[2]-r.start[2])*f
  const floor=stage.ground(x,z,prev+.58,prev-.85)
  if(!Number.isFinite(floor)||stage.collision.obstruction(x,floor+.03,z,.32)||stage.collision.head(x,floor+.03,z))bad.push([j,x,z,floor])
  if(Number.isFinite(floor))prev=floor
 }
 let meshes=0,triangles=0; stage.scene.traverse((o:any)=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??0)/3}})
 console.log(JSON.stringify({i,name:s.name,ms:Date.now()-t,route:r,collision:stage.collision.count,meshes,triangles,bad:bad.slice(0,4),badCount:bad.length}))
 stage.dispose()
}
