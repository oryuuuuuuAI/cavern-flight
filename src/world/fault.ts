import {type P, PI, abs, along, blend, cos, fbm, floor, hash, hypot, noise, polar, random, sin, smooth, tau, tone} from '../math'
import {Batch,M} from '../mesh'
import type {Add} from '../world'
import {crown,island} from './nature'

function outpost(b:Batch){
  const r=random(9334)
  const x=-11,z=-37
  // The refuge is slung beneath the central root. Small windows keep its scale legible.
  island(b,r,x,801,z,19,20,0x3c2e39,0x243630,26)
  b.disk(x,789,z,15.3,13,0x5b3938,M.Timber,24)
  b.disk(x,786.6,z,15,3.6,0x372b30,M.Slate,24,0,19)
  b.disk(x,795,z,19,1.24,0x805247,M.Timber,24)
  b.disk(x,801,z,17.5,1.66,0x583932,M.Bark,24)
  for(let i=0;i<29;i++){
    const a=i*tau/29
    for(const h of [793,799]){
      b.box(...polar(x,h,z,15.51,a),.54,2.22,1.38,r()<.39?0xffc575:0x2e2330,r()<.55?M.Stucco:M.Lamp,a)
      b.box(...polar(x,h,z,16.2,a+.091),.7,5.46,.58,0x352127,M.Bark,a)
    }
    const [u,d,v]=polar(x,r(801,810),z,r(13,17),a)
    crown(b,r,u,d,v,r(2.7,5),blend(0x20302c,0x474c30,r()),1)
    b.box(u,d+3,v,1.8,r(4,11),2.2,0x48353d,M.Rock)
    if(i%3===0)b.beam(polar(x,775,z,10,a),polar(x,795,z,19,a),.24,0x39252b,M.Metal)
  }
  // The last tangle of roots and blocks is silhouetted over the light shaft.
  const roots=random(477)
  for(const [u,d,v] of [[x,801,z],[-66,803,-19],[47,803,-24]]){
    for(let j=0;j<14;j++){
      const a=j*tau/14
      const len=roots(8,18)
      const p=polar(u,d-3,v,roots(11,17),a)
      const q=polar(u,d+len*.57,v,roots(12,19),a+.2)
      const s=polar(u,d+len,v,roots(5,14),a+.54)
      b.root([p,q,s],roots(1.4,3.3),.29,blend(0x38242c,0x664439,roots()),7,5,M.Bark,j)
      crown(b,roots,...q,roots(1.9,4.7),blend(0x213329,0x4c623d,roots()),1)
      if(j%3===0)b.cable([q,s,[s[0]+2,d+len+roots(4,11),s[2]-1]],.18,0x423633,M.Bark)
    }
  }
  const way:P[]=[
    [-79,829,-24],[-56,833,-11],[-39,834,-9],[-23,832,-6],
    [-11,833,-9],[-3,835,-3],[13,834,-3],[28,831,3],[42,831,-2],[59,834,-3],[72,832,-19],[84,830,-22],
  ]
  for(let i=0;i<way.length;i++){
    const p=way[i]
    b.box(...p,4,.91,3.81,0x583835,M.Timber)
    if(i===4) b.disk(p[0],p[1]-.37,p[2],5,1.4,0x664137,M.Timber,12)
    const hook= i<3?[-66,798,-19] as P : i<7?[x,799,z] as P : [47,800,-24] as P
    for(const side of [-1,1]){
      const anchor:P=[p[0],p[1],p[2]+1.69*side]
      const upper:P=[hook[0]+side*5+3*sin(i),hook[1],hook[2]+side*5]
      b.beam(anchor,upper,.098,0x382528,M.Metal)
    }
    if(i===0)continue
    const q=way[i-1]
    const n=floor(hypot(p[0]-q[0],p[2]-q[2])/.61)
    const yaw=Math.atan2(p[2]-q[2],p[0]-q[0])
    for(let j=0;j<n;j++){
      const f=(j+.5)/n
      const [u,d,v]=along(q,p,f),y=d+sin(f*PI)*.68
      b.box(u,y,v,.61,.41,r(3.1,3.56),tone(0x88503e,r(.76,1.18)),M.Timber,yaw)
      if(j%5===0)for(const side of [-1,1]){
        b.box(u,y-.78,v+side*1.56,.16,1.89,.16,0x38232a)
        b.box(u,y-1.69,v+side*1.56,.23,.22,.23,0xe6af71,M.Lamp)
      }
    }
    for(const side of [-1,1]){
      const rail=(t:number,y:number):P=>{
        const [u,d,v]=along(q,p,t)
        return [u,d+sin(t*PI)*.68+y,v+side*1.47]
      }
      b.cable([rail(0,-1.49),rail(.5,-1.49),rail(1,-1.49)],.13,0x43262a,M.Timber,6)
      b.cable([rail(0,.39),rail(.5,.39),rail(1,.39)],.36,0x462b2c,M.Timber,6)
      for(const f of [0,1])b.beam(rail(f,.34),rail(.5,1.65),.22,0x462528)
    }
  }
  for(const p of [[x,812,z],[-60,805,-16],[49,806,-21]] as P[]) {
    const tip:P=[p[0],831,p[0]===x?-9:p[2]+8]
    b.beam(p,tip,.36,0x241e24,M.Metal)
    b.box(tip[0],tip[1]-2,tip[2],2.37,3.17,2.42,0x6e4232,M.Timber)
  }
}
function wall(b:Batch){
  const r=random(5512)
  const n=312,rows=134
  const cell=(i:number,j:number)=>{
    const t=j/rows,angle=i*tau/n
    const a=angle+.076*sin(11*t+angle*2)+.044*sin(27*t+angle*5)+.014*sin(44*t+angle*11)
    const u=cos(a),v=sin(a)
    // Broad sandstone courses rise and dip across the face. Harder seams form
    // shelves while water has cut narrow notches down several of the ribs.
    const beds=2.6*sin(a*3+.7*t)+1.26*sin(a*8-1.6*t)+.35*sin(a*29+t*2.1)
    const radial=fbm(4*u+31,4*v+t*9)
    const splits=fbm(15*u+t*4,15*v+2)
    const groove=fbm(28*u+t*2.5,28*v+t*7)
    const layer=fbm(t*30+.5*beds,3*u+4*v+3)
    const fault=abs(sin(14*a+t*6+sin(8*a)*.71+.3*sin(26*t)))
    const lip=1-smooth(.072,.18,t)
    const courses=sin(t*130+.69*sin(a*6)+.29*cos(17*a))
    const radius=81+5*sin(t*18)+34*(radial-.5)+12*(splits-.5)+5*(groove-.5)
      +22*(layer-.5)+3.3*sin(t*84+beds)+(fault<.09?2.8:0)
      +lip*(6*courses-5.4*cos(t*50)-8*smooth(0,.06,t))
    const depth=833.6+t*763+(j&&j<rows?
      6.4*sin(4*a+6*t)+2.19*sin(18*a+5*t)+1.5*(noise(u*74+j*.11,v*74)-.5):0)
    const shade=.24+lip*(.23*courses+.141*sin(t*64)+.16*cos(t*194))+.29*layer+.20*groove-.25*(radial-.5)+.095*hash(i%n,j)
      +.115*sin(t*103+beds)+.08*sin(t*205-beds*.62)-.15*(fault<.105?1:0)
    return {a,r:radius,d:depth,c:blend(0x675740,0xf9ecbe,shade)}
  }
  const pt=(c:ReturnType<typeof cell>,y:number,radius=c.r)=>polar(0,y,0,radius,c.a)
  let top=Array.from({length:n},(_,i)=>cell(i,0))
  for(let j=0;j<rows;j++){
    const bottom=Array.from({length:n},(_,i)=>cell(i,j+1))
    for(let i=0;i<n;i++){
      const a=top[i],v=top[(i+1)%n],c=bottom[i],e=bottom[(i+1)%n]
      // A step at the bedding plane and a split down one side of each cell.
      const delta=.57*(a.r-c.r)
      const A=pt(a,a.d),B=pt(v,v.d,a.r),C=pt(e,e.d,c.r+delta),D=pt(c,c.d,c.r+delta)
      const k=.95+.052*cos(a.a+.72)
      b.quad(A,B,C,D,a.c,M.Sand,1.52,k,.92)
      b.quad(B,pt(v,v.d),pt(e,e.d,e.r+.57*(v.r-e.r)),C,a.c,M.Rock,1.67,k*r(.74,.93))
      b.quad(D,C,pt(e,e.d,c.r),pt(c,c.d),a.c,M.Sand,1.9,delta>0?1.08:.81)
      if(r()<.026){
        const g=r()<.025
        b.box(...pt(a,a.d,a.r-.27),r(.63,3.26),r(1.16,3.77),r(1.34,3.52),g?0x809445:tone(a.c,r(.7,1.13)),g?M.Turf:M.Sand,a.a,1.54)
      }
    }
    top=bottom
    if(j%16===15)b.flush()
  }
  for(let i=0;i<223;i++){
    const a=i*tau/223
    const rad=84+r(-1.2,1.7),len=r(13,31)
    const col=blend(0x9a8972,0xe5d5bc,r())
    b.box(...polar(0,835.8,0,rad,a),9.2,5.86,2.97,col,M.Sand,a,1.6)
    b.box(...polar(0,834+len*.5,0,rad-1.2,a),r(2,7),len,r(.81,3.7),tone(col,r(.86,1.07)),M.Sand,a,1.7)
    if(i%5!==1)b.box(...polar(0,836.8,0,rad-3.8,a),4,.63,3.31,tone(col,.76),M.Brick,a,1.9)
  }
  // Narrow ledges follow the bedding planes around the shaft.
  for(let j=0;j<58;j++){
    const a=r(0,tau),k0=floor(a*n/tau),row=floor(r(1,rows-1)),size=r(16,67)
    const lip=r(2.18,6.72)
    for(let i=0;i<size;i++){
      const f=cell((k0+i)%n,row)
      const w=lip*sin(PI*i/size)
      b.box(...pt(f,f.d+w*.36,f.r-w*.47),w+2,r(.56,3.98),r(2,3.8),tone(f.c,r(.8,1.09)),M.Sand,f.a,1.47)
      if(r()<.1)b.box(...pt(f,f.d-w*.18,f.r-w),1.54,.65,1.17,0x828454,M.Turf)
    }
  }
  // A small green observation platform clings to the sunlit wall.
  const x=-18,z=64
  b.beam([x,1241,87],[x,1214,z],3.2,0x8e795b,M.Brick)
  b.disk(x,1211,z,13.2,11,0x9d8668,M.Sand,22,0,1.7)
  b.disk(x,1210,z,13.04,1.5,0x7d9048,M.Turf,22)
  b.disk(x,1209,z,8.5,.76,0xb2a78c,M.Brick,21,4)
  b.disk(x,1209,z,4,1.1,0x717d6f,M.Water)
  for(let i=0;i<10;i++)b.box(...polar(x,1206,z,9.7,i*tau/10),1.45,9,1.72,0x968268,M.Brick)
  for(let i=0;i<11;i++)b.box(x,1209-i*.55,z+10+i*2,4.6,1.85,2.1,0xa69277,M.Brick)
  for(let j=0;j<12;j++){
    const a=j*tau/12
    b.box(...polar(x,1214,z,13.22,a),2.32,r(4,11),3.35,tone(0x6b603f,r(.86,1.04)),M.Rock,a)
    b.beam(polar(x,1203,z,9.8,a),polar(x,1203,z,9.8,a+tau/12),.54,0x6a563a)
  }
}
export function fault(add:Add){
  add('Inverted forest / suspension bridge',23,44,outpost)
  add('Great Fault / fluted shaft',22,55.5,wall)
}

