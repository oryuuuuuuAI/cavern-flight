import { BufferAttribute, BufferGeometry, Group, Mesh, ShaderMaterial } from 'three'
import { type P, abs, clamp, cos, floor, hash, hypot, lerp, max, sin, spline, tau, tone } from './math'

// One atlas slice per block. The larger indices also select animated shaders.
export const enum M {
  Rock, Brick, Turf, Leaf, Timber, Slate, Stucco, Sand, Tile, Cobble, Bark, Metal,
  Water, Stream, Eddy, Sea, Foam, Lamp, Flower, Blade, Eye, Ice, Skywater, Gold
}
export type Radii = [rx:number,rz:number]
type Tile = [depth:number, top:number, side?:number, material?:M, sideMaterial?:M]
const maxQuads=16000
const indices=new Uint16Array(maxQuads*6)
for(let i=0;i<maxQuads;i++) indices.set([0,1,2,0,2,3].map(j=>i*4+j),i*6)

// Static chunk builder. Coordinates use depth down, converted to Three's Y up at the buffer boundary.
// Quads share a pair of indexed triangles. Height fields emit only exposed step faces.
export class Batch {
  group=new Group()
  private xyz=new Float32Array(maxQuads*12)
  private uv=new Float32Array(maxQuads*8)
  private rgba=new Uint8Array(maxQuads*16)
  private n=0
  constructor(private material:ShaderMaterial){}
  flush(){
    if(!this.n)return
    // Keep nearby quads in the same draw call. A distant chunk can be
    // culled without transforming the other side of the crater every frame.
    const cells=new Map<number,number[]>()
    for(let i=0;i<this.n;i++){
      const j=i*12,p=this.xyz
      const at=(k:number)=>floor((p[k]+p[k+3]+p[k+6]+p[k+9])/320)
      const key=(at(j)*128+at(j+1))*128+at(j+2)
      let list=cells.get(key)
      if(!list)cells.set(key,list=[])
      list.push(i)
    }
    for(const list of cells.values()){
      const geo=new BufferGeometry()
      const xyz=new Float32Array(12*list.length)
      const uv=new Float32Array(8*list.length)
      const ink=new Uint8Array(16*list.length)
      list.forEach((q,i)=>{
        for(let k=0;k<12;k++)xyz[12*i+k]=this.xyz[12*q+k]
        for(let k=0;k<8;k++)uv[8*i+k]=this.uv[8*q+k]
        for(let k=0;k<16;k++)ink[16*i+k]=this.rgba[16*q+k]
      })
      geo.setAttribute('position',new BufferAttribute(xyz,3))
      geo.setAttribute('uv',new BufferAttribute(uv,2))
      geo.setAttribute('ink',new BufferAttribute(ink,4,true))
      geo.setIndex(new BufferAttribute(indices.slice(0,list.length*6),1))
      geo.computeBoundingSphere()
      const mesh=new Mesh(geo,this.material)
      this.group.add(mesh)
    }
    this.n=0
  }
  finish(){
    this.flush()
    this.xyz=new Float32Array(0)
    this.uv=new Float32Array(0)
    this.rgba=new Uint8Array(0)
    return this.group
  }
  private vertex(i:number,p:P,u:number,v:number,c:number,m:M) {
    this.xyz[3*i]=p[0]; this.xyz[3*i+1]=-p[1]; this.xyz[3*i+2]=p[2]
    this.uv[2*i]=u; this.uv[2*i+1]=v
    this.rgba[4*i]=c>>16; this.rgba[4*i+1]=c>>8; this.rgba[4*i+2]=c; this.rgba[4*i+3]=m
  }
  quad(a:P,b:P,c:P,d:P,col:number,m=M.Rock,scale=1,shade=1,bottom=1){
    if(this.n===maxQuads)this.flush()
    const j=this.n++*4
    const u= scale ? hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/scale : 1
    const v= scale ? hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])/scale : 1
    const hi=shade===1?col:tone(col,shade)
    const lo=bottom===1?hi:tone(hi,bottom)
    this.vertex(j,a,0,0,hi,m)
    this.vertex(j+1,b,u,0,hi,m)
    this.vertex(j+2,c,u,v,lo,m)
    this.vertex(j+3,d,0,v,lo,m)
  }
  // Vertical face with a subtle shadow at its foot. Sunlight comes from east-southeast.
  wall(a:P,b:P,da:number,db:number,col:number,m=M.Rock,scale=1,shade?:number,base=.84){
    const x=b[0]-a[0],z=b[2]-a[2]
    const k=shade??(.715+.18*(.82*z-.57*x)/(hypot(x,z)||1))
    this.quad(a,b,[b[0],db,b[2]],[a[0],da,a[2]],col,m,scale,k,base)
  }
  // d is the center of a box. mask bits: top, bottom, then the four side faces.
  box(x:number,d:number,z:number,w:number,h:number,l:number,col:number,m=M.Rock,a=0,scale=1,mask=63){
    const u=cos(a)*w/2, v=sin(a)*w/2, p=-sin(a)*l/2,q=cos(a)*l/2
    const t=d-h/2,b=d+h/2
    const A:P=[x-u-p,t,z-v-q],B:P=[x+u-p,t,z+v-q],C:P=[x+u+p,t,z+v+q],D:P=[x-u+p,t,z-v+q]
    const flat=m===M.Lamp||m===M.Eye||m===M.Stream
    if(mask&1)this.quad(A,B,C,D,col,m,scale)
    if(mask&2)this.quad([A[0],b,A[2]],[B[0],b,B[2]],[C[0],b,C[2]],[D[0],b,D[2]],col,m,scale,flat?1:.53)
    if(mask&4)this.wall(A,B,b,b,col,m,scale,flat?1:undefined,flat?1:.89)
    if(mask&8)this.wall(B,C,b,b,col,m,scale,flat?1:undefined,flat?1:.89)
    if(mask&16)this.wall(C,D,b,b,col,m,scale,flat?1:undefined,flat?1:.89)
    if(mask&32)this.wall(D,A,b,b,col,m,scale,flat?1:undefined,flat?1:.89)
  }
  beam(a:P,b:P,w:number,col:number,m=M.Timber,h=w,scale=1,caps=false){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=hypot(x,y,z)
    const az=hypot(x,z)
    if(len<.0001)return
    if(az<.0001) {this.box(a[0],(a[1]+b[1])/2,a[2],w,len,h,col,m,0,scale,caps?63:60);return}
    const u=-z*w*.5/az,v=x*w*.5/az, f=-y*h*.5/len/az,g=az*h*.5/len
    function point(p:P,s:number,t:number):P{return [p[0]+u*s+f*x*t,p[1]+g*t,p[2]+v*s+f*z*t]}
    const a1=point(a,1,-1), a2=point(a,-1,-1),a3=point(a,-1,1),a4=point(a,1,1)
    const b1=point(b,1,-1), b2=point(b,-1,-1),b3=point(b,-1,1),b4=point(b,1,1)
    const lit=m===M.Lamp || m===M.Stream || m===M.Eye
    this.quad(a1,b1,b2,a2,col,m,scale,lit?1:.83+.17*az/len)
    this.quad(a4,b4,b3,a3,col,m,scale,lit?1:.59)
    this.quad(a1,b1,b4,a4,col,m,scale,lit?1:.77)
    this.quad(a2,b2,b3,a3,col,m,scale,lit?1:.68)
    if(caps){
      this.quad(a1,a2,a3,a4,col,m,scale,.76)
      this.quad(b1,b2,b3,b4,col,m,scale,.87)
    }
  }
  cable(points:P[],w:number,col:number,m=M.Timber,n=12){
    let a=points[0]
    for(let i=1;i<=n;i++){
      const b=spline(points,i/n)
      this.beam(a,b,w,col,m)
      a=b
    }
  }
  // A fluted pillar, a tapered cap or a hollow annulus. Top depth d, positive height down.
  disk(x:number,d:number,z:number,r:number,h:number,col:number,m=M.Rock,n=24,inner=0,rb=r,scale=1,phase=0){
    const pt=(i:number,y:number,rad:number):P=>[x+rad*cos(i*tau/n+phase),y,z+rad*sin(i*tau/n+phase)]
    for(let i=0;i<n;i++){
      const a=pt(i,d,r), b=pt(i+1,d,r), c=pt(i+1,d+h,rb),e=pt(i,d+h,rb)
      this.quad(a,b,pt(i+1,d,inner),pt(i,d,inner),col,m,scale)
      if(!h)continue
      const k=(i+.5)*tau/n+phase
      const lum=m===M.Lamp||m===M.Stream?1:.75+.17*cos(k-.6)
      this.quad(a,b,c,e,col,m,scale,lum,.84)
      this.quad(e,c,pt(i+1,d+h,inner),pt(i,d+h,inner),col,m,scale,.52)
      if(inner>0)this.wall(pt(i+1,d,inner),pt(i,d,inner),d+h,d+h,col,m,scale)
    }
  }
  // Lattice ellipsoids for canopies, masonry and rock fragments.
  blob(x:number,d:number,z:number,rx:number,ry:number,rz:number,col:number,m=M.Rock,s=1,jitter=.18){
    const nx=Math.ceil(rx/s),nz=Math.ceil(rz/s)
    this.field(x-nx*s,z-nz*s,nx*2,nz*2,s,(u,v,i,j)=>{
      const k=1-((u-x)/rx)**2-((v-z)/rz)**2+jitter*(hash(i+floor(x),j+floor(z))-.5)
      if(k<=0)return
      const y=max(s*.5,Math.round(ry*Math.sqrt(k)/s)*s)
      return [d-y,tone(col,.85+.24*hash(i*33,j*47)),col,m]
    },d+.5*ry,s*1.25)
  }
  field(x0:number,z0:number,nx:number,nz:number,s:number,
        sample:(x:number,z:number,i:number,j:number)=>Tile|undefined,
        edge:number,scale=s){
    const cells:(Tile|undefined)[]=new Array(nx*nz)
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)
      cells[i+nx*j]=sample(x0+(i+.5)*s,z0+(j+.5)*s,i,j)
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const k=i+j*nx, cell=cells[k]
      if(!cell)continue
      const [d,top,side=top,m=M.Rock,sm=m]=cell
      const x=x0+i*s,z=z0+j*s
      const a:P=[x,d,z],b:P=[x+s,d,z],c:P=[x+s,d,z+s],e:P=[x,d,z+s]
      this.quad(a,b,c,e,top,m,scale)
      const N=j?cells[k-nx]?.[0]??edge:edge, E=i<nx-1?cells[k+1]?.[0]??edge:edge
      const S=j<nz-1?cells[k+nx]?.[0]??edge:edge, W=i?cells[k-1]?.[0]??edge:edge
      if(N>d)this.wall(a,b,N,N,side,sm,scale)
      if(E>d)this.wall(b,c,E,E,side,sm,scale)
      if(S>d)this.wall(c,e,S,S,side,sm,scale)
      if(W>d)this.wall(e,a,W,W,side,sm,scale)
    }
  }
  // A gnarled tapered trunk following a continuous spline. Fixed longitudinal ribs
  // keep the bark grain running along the curve, even when the root doubles back.
  root(points:P[],r:number,end:number,col:number,n=24,sides=10,m=M.Bark,seed=0){
    let prev:P[]=[]
    let uv:P=[1,0,0]
    for(let i=0;i<=n;i++){
      const t=i/n,c=spline(points,t),a=spline(points,t-.0002),b=spline(points,t+.0002)
      let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
      const len=hypot(x,y,z)||1
      x/=len; y/=len; z/=len
      if(i===0&&abs(x)>.8)uv=[0,0,1]
      const dot=x*uv[0]+y*uv[1]+z*uv[2]
      const u=uv[0]-dot*x,v=uv[1]-dot*y,w=uv[2]-dot*z
      const L=hypot(u,v,w)||1
      uv=[u/L,v/L,w/L]
      const vx=y*uv[2]-z*uv[1],vy=z*uv[0]-x*uv[2],vz=x*uv[1]-y*uv[0]
      const row:P[]=[]
      const rad=lerp(r,end,t)*(1+.055*sin(t*15+seed)+.05*sin(t*27+seed))
      for(let j=0;j<sides;j++){
        const angle=j*tau/sides
        const rr=rad*(.83+.3*hash(j,seed)+.08*hash(j,i+37))
        const A=rr*cos(angle),B=rr*sin(angle)
        row.push([c[0]+uv[0]*A+vx*B,c[1]+uv[1]*A+vy*B,c[2]+uv[2]*A+vz*B])
      }
      if(i)for(let j=0;j<sides;j++){
        const q=(j+1)%sides
        const f=(j+.5)*tau/sides
        const light=clamp(.73+(.21*uv[0]-.23*uv[1]+.09*uv[2])*cos(f)+(.21*vx-.23*vy+.09*vz)*sin(f),.39,1.1)
        this.quad(prev[j],prev[q],row[q],row[j],col,m,max(.25,r*.36),light*(.82+.33*hash(j+seed,21)))
      }
      if(i===0||i===n)for(let j=0;j<sides;j++){
        this.quad(row[j],row[(j+1)%sides],c,c,col,m,max(.25,r*.36),i?.62:.92)
      }
      prev=row
    }
  }
}

