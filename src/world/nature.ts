import { type P, type Rand, PI, abs, blend, clamp, cos, fbm, floor, hash, hypot, lerp, max, min, noise, polar, random, round, sin, tau, tone } from '../math'
import { Batch, M } from '../mesh'

// Ring of jointed rock. Each angular cell has its own radius, with horizontal
// ledges where the strata retreat and vertical seams where two ridges meet.
export function strata(b:Batch,x:number,z:number,d1:number,d2:number,r1:number,r2:number,
  light:number,dark:number,n:number,levels:number,relief:number,seed:number,m=M.Rock){
  const roll=random(seed)
  const rad=(i:number,j:number)=>{
    const a=tau*i/n, u=j/levels
    const rib=fbm(19*cos(a)+seed,19*sin(a)+1.7*u)
    const w=fbm(cos(a)*4+seed,u*5+sin(a)*3)
    const waves=noise(cos(a)*33+seed,sin(a)*33+u*6)
    return lerp(r1,r2,u)+relief*((rib-.5)*1.6+1.58*(w-.5)+.44*(waves-.5)+.16*(hash(i%n,j+seed)-.5))
  }
  const h=(i:number,j:number)=>lerp(d1,d2,j/levels)+((j===0||j===levels)?0:
    ((d2-d1)/levels)*.53*(2*noise(6*cos(tau*i/n)+j,4*sin(tau*i/n)+seed)-1))
  for(let i=0;i<n;i++){
    const a=i*tau/n, f=(i+1)*tau/n
    let last=0
    const base=.12+.58*noise(cos(a)*9+seed,sin(a)*9)+.25*roll()
    for(let j=0;j<levels;j++){
      const top=h(i,j),bot=h(i,j+1),t2=h(i+1,j),b2=h(i+1,j+1)
      const r=rad(i,j),rn=rad(i+1,j)
      const lum=clamp(base+.19*sin(j*1.74+2*sin(a*8))+.24*(noise(i*.1,j*.31)-.5)+.15*roll(-1,1)
        -.11*(r-lerp(r1,r2,j/levels))/relief)
      const col=blend(dark,light,lum)
      const A=polar(x,top,z,r,a),B=polar(x,t2,z,r,f),C=polar(x,b2,z,r,f),D=polar(x,bot,z,r,a)
      b.quad(A,B,C,D,col,m,2.3,1-.16*cos(a-.34),.9+.07*sin(j*3))
      b.quad(B,polar(x,t2,z,rn,f),polar(x,b2,z,rn,f),C,col,m,2.3,roll(.52,.83))
      if(j>0) b.quad(A,B,polar(x,t2,z,last,f),polar(x,top,z,last,a),col,m,1.7,last>r?1.16:.54)
      last=r
    }
  }
}

export function fall(b:Batch,x:number,d:number,z:number,width:number,len:number,rot:number,col=0xbde1e9,spread=.04){
  const n=max(1,min(10,round(width*1.1)))
  const u=cos(rot),v=sin(rot)
  function p(w:number,y:number,off:number):P{return [x+w*u-off*v,y,z+w*v+off*u]}
  for(let j=0;j<n;j++){
    const f=j/n-.5,a=width*f,c=width*(f+1.04/n)
    const r=.18*hash(j,floor(x)),l=len*(1-spread*hash(j,floor(z)))
    const color=tone(col,.84+.22*hash(j,floor(d)))
    b.quad(p(a,d,r),p(c,d,r),p(c*1.03,d+l,r),p(a*1.03,d+l,r),color,M.Stream)
    b.quad(p(a,d,r),p(a,d,r-.35),p(a*1.03,d+l,r-.3),p(a*1.03,d+l,r),tone(color,.84),M.Stream)
  }
  if(width>=2){
    for(let i=0;i<width*1.6;i++){
      const [a,y,c]=p(width*(hash(i,12)-.5),d+len*(1-spread*.62),hash(i,38)-.5)
      b.box(a,y,c,width*.27,.4+hash(i,6),width*.2,tone(col,1.19),M.Foam)
    }
  }
}
export function crown(b:Batch,rand:Rand,x:number,d:number,z:number,r:number,col:number,detail=1){
  if(detail===0){
    b.box(x,d,z,r*1.56,r*.96,r*1.56,col,M.Leaf,0,r*.43,61)
    b.box(x+r*.18,d-r*.5,z,r,r*.52,r*1.1,tone(col,1.08),M.Leaf,0,r*.4,61)
    return
  }
  const n=detail===1?5:10
  for(let i=0;i<n;i++){
    const a=i*tau/n,dist=i?rand(.32,.77)*r:0
    const w=rand(.51,1.19)*r,l=rand(.63,1.22)*r
    const y=d+dist*.46+r*rand(-.29,.22)
    const f=tone(col,rand(.77,1.14)*(i?1:1.11))
    b.box(x+cos(a)*dist,y,z+sin(a)*dist,w,r*rand(.49,.96),l,f,M.Leaf,0,max(.4,r*.25))
    if(detail>1){
      b.box(x+cos(a)*dist,y-.47*r,z+sin(a)*dist,w*.71,.32*r,l*.66,tone(f,1.09),M.Leaf,0,max(.4,r*.2))
    }
  }
}
export function tree(b:Batch,rand:Rand,x:number,d:number,z:number,h:number,r:number,col:number,detail=1){
  b.box(x,d-h*.46,z,r*.37,h*.93,r*.36,0x685143,M.Bark,0,max(.75,r*.45),60)
  if(detail>1)for(let i=0;i<3;i++){
    const a=i*tau/3
    b.beam([x,d-h*.47,z],polar(x,d-h*.87,z,r*.69,a),r*.23,0x705541,M.Bark)
  }
  crown(b,rand,x,d-h,z,r,col,detail)
}
export function island(b:Batch,rand:Rand,x:number,d:number,z:number,r:number,h:number,col:number,cap:number,n=20){
  const ribs=Array.from({length:n},()=>rand(.82,1.16))
  const pt=(i:number,y:number,k:number)=>polar(x,d+y,z,ribs[i%n]*r*k,tau*i/n)
  for(let i=0;i<n;i++){
    const a=pt(i,0,1),c=pt(i+1,0,1)
    const shade=rand(.69,1.12)
    b.quad(a,c,[x,d,z],[x,d,z],tone(cap,rand(.92,1.08)),M.Turf,2)
    b.quad(a,c,pt(i+1,.1*h,1),pt(i,.1*h,1),cap,M.Leaf,1.5,.79)
    b.quad(pt(i,.1*h,1),pt(i+1,.1*h,1),pt(i+1,h*.68,.54),pt(i,h*.68,.54),col,M.Rock,2,shade,.64)
    b.quad(pt(i,.68*h,.54),pt(i+1,.68*h,.54),[x,d+h,z],[x,d+h,z],col,M.Rock,2,shade*.55)
    if(rand()<.48){
      const [u,,v]=pt(i,0,.72)
      const len=h*rand(.18,.58)
      b.box(u,d+len*.5+.2,v,r*.28,len,r*.29,tone(col,shade),M.Rock,0,2)
    }
  }
}

export function bareTree(b:Batch,rand:Rand,x:number,d:number,z:number,h:number,col=0x773d32){
  const tip:P=[x+rand(-.24,.24)*h,d-h,z+rand(-.26,.26)*h]
  b.root([[x,d,z],[x-.09*h,d-.4*h,z],[x+.06*h,d-.6*h,z+.05*h],tip],h*.096,.08,col,10,7)
  for(let i=0;i<10;i++){
    const f=rand(.37,.8),a=i*2.38,r=rand(.26,.54)*h
    const from:P=[x+.04*h,d-f*h,z],end=polar(x,d-(f+rand(.11,.45))*h,z,r,a)
    const mid=polar(x,d-(f+.1)*h,z,r*.72,a)
    b.root([from,mid,end],.046*h,.04,tone(col,rand(.88,1.2)),6,5)
    b.beam(mid,polar(x,end[1]-.1*h,z,r*.76,a+.21),.023*h,col,M.Bark)
  }
}

// Terraced oval clump of stone with a stepped grassy crown.
export function mound(b:Batch,x:number,d:number,z:number,rx:number,rz:number,height:number,
                      stone:number,grass:number,step:number,seed:number){
  const nx=Math.ceil(rx/step*1.14),nz=Math.ceil(rz/step*1.14)
  b.field(x-nx*step,z-nz*step,nx*2,nz*2,step,(u,v,i,j)=>{
    const r=hypot((u-x)/rx,(v-z)/rz)
    const f=fbm(u*.16+seed,v*.16)
    if(r>1+(f-.5)*.36)return
    const y=d+round((height*(r**1.65+.26*(f-.5)))/step)*step
    const g=grass && f+.15*noise(i*.6,j*.6)>.41
    return [y,tone(g?grass:stone,.81+.21*hash(i,j)+.2*(f-.5)),g?blend(grass,stone,.55):stone,g?M.Turf:M.Sand,M.Sand]
  },d+height*1.76)
}
export function ringGap(a:number,centre:number){return abs((a-centre+PI+2*tau)%tau-PI)}

