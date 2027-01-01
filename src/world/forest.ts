import {type P,type Rand, PI, blend, fbm, hash, lerp, noise, polar, random, round, sin, spline, tau, tone} from '../math'
import {Batch,M} from '../mesh'
import {nearFlight} from '../path'
import type {Add} from '../world'
import {crown,fall,island,mound,strata,tree} from './nature'

function leaf(r:Rand) {
  return r()<.055?blend(0x999e42,0xb2b754,r()):blend(0x255037,0x7daa42,r()**1.35)
}
function grove(b:Batch,r:Rand,x:number,d:number,z:number,size:number,lush:boolean){
  const deep=blend(0x373e3e,0x8f8061,r())
  const top=blend(0x304f38,0x668045,r())
  const leaves=random(1934+round(x*d+z))
  island(b,r,x,d,z,size,size*r(.87,2.4),deep,top,16)
  const [u,y,v]=polar(x,d+size*.66,z,size*.37,r()*tau)
  b.box(u,y,v,size*.87,size*1.32,size*.82,deep,M.Rock,r(),3)
  for(let i=0;i<(lush?19:10);i++){
    const a=r()*tau,l=size*r(.17,1)
    const [X,,Z]=polar(x,d,z,l,a)
    const radius=r(.16,.4)*size
    const height=r(.26,.74)*size
    if(nearFlight(X,d-height*.45,Z,radius*1.79+2,height*.61+radius+2))continue
    const hue=leaf(r)
    tree(b,r,X,d+.4,Z,height,radius,hue,lush?(i%4?1:2):0)
    // Lighter, smaller tufts on the outer edge of the canopy keep the
    // silhouettes of individual trees visible through the blue haze.
    const count=lush?12:radius>9?5:1
    if(radius<4||d<145)continue
    for(let j=0;j<count;j++){
      const angle=(j+leaves(-.41,.41))*tau/count,s=leaves(.21,.52)*radius
      const [u,y,v]=polar(X,d-height-leaves(-.29,.67)*radius,Z,leaves(.47,1.12)*radius,angle)
      if(nearFlight(u,y,v,s*1.64+1))continue
      b.box(u,y,v,s*1.11,s,s*1.47,blend(hue,leaf(leaves),.32),M.Leaf,0,1.23,61)
      if(j%3===0)b.box(u,y-s*.57,v,s*.84,s*.42,s*.73,tone(hue,1.35),M.Leaf,0,1.1,61)
    }
  }
  for(let i=0;i<11;i++){
    const [u,,v]=polar(x,d,z,size*r(.74,1.05),r()*tau)
    const h=r(.13,.5)*size
    b.box(u,d+h*.5-r(0,3),v,size*.22,h,size*.19,tone(deep,r(.76,1.14)),M.Rock,0,2.3)
    b.box(u,d-2,v,size*.24,1.8,size*.22,tone(top,r(.7,1.16)),M.Turf,0,1.7)
  }
}
function woodedLayer(b:Batch){
  const r=random(3759)
  strata(b,0,0,212,576,228,207,0x998567,0x403f43,157,17,34,79)
  for(let n=0;n<5;n++){
    for(let j=0;j<22;j++){
      const a=(j+r(-.4,.4))*tau/22
      const d=145+n*76+r(0,62)
      const radius=r(143,223)
      const width=r(28,56)
      const [x,,z]=polar(0,d,0,radius,a)
      if(nearFlight(x,d,z,width*1.43+2,width*2+5))continue
      grove(b,r,x,d,z,width,d>212&&n<4&&sin(a)<-.18&&x>-90)
      if(r()<.52) {
        const w=r(1.12,5.2), [u,,v]=polar(x,d,z,width*.99,a+PI)
        b.disk(x,d-.15,z,width*r(.26,.76),0,0x447d77,M.Water,13)
        b.beam([x,d-.21,z],[u,d-.46,v],w,0x7db8b4,M.Water,.27)
        fall(b,u,d-.69,v,w,r(44,154),a+PI/2,0x9ec6cd,.025)
      }
    }
    b.flush()
  }
  // Dark pools catch the long falls, with an irregular gap at the centre.
  for(let i=0;i<14;i++){
    const a=i*tau/14
    const [x,,z]=polar(0,465,0,165,a)
    b.disk(x,470+r(-7,6),z,r(35,68),0,0x285553,M.Water,21)
  }
}
function firstForest(b:Batch){
  const r=random(1317)
  const ledges=[
    [-135,86,120,36],[-164,162,5,63],[101,110,138,37],[126,87,96,41],
    [-84,212,-38,53],[149,178,-169,28],[44,232,-26,29],[-26,222,52,35],
    [44,286,-168,28],[128,293,-161,26],[113,320,-71,28],[20,335,-106,24],
    [79,364,-27,31],[43,368,-151,27],[-42,411,-100,27],[115,385,-72,30],
    [18,455,18,20],[81,448,-118,32],[-81,444,-24,25],[-113,505,-72,35],
    [95,521,-11,24],[74,468,-61,25],[-15,495,81,38],[55,510,65,21],
  ]
  for(const [x,d,z,s] of ledges){
    grove(b,r,x,d,z,s,true)
    const a=Math.atan2(z,x)
    const end=polar(0,d+69,0,211,a)
    const p1:P=[x,d+15,z],p2:P=[lerp(x,end[0],.45),d+85,lerp(z,end[2],.45)]
    if(!nearFlight(...p2,s*1.3))b.root([p1,p2,end],s*.35,s*.5,0x504537,12,8)
  }
  for(let i=0;i<23;i++){
    const a=r(0,tau),l=r(48,127),d=r(230,525)
    const [x,,z]=polar(0,d,0,l,a),s=r(8,19)
    if(!nearFlight(x,d,z,s*1.6+4,s*2.2+8))grove(b,r,x,d,z,s,false)
  }
  // Spires and broken viaduct on the sunlit shelf below the gondola.
  mound(b,-114,51,116,46,38,12,0x837865,0x659c3d,2.3,593)
  for(let i=0;i<8;i++){
    const x=r(-128,-94),z=r(106,138),h=r(14,49)
    b.box(x,54-h/2,z,6,h,7,0xa3997b,M.Brick)
    b.box(x,55-h,z,4,5,5,0x8f8b74,M.Brick)
    for(let j=0;j<3;j++)b.box(x+2.65,52-h+j*6,z,1,3,2,0x443d38)
  }
  for(let j=0;j<8;j++) b.box(-86-j*6,52-j*.67,109+j*3,6.6,2,6.6,0x968d70,M.Brick)
}
function terraces(b:Batch){
  const r=random(173)
  // The upper ledges catch several falls. Narrow streams rejoin into curtains
  // at their lower lips, giving the plunging camera a second sense of scale.
  const rivulet=random(4359)
  for(const [x,d,z,w] of [[-54,44,-202,5.5],[18,37,-187,2.6],[102,39,-166,7.4],[154,33,-113,5.5],[205,71,-45,3.5]]){
    const a=Math.atan2(z,x)
    for(let i=0;i<7;i++){
      const p=polar(x,d+5+i*1.35,z,1.7+i*10,a)
      b.box(...p,22,12+i*2,13+i*3,0x857866,M.Rock,a,2.46)
      b.box(p[0],d-.4,p[2],20,1.48,w+3,0x9ac4c5,M.Water,a)
      for(const side of [-1,1]){
        const u=polar(p[0],d-2,p[2],w*.5+4.6,a+side*PI*.5)
        b.box(...u,14,5.1,7.3,0x66874f,M.Turf,a)
        crown(b,rivulet,u[0],d-6,u[2],rivulet(1,4.2),leaf(rivulet),1)
      }
    }
    const [u,,v]=polar(x,d,z,-8.4,a)
    fall(b,u,d-1,v,w,207,a+PI/2,0xbde1e4)
    for(let i=0;i<4;i++){
      const p=polar(u,d,v,rivulet(-2.3,2.3),a)
      fall(b,p[0],d,p[2],rivulet(.38,1.75),rivulet(173,257),a+PI/2,0x9fbcc8)
    }
  }
  const thicket=random(7351)
  for(const [x,d,z,s] of [
    [88,366,-109,12],[66,392,-119,14],[59,385,-68,9],[52,426,-78,11],
    [-17,417,-109,14],[3,473,-113,10],[-12,508,-96,11],[-46,536,-94,13],
    [-62,547,-145,19],[-92,540,-45,11],[-70,588,-45,13],[-7,586,53,12],
  ]){
    if(nearFlight(x,d,z,s*1.52+3,s*2.5))continue
    grove(b,thicket,x,d,z,s,true)
  }
  // A tree-tall cascade and a landing pool flank the mouth of the inverted forest.
  const x=6,z=-46
  island(b,r,x,520,z+23,19,49,0x826a50,0x719044,24)
  b.box(x,519,z+19,24,2,21,0x6c9d99,M.Water)
  b.disk(x,517,z+28,17,0,0x6cacab,M.Water)
  for(const s of [-1,1]){
    for(let i=0;i<10;i++){
      const xx=x+s*r(12.5,22),zz=z+r(-4,29)+(s<0?17:3),h=r(9,42)
      b.box(xx,516+h*.5,zz,r(4,8),h,r(6,10),0x9d8965,M.Sand,0,1.75)
      tree(b,r,xx,516,zz,r(3,9),r(2,4.1),leaf(r))
    }
  }
  // The falls slide down a stepped sloping escarpment into a plunge pool.
  // The streams converge in the direction of the basin as they accelerate.
  const stream=random(1092)
  for(let i=0;i<24;i++){
    const u=x+i-12
    const foam=stream(.94,1.08)
    const lip=(f:number,s:number):P=>[u+s+5*f,518+67*f,z-1-f*27.5+1.77*sin(PI*f)+(noise(i+s,f*1.19)-.5)*1.1-(u+s-x)*.68]
    const edge=(s:number):P=>[u+s,517.94,z+8.8]
    b.quad(edge(0),edge(1.01),lip(0,1.01),lip(0,0),tone(0x8dc6cc,foam),M.Water)
    const mid=lip(.5,0)
    b.quad(lip(0,0),lip(0,1.04),[mid[0]+1,mid[1],mid[2]+1],[mid[0],mid[1],mid[2]+1],0x81b6bb,M.Stream)
    for(let j=0;j<6;j++){
      const f=j/6,g=(j+1)/6
      b.quad(lip(f,0),lip(f,1.015),lip(g,1.015),lip(g,0),tone(0xc1e3ec,stream(.94,1.08)),M.Stream)
      if(i%5===2&&j>1&&i>17){
        const [a,d,v]=lip(f,0)
        b.box(a,d+6,v+9.5,6.7,14.3,8.5,tone(0x92836b,stream(.77,1.19)),M.Sand,0,1.48)
      }
    }
    const [a,d,v]=lip(.99,0)
    for(let j=0;j<6;j++)b.box(a+stream(-.81,.8),d+stream(-1,1),v+stream(-3.1,1.7),1.13,stream(.3,1.16),1.48,0xccf1f0,M.Foam)
  }
  for(const side of [-1,1])for(let j=0;j<27;j++){
    const f=stream(),y=518+67*f
    const u=x+5*f+side*stream(14.3,19.4)
    if(side<0&&f>.15)continue
    b.box(u,y+3,z-f*27.5+(side<0?23:7),stream(3.6,7.4),stream(4,23),stream(4,12),tone(0xb59d73,stream(.77,1.21)),M.Sand,0,1.76)
    crown(b,stream,u,y-3,z-f*27.5+(side<0?19:3),stream(1,4.3),leaf(stream),1)
  }
  island(b,r,x+5,585,z-29,22,24,0x686051,0x708e49)
  b.disk(x+5,584.5,z-29,16,0,0x78b5b6,M.Water,19)
  for(let i=0;i<18;i++){
    const p=polar(x+5,584,z-29,18,i*tau/18)
    crown(b,r,...p,r(1.5,3),leaf(r),1)
  }
  b.root([[8,601,-81],[30,622,-111],[85,665,-146]],7,16,0x4c3838,19,9)
  for(let i=0;i<5;i++){
    const a=i*tau/5
    if(i>2)continue
    b.cable([polar(x,515,z+16,12,a),polar(x,540,z-6,18,a),polar(x+4,579,z-30,22,a)],.24,0x487443,M.Leaf)
  }
  const shoots=random(8934)
  // Closest scalloped canopies are built on a finer voxel grid.
  for(const [u,y,v,radius] of [
    [63,275,-138,14],[88,293,-86,16],[32,313,-117,15],
    [36,365,-61,14],[-1,394,-95,15],[64,407,-108,20],
    [-27,431,-89,16],[-55,480,-32,13],[-21,501,-101,13],[-76,524,-50,17],
    [-71,559,62,16],[-88,549,-19,21],
    [29,472,-143,19],[8,467,-128,14],[-80,497,-96,22],[-74,549,-81,18],[32,533,30,16],
    [88,244,-149,14],[123,282,-114,17],[38,268,-103,15],[78,315,-146,14],[7,348,-127,18],
  ]){
    if(nearFlight(u,y,v,radius*1.32+2,radius+5)) continue
    const stem:P[]=[[u,y,v],[u+4,y+46,v-3],[u*1.68,y+71,v*1.46]]
    b.root(stem,radius*.24,radius*.45,0x514333,12,8)
    for(let j=0;j<13;j++){
      const t=shoots(.14,.86),p=spline(stem,t)
      const tip=polar(p[0],p[1]-shoots(5,13),p[2],radius*shoots(.37,1.15),shoots()*tau)
      const mid=polar((p[0]+tip[0])*.5,p[1]+2,(p[2]+tip[2])*.5,2,shoots()*tau)
      if(nearFlight(...tip,10)||nearFlight(...mid,5))continue
      b.root([p,mid,tip],radius*.11,.38,0x574636,7,5)
      const s=radius*shoots(.16,.39)
      const c=blend(0x2f5e43,0x97ad4c,shoots())
      crown(b,shoots,...tip,s,c,1)
      for(let k=0;k<4;k++){
        const sample=polar(tip[0],tip[1]+shoots(-s,s)*.42,tip[2],s*.78,k*PI/2)
        crown(b,shoots,...sample,s*.51,tone(c,shoots(.76,1.28)),0)
      }
    }
    for(let j=0;j<6;j++){
      const p=polar(u,y+r(-4,6),v,radius*r(.12,.78),tau*j/6)
      b.blob(...p,radius*r(.45,.78),radius*r(.38,.7),radius*r(.53,.72),blend(0x33653f,0x99b856,r()),M.Leaf,1.12,.43)
    }
  }
}
function inverted(b:Batch) {
  const r=random(5812)
  strata(b,0,0,560,843,226,264,0x574450,0x291f33,105,9,37,64)
  // Pink moss on an uneven lip. The dark roots are suspended from the terraces above.
  const N=176
  for(let j=0;j<N;j++){
    const a=j*tau/N,e=(j+1)*tau/N
    for(let i=0;i<15;i++){
      function pt(f:number,k:number):P{
        const radius=81+15*k
        const p=polar(0,0,0,radius,f)
        p[1]=834+round((fbm(.022*p[0],.022*p[2])-.5)*k*4)
        return p
      }
      const p=pt(a,i)
      const q=noise(.036*p[0],.036*p[2])
      const c=blend(0x654764,0xd6949d,q*.73+.2*hash(i,j>>2))
      b.quad(p,pt(e,i),pt(e,i+1),pt(a,i+1),c,M.Turf,2)
      if(i>1&&r()<.09)b.box(...p,6,r(3,8),5,tone(c,.74),M.Leaf,a,2)
    }
  }
  for(let i=0;i<45;i++){
    const a=(i+r(-.36,.36))*tau/45
    const radius=r(100,216),start=r(430,532)
    const size=r(7,20)
    const p=polar(0,start,0,radius+21,a)
    const q=polar(0,start+116,0,radius+r(-32,27),a+r(-.42,.42))
    const v=polar(0,715,0,radius+r(-24,30),a+r(-.37,.37))
    const end=polar(0,r(728,839),0,radius,a+r(-.23,.23))
    if([p,q,v,end].some(pt=>nearFlight(...pt,size*1.8+24,70)))continue
    const col=blend(0x332434,0x684448,r())
    b.root([p,q,v,end],size,size*.61,col,32,12,M.Bark,i)
    const [x,d,z]=end
    island(b,r,x,d,z,size*1.41,size*1.27,0x44363a,0x394635,12)
    for(let j=0;j<6;j++){
      const e=j*tau/6
      const tip=polar(x,d+r(-3,15),z,size*r(1.3,2.7),e)
      crown(b,r,...polar(x,d,z,size*1.32,e),size*.63,blend(0x22362f,0x466346,r()),1)
      b.root([[x,d-25,z],polar(x,d-2,z,size,e),tip],size*.21,.5,col,8,5)
      b.cable([tip,[tip[0]+3,d+21,tip[2]+2],[tip[0]-4,d+35,tip[2]+3]],r(.12,.54),0x3a302f,M.Bark,7)
    }
    if(i%4===1){
      const [u,,w]=polar(0,832,0,radius,r(0,tau))
      b.root([[u,841,w],[u-3,816,w+1],[u+6,785,w+9],[u-8,735,w-1]],1,3,0xd594b6,14,7,M.Stucco)
    }
  }
}
function giantRoots(b:Batch){
  const r=random(10003)
  const paths:P[][]=[
    [[100,430,-35],[68,573,-71],[40,644,-57],[57,734,-31],[47,803,-24]],
    [[-152,444,-83],[-117,561,-78],[-53,644,-48],[-86,725,-29],[-66,803,-19]],
    [[32,477,-92],[56,558,-34],[2,638,-17],[2,702,-47],[-11,790,-37]],
    [[68,465,92],[28,602,43],[46,665,33],[107,767,36],[141,839,12]],
    [[-196,443,27],[-138,551,63],[-131,680,103],[-101,789,85],[-143,830,45]],
    [[-90,501,-31],[-86,590,8],[-118,657,35],[-130,752,-30],[-192,843,-7]],
  ]
  const tendrils=random(9304)
  for(let i=0;i<paths.length;i++){
    const path=paths[i],rad=i===2?13:15
    b.root(path,rad,rad*.78,0x50313c,53,17,M.Bark,i)
    for(let j=0;j<7;j++){
      const branch=path.map(([x,d,z],k)=>polar(x,d,z,rad*.89,j*tau/7+k*.79))
      b.root(branch,rad*.33,rad*.23,blend(0x2d232f,0x765153,r()),47,6,M.Bark,i*7+j)
      if(j<4){
        const p=branch[1+j%3]
        for(let t=0;t<4;t++)crown(b,r,...polar(...p,4,t*tau/4),r(2.1,5.4),0x36533b,1)
      }
    }
    // Cover sheltered creases in the bark with green moss. Split thinner
    // side roots away from the trunk and return them to it downstream.
    for(let j=0;j<34;j++){
      const u=tendrils(.05,.86),a=tendrils(0,tau)
      const p=polar(...spline(path,u),rad*.79,a)
      const q=polar(...spline(path,u+.056),rad*tendrils(.98,1.74),a+.18)
      const s=polar(...spline(path,u+.12),rad*.59,a+.49)
      if([p,q,s].some(v=>nearFlight(...v,13)))continue
      b.root([p,q,s],tendrils(.8,2.8),.74,blend(0x3a2935,0x694552,tendrils()),14,5,M.Bark,j)
      if(j%3!==1)continue
      for(let k=0;k<6;k++){
        const pt=polar(q[0],q[1]+tendrils(-4.4,3),q[2],tendrils(1,6),k*tau/6)
        crown(b,tendrils,...pt,tendrils(1.5,4.1),blend(0x1c382d,0x47705a,tendrils()),1)
      }
      b.cable([q,[q[0]+1,q[1]+8,q[2]+3],[q[0]-2,q[1]+tendrils(14,36),q[2]+3]],.27,0x364735,M.Leaf,11)
    }
    if(i===2)continue
    const [x,d,z]=path[4]
    island(b,r,x,d,z,16,12,0x463439,0x383b30,25)
    for(let j=0;j<19;j++){
      const a=tau*j/19
      const f=polar(x,d+1,z,r(12,18),a)
      crown(b,r,...f,r(2.7,5.3),blend(0x20352d,0x466142,r()),1)
      b.root([polar(x,d-20,z,10,a),f,polar(x,d+r(7,17),z,12,a)],1.5,.2,0x3a2934,8,5)
    }
  }
}
export function forest(add:Add){
  add('Edge / groves',0,33,woodedLayer)
  add('Edge / plateaus',0,32,firstForest)
  add('Edge / cascades',0,34,terraces)
  add('Inverted forest / vaulted ceiling',14,41.9,inverted)
  add('Inverted forest / roots',17,42,giantRoots)
}

