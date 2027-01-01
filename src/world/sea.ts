import {type P, type Rand, PI, abs, along, atan2, blend, cos, floor, hypot, lerp, max, min, polar, random, round, sin, smooth, spline, tau, tone} from '../math'
import {Batch,M} from '../mesh'
import {nearFlight,pose} from '../path'
import type {Add} from '../world'
import {crown,island,mound,ringGap,strata} from './nature'

function undergrowth(b:Batch){
  const r=random(849)
  const islands=[
    [46,2423,-250,47,73],[134,2424,-124,33,59],[-61,2421,-65,42,61],
    [17,2426,-393,71,103],[-151,2378,-312,59,91],[193,2433,-286,60,125],
  ]
  for(let i=0;i<32;i++){
    const [x,d,z]=polar(0,r(2370,2450),-172,r(182,329),r(0,tau))
    islands.push([x,d,z,r(16,46),r(52,110)])
  }
  for(const [x,d,z,rad,h] of islands){
    island(b,r,x,d,z,rad,h,0x1a2225,0x244433,18)
    if(rad<32)continue
    mound(b,x,d-rad*.28,z,rad,rad*.92,rad*.22,0x293737,0x234b34,rad/16,floor(x))
    for(let i=0;i<17;i++){
      const p=polar(x,d-rad*.15,z,r(2,.85*rad),r(0,tau))
      crown(b,r,...p,r(1,6),i%3?0x1b3b30:0x344842,0)
      if(i%3===2)for(let j=0;j<6;j++){
        b.box(...polar(p[0],p[1]-3.2,p[2],r(.3,2.8),r(0,tau)),.61,.37,.59,0x95b4c4,M.Foam)
      }
    }
    const a=r(0,tau)
    const tip=polar(x,d-211,z,rad*.9,a)
    const height=polar(x,d-106,z,rad*1.26,a+.93)
    b.root([[x,d,z],polar(x,d-41,z,rad*.56,a),height,tip],rad*.37,rad*.12,0x1d342e,23,8)
    // Taper the last living branches into sprays of leaves and hanging moss.
    const canopy=random(floor(733+x*67+z))
    for(let j=0;j<15;j++){
      const p=along(height,tip,canopy(.53,1.03))
      const q=polar(tip[0],tip[1]+canopy(-19,28),tip[2],rad*canopy(.11,.67),j*2.4)
      if(nearFlight(...q,rad*.6+8,37))continue
      b.root([p,along(p,q,.68),q],rad*.064,.31,0x25372a,6,4,M.Bark,j)
      crown(b,canopy,...q,rad*canopy(.08,.29),blend(0x163928,0x476436,canopy()),1)
      if(j%4===0)b.cable([q,[q[0]+2,q[1]+13,q[2]-2],[q[0],q[1]+32,q[2]+2]],.41,0x33553b,M.Leaf)
    }
  }
  // The last roots taper off into a hanging lattice above the frost.
  const limbs:P[][]=[
    [[42,2418,-219],[52,2436,-186],[29,2451,-130],[-39,2416,-66]],
    [[121,2421,-157],[75,2463,-169],[46,2439,-191],[45,2420,-236]],
    [[-38,2427,-71],[-4,2366,-125],[44,2281,-80],[83,2261,-130]],
    [[-6,2431,-393],[-41,2405,-281],[-102,2325,-228],[-147,2277,-181]],
  ]
  for(const path of limbs){
    b.root(path,3.7,1.34,0x1a3028,48,9)
    for(let i=0;i<26;i++){
      const p=spline(path,r())
      const q=polar(p[0],p[1]+r(1,24),p[2],r(2,9),r(0,tau))
      b.root([p,along(p,q,.4),q],r(.6,1.72),.11,0x1a322c,7,5)
      crown(b,r,...p,r(1.1,2.4),0x244131,1)
      if(i%2===1)crown(b,r,...q,r(.7,2),0x243b32,0)
    }
  }
  const bank=random(9198)
  for(const [x,d,z,w] of [[97,2404,-264,19],[31,2368,-282,23],[79,2410,-115,14],[-33,2399,-253,27],[181,2385,-215,29]]){
    island(b,bank,x,d,z,w,w*2.38,0x1b292a,0x29482f,17)
    for(let j=0;j<23;j++){
      const p=polar(x,d-1,z,w*bank(.14,1),j*2.4)
      crown(b,bank,...p,bank(1.5,5.1),blend(0x173c34,0x335637,bank()),1)
      const v=polar(p[0],d+bank(12,34),p[2],2.4,j*2.2)
      b.cable([p,along(p,v,.31),v],.36,0x1d3a27,M.Bark)
    }
  }
  b.root([[32,2368,-282],[20,2384,-256],[53,2408,-247],[98,2406,-264]],5.5,3.6,0x18372c,27,9,M.Bark)
}

function frost(b:Batch){
  const r=random(832),rime=random(3052)
  // A double spine of hanging ice. Stagger the points along the curved ridge,
  // then grow hooked ribs both above and below its chipped, stepped cap.
  function ridge(path:P[],w:number,h:number,n:number,fine:boolean){
    b.root(path,w,w*.69,0x9cabb8,n*2,9,M.Ice,7)
    for(let i=0;i<=n;i++){
      const f=i/n,p=spline(path,f),prev=spline(path,f-.012),after=spline(path,f+.012)
      const a=atan2(after[2]-prev[2],after[0]-prev[0])
      const size=w*r(.77,1.43)
      const drop=max(5,min(p[0]>16&&p[2]<-240?2571-p[1]:135,h*(.23+.64*(.5+.5*sin(8*PI*f+.6))+.26*r())))
      if(nearFlight(...p,size+6,drop))continue
      b.box(p[0],p[1]+drop*.24,p[2],w*1.1,drop*.57,size*1.36,blend(0x637186,0x98a8b7,r()),M.Ice,a,1.67)
      b.disk(p[0],p[1]+drop*.35,p[2],size*.87,drop*.67,0x869ab0,M.Ice,6,0,.35,1.67,a)
      const top=polar(p[0],round(p[1]-size*.51),p[2],r(0,w*.61),a+PI*.5)
      b.box(...top,w*1.44,size*.54,size,0xc5cbd4,M.Ice,a,1.29)
      if(fine){
        for(let j=0;j<6;j++){
          const q=polar(...top,r(0,size*.76),r(0,tau))
          b.box(...q,r(.74,2.4),r(1.3,4.4),r(1.12,3.8),blend(0x93a9bd,0xd9dedf,r()),M.Ice,0,.94)
        }
      }
      if(fine)for(let j=0;j<13;j++){
        const off=rime(-1,1)*size
        const [x,,z]=polar(...p,off,a+PI*.5)
        const h=drop*rime(.12,.69)*(1.-.52*abs(off)/size)
        const d=p[1]-size*rime(.13,.52)
        const width=rime(.4,2.3)
        if(!nearFlight(x,d+h*.5,z,width+1,h*.51+1.7)){
          const c=blend(0x647884,0xc7d8da,rime())
          b.box(x,d+h*.5,z,width,h,width,c,M.Ice,a,1.28)
          b.disk(x,d+h,z,width*.63,rime(.86,7),c,M.Ice,5,0,.16)
        }
      }
      if(i%3!==2)continue
      const angle=a+(i%2?.5:-.5)*PI
      const span=w*r(2.4,5.2)
      const hook=polar(p[0],p[1]-span*r(.24,.91),p[2],span,angle)
      const tip=polar(p[0],p[1]-span*r(.95,1.49),p[2],span*.87,angle-.25)
      const mid=polar(p[0],p[1]-span*.08,p[2],span*.63,angle+.11)
      if(![mid,hook,tip].some(q=>nearFlight(...q,12,20))){
        b.root([p,mid,hook,tip],size*.64,.29,0xc0cfda,13,7,M.Ice,i)
        if(i%2===0)b.root([mid,along(mid,hook,.29),polar(mid[0],mid[1]-span*.57,mid[2],span*.18,angle-.37)],size*.31,.12,0xa3bbcd,6,5,M.Ice)
      }
    }
  }
  ridge([[-100,2524,-280],[-72,2528,-199],[-31,2527,-171],[-9,2532,-178],[25,2547,-206],[30,2562,-288]],5.4,28,62,true)
  ridge([[35,2557,-294],[22,2505,-273],[-56,2513,-289],[-127,2521,-295],[-191,2508,-263]],8.7,68,39,true)
  ridge([[-74,2520,-219],[-65,2541,-269],[-86,2544,-294],[-85,2539,-344]],8.6,36,31,true)
  ridge([[-36,2588,-116],[-22,2599,-78],[6,2598,-62],[72,2587,-47],[88,2552,-24]],8.1,43,31,true)
  ridge([[-192,2542,-162],[-167,2546,-231],[-201,2558,-292],[-217,2559,-375]],11,44,29,true)
  ridge([[-89,2524,-89],[-65,2526,-122],[-40,2538,-119],[-32,2547,-139]],6.3,29,24,true)
  ridge([[-208,2572,-99],[-165,2566,-131],[-139,2570,-162],[-156,2582,-229]],10.1,69,23,true)
  ridge([[-147,2529,-265],[-96,2542,-253],[-67,2531,-231],[-71,2514,-285]],8.4,62,23,true)
  for(let i=0;i<17;i++){
    const a=i*tau/17
    if(sin(a)<-.16)continue
    const path=Array.from({length:6},(_,j)=>polar(0,r(2465,2541),-308,r(293,440),a+j*.091))
    ridge(path,r(6,17),r(50,119),20,false)
  }
}

const Z=-470
function seaFloor(b:Batch){
  const r=random(444)
  // No floor beneath the central whirlpool. The camera follows the submersible
  // straight through the one water surface into a separate, light-absorbing volume.
  b.disk(0,2671.5,Z,1350,0,0x32294c,M.Sea,128,69,1350,25)
  strata(b,0,Z,2330,2676,523,587,0x3e435e,0x1e2033,123,12,67,195)
  for(let i=0;i<100;i++){
    const a=i*tau/100
    const [x,,z]=polar(0,0,Z,r(314,566),a)
    const h=r(29,278)
    if(i%7===0){
      if(z<-235)b.box(x,2544,z,.88,255,.88,0x4b407e,M.Stream)
      continue
    }
    if(ringGap(a,PI*.5)<.71)continue
    const top=r(3,24),foot=r(37,95)
    if(z<-350||x>89||x< -255)b.disk(x,2670-h,z,top,h+2,0x36324b,M.Rock,8,0,foot,3.7)
  }
}
function crownDisk(b:Batch){
  b.disk(0,2380,Z,123,190,0x342654,M.Sea,128,0,119,6)
  b.disk(0,2569,Z,119.5,1.25,0xba89ff,M.Lamp,144)
  b.disk(0,2570.21,Z,118.8,1.2,0x775fb9,M.Metal,144)
  b.disk(0,2571.3,Z,113,.6,0x8b77b8,M.Metal,144)
  for(let i=0;i<20;i++){
    const a=(i+.5)*tau/20
    const [x,,z]=polar(0,0,Z,111,a)
    b.box(x,2606,z,.41,72,.38,0x473965,M.Lamp,a)
    b.box(x,2606,z,.11,72,.44,0x695383,M.Lamp,a)
    for(const d of [2572,2639]){
      b.disk(x,d,z,1.54,2.3,0x605680,M.Brick,14)
      b.disk(x,d-.13,z,1.53,.19,0x81709c,M.Lamp,14)
    }
  }
  // Narrow core and matching emitter over the back of the inner harbour.
  b.disk(0,2571,-510,1.22,69,0xfef3ff,M.Lamp,24)
  b.disk(0,2639,-510,3.3,1.1,0xffeeff,M.Lamp,32)
  b.disk(0,2640,-510,3,8.2,0x5f5592,M.Metal,32,0,5)
  b.disk(0,2645,-510,5,.71,0xefe9ff,M.Lamp,32)
  b.disk(0,2647,-510,5.4,16,0xa397ce,M.Brick,40,0,6.8)
}

function bastion(b:Batch,x:number,d:number,z:number,r:number,h:number,style:number,col:number){
  const n=style===0?8:16
  b.disk(x,d-h,z,r,h,col,M.Brick,n,0,r+.5,1.74)
  for(const [y,s,k] of [[.67,1.15,.4],[.12,1.14,.59],[.02,1.15,.36]]){
    b.disk(x,d-h+h*y,z,r*s,k,0x9b99c3,M.Slate,n)
  }
  b.disk(x,d-h-.31,z,r*1.23,.43,0xc1c0df,M.Stucco,n)
  b.disk(x,d-h-.38,z,r*.88,.15,0x5d5881,M.Tile,n)
  if(style===1){
    b.disk(x,d-h-1.61,z,r*.64,1.32,col,M.Brick,n)
    b.disk(x,d-h-2.2,z,r*.85,.63,0xaea8da,M.Slate,n)
    b.disk(x,d-h-4,z,.08,1.86,0x665f94,M.Slate,n,0,r*.81)
  }else{
    for(let j=0;j<8;j++){
      const a=j*PI/4
      b.box(...polar(x,d-h-.63,z,r*.98,a),.48,.83,r*.46,0xaba8da,M.Brick,a)
    }
  }
}
function townhouse(b:Batch,r:Rand,a:number,radius:number,w:number,l:number,h:number,d:number){
  const [x,,z]=polar(0,0,Z,radius,a)
  const p=(u:number,y:number,v:number):P=>[x+u*cos(a)-v*sin(a),d-h+y,z+u*sin(a)+v*cos(a)]
  const c=blend(0x7770a1,0xb4b3d4,r())
  // Radial axis is local X. Terrace roofs, recessed windows and stepped cornices.
  b.box(x,d-h/2,z,w,h,l,c,M.Brick,a,1.69,61)
  b.box(...p(0,.18,0),w+.45,.69,l+.44,tone(c,1.19),M.Slate,a,1.2,61)
  const style=floor(r(0,6))
  if(style<2){
    for(let j=0;j<4;j++)b.box(...p(0,-.23-j*.36,0),w*(1-j*.23),.44,l+.09,tone(c,1.17-j*.048),M.Slate,a,1.42,61)
  }else{
    b.box(...p(0,-.16,0),w-.56,.13,l-.67,tone(c,style===3?.84:1.04),M.Tile,a,1.45,1)
    const y=r(.59,3.34)
    b.box(...p(.2,-y*.5,-l*.21),w*.57,y,l*.28,tone(c,.97),M.Brick,a,1.43,61)
    b.box(...p(.2,-y,-l*.21),w*.64,.29,l*.31,tone(c,1.23),M.Slate,a,1.39,61)
  }
  if(sin(a)<-.3||radius<56||sin(a)>.36){
    const f=sin(a)<0?-1:1, n=max(1,floor(l/1.91))
    for(let i=0;i<n;i++){
      const v=l*((i+.5)/n-.5)
      for(let j=0;j<2;j++){
        const y=1.84+3.35*j
        if(y+1>h)continue
        b.box(...p(f*(w*.5+.035),y,v),.16,1.62,.72,0x332e57,M.Metal,a,1.2,12)
      }
    }
  }
  if(style===4&&h>9){
    const offset=min(w*.38,1.7)
    b.box(...p(offset,-1.2,2),1.12,3.32,1.15,tone(c,.94),M.Brick,a)
    b.box(...p(offset,-3,2),1.42,.52,1.44,c,M.Slate,a)
  }
}
function fortress(b:Batch){
  const r=random(7781)
  // Sloped citadel and bull-nosed breakwaters.
  b.disk(0,2642,Z,113,32,0x635d91,M.Brick,144,105,125,2.4)
  b.disk(0,2641.1,Z,114.13,1.4,0xa4a1d9,M.Stucco,144,104,114,1.3)
  b.disk(0,2640,Z,112.5,1.5,0xc2c0e4,M.Brick,144,109)
  b.disk(0,2653,Z,118.1,1.6,0x6a6498,M.Slate,144,114)
  b.disk(0,2665,Z,123.6,2.61,0x504878,M.Brick,144,117,124)
  b.disk(0,2669,Z,126,3.1,0x655a97,M.Slate,144,115)
  for(let i=0;i<48;i++){
    const a=(i+.07)*tau/48
    const [x,,z]=polar(0,0,Z,119,a)
    b.box(x,2664,z,9.7,18,2.3,0x676196,M.Brick,a,2)
    if(i%6===1){
      b.box(...polar(0,2666,Z,125,a),16,11,19,0x5a5384,M.Brick,a,1.2)
      for(let j=0;j<3;j++){
        b.box(...polar(0,2659-j*.76,Z,125,a),19-3*j,.94,25-5*j,0x534c82,M.Slate,a,1.17)
      }
      for(let j=-2;j<3;j++){
        const [u,,v]=polar(0,2667,Z,134,a)
        b.box(u-sin(a)*j*4,2668,v+cos(a)*j*4,.45,5.8,2.67,0x292242,M.Metal,a)
      }
    }
  }
  b.disk(0,2653,Z,107,23,0x918bbf,M.Tile,132,79,110,1.48)
  b.disk(0,2659,Z,82,18,0x766da5,M.Tile,128,58,82,1.37)
  b.disk(0,2665,Z,65,9,0x9d92c6,M.Brick,128,41,65,1.53)
  for(const [R,n,w,d] of [[99,65,8,2653],[88,51,9,2653],[75,49,8,2659],[66,38,8,2659],[55,34,9,2665],[46,30,6.68,2665]]){
    for(let i=0;i<n;i++){
      const a=(i+.127)*tau/n
      if(ringGap(a,PI/2)*R<6.1||ringGap(a,1.5*PI)*R<6.2)continue
      const l=tau*R/n*r(.7,1.05)
      const h=r(6.35,16.1)
      if(i%8===0){
        const [x,,z]=polar(0,d,Z,R,a)
        bastion(b,x,d,z,w*.46,h+3,i%3,0x8b83ae)
      }else townhouse(b,r,a,R+r(-.78,.78),w*r(.82,1.13),l,h,d)
    }
  }
  for(let i=0;i<9;i++){
    const a=PI*.5+i*tau/9
    const u=polar(0,2650,Z,102,a), v=polar(0,2662,Z,43,a)
    b.beam(u,v,5.3,0xb9b2d7,M.Tile,1.54)
    for(const f of [-1,1]){
      const p=polar(0,2664,Z,54,a+.103*f)
      bastion(b,...p,3.2,16.3,0,0x827ba7)
      const e=polar(0,2664,Z,85,a+.063*f)
      bastion(b,...e,3.5,23.5,1,0x77729e)
      if(!i){
        for(let j=0;j<29;j++){
          const [x,d,z]=along(u,v,j/28)
          b.box(x+f*2.76,d-.36,z,.49,.85,2.37,0xb3acd6,M.Brick,a)
        }
      }
    }
  }
  // Arcades form the retaining wall of the inner pool.
  b.disk(0,2659,Z,45.5,13,0xa59ec9,M.Brick,128,40)
  b.disk(0,2666,Z,42,6,0x7873a4,M.Brick,128,38.5)
  for(let i=0;i<76;i++){
    const a=i*tau/76
    b.box(...polar(0,2662.48,Z,39.83,a),.36,4.57,1.97,0x393459,M.Metal,a)
    b.box(...polar(0,2660.17,Z,39.8,a),.38,1,1.31,0x383456,M.Metal,a)
    b.box(...polar(0,2662.81,Z,39.73,a+.037),.79,6.94,.55,0xbebada,M.Brick,a)
    if(i%4===1)b.box(...polar(0,2658.64,Z,40.34,a),1.8,.88,1.6,0xaaa3cf,M.Brick,a)
  }
  for(let j=0;j<4;j++)b.disk(0,2665.6+.57*j,Z,40.1-.49*j,.68,j%2?0xe9e5f9:0x9189b8,M.Slate,128,39.39-.49*j)
}

function harbour(b:Batch){
  b.disk(0,2670,Z,48,0,0x484080,M.Eddy,128,0,48,6)
  b.disk(0,2668.38,Z,11.85,1.54,0xa6a3d0,M.Tile,96,10.65,11.85,1.02)
  // The walkway snakes between the gate and an inspection ring. Its last
  // section is picked apart into the same small pale slabs as the breakwater.
  const path:P[]=[[0,2666,-431],[7,2667,-438],[12,2668.3,-446],[10,2668.35,-450],[-1,2668.35,-455],[0,2668.35,-459]]
  let p=path[0]
  for(let i=1;i<=69;i++){
    const q=spline(path,i/69)
    const a=atan2(q[2]-p[2],q[0]-p[0])
    const l=hypot(q[0]-p[0],q[2]-p[2])
    b.box(...along(p,q,.5),l+.38,.46,2.26,0xbdb7db,M.Tile,a,1.5)
    if(i%15===0)b.disk(q[0],q[1]+.2,q[2],1.01,4,0x776a91,M.Brick,12)
    p=q
  }
  b.disk(0,2668.04,-459,2.75,1.8,0xa4a1bc,M.Tile,16)
  b.box(0,2668.38,-462,3.52,.74,6.78,0xa5a2c9,M.Brick,0,1.32)
  for(const f of [-1,1])for(const z of [-461,-464]){
    b.box(f*1.1,2667.981,z,.38,.097,.52,0x3f3c61,M.Metal)
  }
}

function bathysphere(b:Batch){
  // Dual of a twice-subdivided icosahedron. Each raised five/six-sided
  // ceramic plate meets its neighbours over a recessed, dark gasket.
  const phi=(1+Math.sqrt(5))*.5
  const vec=(x:number,d:number,z:number):P=>{
    const l=hypot(x,d,z)
    return [x/l,d/l,z/l]
  }
  const mul=(p:P,k:number):P=>[p[0]*k,p[1]*k,p[2]*k]
  const v:P[]=[]
  for(const a of [-1,1])for(const f of [-1,1]){
    v.push(vec(0,f,a*phi),vec(f,a*phi,0),vec(a*phi,0,f))
  }
  let tris:number[][]=[]
  const ans=(i:number,j:number)=>hypot(...v[i].map((x,k)=>x-v[j][k]))<1.06
  for(let i=0;i<12;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++)
    if(ans(i,j)&&ans(j,k)&&ans(i,k))tris.push([i,j,k])
  for(let step=0;step<2;step++){
    const edges=new Map<number,number>()
    const split=(i:number,j:number)=>{
      const k=min(i,j)*10000+max(i,j)
      if(!edges.has(k))edges.set(k,v.push(vec(...along(v[i],v[j],.5)))-1)
      return edges.get(k)!
    }
    tris=tris.flatMap(([a,c,d])=>{
      const i=split(a,c),j=split(c,d),k=split(d,a)
      return [[a,i,k],[c,j,i],[d,k,j],[i,j,k]]
    })
  }
  const cells:P[][]=v.map(()=>[])
  for(const ids of tris){
    const [a,c,d]=ids.map(i=>v[i])
    const vertex=vec(...along(along(a,c,.5),d,1/3))
    for(const id of ids)cells[id].push(vertex)
  }
  const r=random(5209), R=4.55
  cells.forEach((points,i)=>{
    const p=v[i]
    if(p[2]>.925)return
    // Orthonormal tangent frame around the axis of this plate.
    const u:P=abs(p[1])<.94?vec(p[2],0,-p[0]):vec(p[1],-p[0],0)
    const w:P=[p[1]*u[2]-p[2]*u[1],p[2]*u[0]-p[0]*u[2],p[0]*u[1]-p[1]*u[0]]
    const ang=([x,y,z]:P)=>atan2(x*w[0]+y*w[1]+z*w[2],x*u[0]+y*u[1]+z*u[2])
    points.sort((a,b)=>ang(a)-ang(b))
    const shade=.79-.12*p[1]-.074*p[0]+.067*p[2]
    const color=tone(0xd7eeec,r(.95,1.06)*shade)
    const edge=(a:P)=>mul(vec(...along(p,a,.951)),R)
    for(let j=0;j<points.length;j++){
      const a=points[j],q=points[(j+1)%points.length]
      b.quad(mul(a,R-.11),mul(q,R-.11),mul(p,R-.11),mul(p,R-.11),0x393444,M.Metal)
      b.quad(edge(a),edge(q),mul(p,R+.025),mul(p,R+.025),color,M.Stucco,1.56)
      b.quad(edge(a),edge(q),mul(q,R-.12),mul(a,R-.12),0x5a6072,M.Metal)
    }
  })
  // Concentric pressure seals on the local +Z axis.
  const hoop=(z:number,z1:number,outer:number,inner:number,c:number,m=M.Metal,n=64)=>{
    const pt=(i:number,f:number,d:number):P=>[cos(tau*i/n)*f,sin(tau*i/n)*f,d]
    for(let i=0;i<n;i++){
      const shade=m===M.Eye?1:.88-.13*sin((i+.5)*tau/n)
      b.quad(pt(i,outer,z),pt(i+1,outer,z),pt(i+1,inner,z1),pt(i,inner,z1),c,m,.94,shade)
    }
  }
  hoop(3.02,3.47,3.37,3.29,0x42435e)
  hoop(3.46,3.55,3.31,3.08,0xabb7cc)
  hoop(3.53,3.7,3.13,2.97,0x393046)
  hoop(3.67,4.19,2.99,2.65,0x9a534a,M.Stucco)
  hoop(4.18,4.37,2.67,2.22,0x904033)
  hoop(4.36,4.46,2.26,2.11,0x413245)
  hoop(4.45,4.93,2.15,1.93,0xd7dfdc)
  hoop(4.92,5.04,1.94,1.63,0xcfe6ed)
  hoop(5.02,5.15,1.65,1.61,0x292438)
  hoop(5.14,5.17,1.64,1.34,0x433b57)
  hoop(5.16,5.34,1.37,1.26,0x24b9aa,M.Eye)
  hoop(5.33,5.45,1.27,1.06,0x39e3c6,M.Eye)
  hoop(5.44,5.55,1.07,.83,0x28bca2,M.Eye)
  hoop(5.54,5.6,.845,0,0x237d75,M.Eye)
  for(let i=0;i<20;i++){
    const a=i*tau/20
    b.box(1.824*cos(a),1.824*sin(a),5.004,.091,.108,.092,0x35383e,M.Metal)
    if(i%2===0)b.box(2.75*cos(a),2.75*sin(a),4.04,.149,.14,.135,0x382332,M.Metal)
  }
}

export function sea(add:Add){
  add('Sea / last islands',53,91,undergrowth)
  add('Sea / rime',65,97,frost)
  add('Sea / violet lake',72,104.8,seaFloor)
  add('Ido / concentric citadel',74,104.8,fortress)
  add('light:Ido / suspended disc',78,104.8,crownDisk)
  add('Ido / vortex',83,104.7,harbour)
  add('Pod / bathysphere',87,105.4,bathysphere,(g,t)=>{
    const d=lerp(2664.55+.25*sin(t*2),pose(t)[2],smooth(97.84,99.88,t))
      +1.05*smooth(99.64,100.06,t)-1.05*smooth(100.07,100.68,t)-1.17*smooth(103,104,t)+37*smooth(104.42,105.77,t)
    const yaw=.21-.47*smooth(95,98,t)+1.60*smooth(98.43,100.09,t)-1.46*smooth(100.35,102.16,t)+.22*smooth(102.18,104,t)
    g.position.set(0,-d,Z)
    g.rotation.set(-.126+.262*smooth(98,100,t)-.101*smooth(100.18,101.79,t)+.28*smooth(102.46,104,t),yaw,.046*sin(t*1.26),'YXZ')
  })
}

