import {type P, type Rand, PI, abs, blend, cos, fbm, floor, hash, hypot, max, min, polar, random, round, sin, smooth, spline, tau, tone} from '../math'
import {Batch,M} from '../mesh'
import {nearFlight,pose} from '../path'
import type {Add,Animate} from '../world'
import {crown,fall,island,mound,strata} from './nature'

type Cup=[x:number,d:number,z:number,r:number,dry?:number]
const featured:Cup[]=[
  [32,1651,16,27],[-37,1688,40,24],[-34,1715,-49,16],[104,1628,-12,26],
  [48,1740,-23,17],[-2,1749,-77,28],[92,1774,-88,30],
  [85,1840,29,29,1],[-5,1861,11,28,2],[-74,1890,-83,23],[-4,1953,-87,29],
  [-17,1994,-16,33],[56,1961,14,24,1],[-116,1984,29,25],
  [-22,2084,64,23],[6,2098,108,11],[-146,2086,33,21],
  [-121,2158,90,29],[64,2163,49,20],[84,2212,117,26],
  [-125,2238,-56,31],[-24,2177,-144,22],[60,2191,-168,18],[-82,2204,-195,25],[96,2248,-132,26],
  [100,2336,-208,21],[-99,2310,-240,22],[2,2387,-30,25,1],
  [4,1636,-61,23],[96,1918,-124,32],[29,1908,-135,27,1],[2,1926,59,30,2],
]

const trunks:P[][]=[
    [[119,1581,104],[90,1725,62],[112,1800,28],[87,1905,111],[30,2022,157],[73,2173,143],[103,2326,102]],
    [[-155,1612,-116],[-139,1720,-78],[-158,1869,-93],[-138,1999,-73],[-162,2188,-88],[-186,2311,-149]],
    [[-99,1660,98],[-137,1770,64],[-127,1900,89],[-123,2028,131],[-88,2150,169],[-117,2276,114]],
    [[69,1584,-206],[29,1704,-189],[-56,1819,-203],[-44,1971,-151],[-97,2095,-163],[-54,2213,-175],[-67,2385,-214]],
    [[-185,1906,-125],[-180,2020,-94],[-166,2176,-73],[-101,2258,-68],[-31,2343,-84],[-64,2449,-165]],
  ]
const viewSamples=Array.from({length:65},(_,i)=>{
  const [,x,d,z,a,f]=pose(53+i*.5),yaw=a*PI/180,pitch=f*PI/180
  return {x,d,z,u:sin(yaw)*cos(pitch),v:sin(pitch),w:-cos(yaw)*cos(pitch)}
})
function visibility([x,d,z]:P){
  let cost=0
  for(const q of viewSamples){
    const y=d-q.d
    if(y< -14||y>118)continue
    const a=x-q.x,c=z-q.z
    const h=a*q.u+y*q.v+c*q.w
    if(h<0||h>114)continue
    const radial=a*a+y*y+c*c-h*h
    const limit=(.525*h+5)**2
    if(radial<limit)cost+=(1-radial/limit)*(.75-h/188)
  }
  return cost
}
const anchors=trunks.flatMap(path=>Array.from({length:30},(_,i)=>spline(path,i/29)))

function cups(){
  const all=[...featured]
  const r=random(644)
  for(let i=0;i<780;i++){
    const d=r(1588,2370), rad=r(65,399),angle=r(0,tau)
    const x=cos(angle)*rad,z=sin(angle)*rad-min(150,max(0,(d-2050)*.64))
    const size=r(8.4,29)
    if(d>2115&&d<2270&&hypot(x,z)<101+size)continue
    if(d>2210&&z<-125&&abs(x)<51)continue
    if(nearFlight(x,d,z,size*1.33+21,88))continue
    if(all.some(([u,h,v,w])=>abs(h-d)<max(size,w)*1.52 && hypot(u-x,v-z)<size+w+3))continue
    all.push([x,d,z,size,r()<.19?1:0])
  }
  return all
}

// Follow a parabolic trajectory between two bowls. The bright broken strips
// narrow as the water accelerates, then strike the lower pool in a fan of foam.
function pour(b:Batch,from:P,to:P,width:number,seed:number) {
  const rand=random(seed)
  const [x,d,z]=from,dx=to[0]-x,drop=to[1]-d,dz=to[2]-z
  const a=Math.atan2(dz,dx)+PI*.5
  const length=hypot(dx,dz)
  const w=18
  for(let i=0;i<w;i++){
    const point=(u:number,e:number):P=>{
      const angle=tau*e/w
      const size=width*(.67-.26*u)*(.93+.14*hash(e%w,seed))
      const lateral=size*cos(angle)
      const reach=length*u+size*.78*sin(angle)
      return [x+sin(a)*reach+cos(a)*lateral,d+u*u*drop,z-cos(a)*reach+sin(a)*lateral]
    }
    const col=blend(0x61b497,0x94e3bc,rand(.18,.83))
    for(let j=0;j<16;j++){
      const lo=j/16,hi=(j+1)/16
      const p=point(lo,i),q=point(hi,i)
      b.quad(p,point(lo,i+1),point(hi,i+1),q,col,M.Stream)
    }
    const [u,h,v]=point(1,i)
    for(let j=0;j<4;j++){
      const end=polar(u,h-rand(.04,.43),v,rand(.45,2.17),rand()*tau)
      b.box(...end,rand(.39,1.23),rand(.16,.71),rand(.45,1.08),tone(0x9de4c7,rand(.92,1.28)),M.Foam)
    }
  }
}
function vine(b:Batch,r:Rand,p:P,len:number,w:number){
  const [x,d,z]=p
  const side=r(-w*4,w*4)
  b.root([p,[x+side,d+len*.29,z-w],[x-side,d+len*.74,z+w],[x+w,d+len,z-w]],w,.069,0x294635,9,4,M.Bark)
}
function cup(b:Batch,rand:Rand,cup:Cup,detail:number,nth:number,all:Cup[]){
  const [x,d,z,r,dry]=cup
  if(nth>=featured.length&&d>2300){
    // Below the last live cups only dark, root-bound caps remain.
    island(b,rand,x,d,z,r,r*1.57,0x1d2828,0x233e2e,15)
    for(let i=0;i<12;i++){
      const p=polar(x,d-1,z,r*rand(.12,.89),rand()*tau)
      crown(b,rand,...p,r*rand(.09,.28),0x2a4b35,0)
    }
    return
  }
  const n=detail===2?64:detail?23:12
  const moss=blend(0x45753b,0x8eac4d,rand())
  const liquid=blend(0x61b19c,0x83ceb0,rand())
  const body=blend(0x395540,0x52663e,rand())
  const point=(j:number,y:number,scale:number):P=>{
    const a=tau*j/n
    const w=1+.045*sin(a*3+nth)+.026*sin(a*5+nth*1.1)+.036*sin(a*7)+.035*(hash(j%n,nth)-.5)
    return polar(x,d+y,z,r*scale*w,a)
  }
  const lip=(i:number)=>round((sin(i*tau/n*5)+hash(i%n,nth)*2-1.86)*r*.04)*.44
  for(let i=0;i<n;i++){
    const p=point(i,lip(i),1),q=point(i+1,lip(i+1),1)
    const a=point(i,.41,.921),c=point(i+1,.41,.921)
    const lower=point(i,r*.17,.97),end=point(i+1,r*.17,.97)
    const shade=rand(.7,1.09)
    const grass=rand()<.8?moss:blend(moss,body,.36)
    b.quad(p,q,c,a,tone(grass,shade),M.Turf,1)
    b.quad(p,q,end,lower,body,M.Bark,1.5,shade,.69)
    b.quad(lower,end,[x,d+r*.51,z],[x,d+r*.51,z],tone(body,shade*.65),M.Bark,2)
    b.quad(a,c,[x,d+.41,z],[x,d+.41,z],dry?0x668153:liquid,dry?M.Turf:M.Water,r*.29)
    if(detail===2){
      const [u,y,v]=p
      const l=rand(.41,1.67)
      if(rand()<.72)b.box(u,y+.48,v,l,rand(.81,3.3),l,tone(grass,shade),M.Leaf)
      if(rand()<.53)b.box(u,y+2.71,v,1.2,rand(2,8),1.45,tone(body,.83),M.Bark)
      if(rand()<.079)vine(b,rand,p,rand(8,49),rand(.19,.5))
      if(rand()<.145)b.box(u,y-.41,v,.29,rand(.61,1.79),.36,0x85b451,M.Leaf)
    }
  }
  if(dry&&detail>0){
    for(let i=0;i<13;i++){
      const [u,,v]=polar(x,d,z,r*rand(.2,.65),rand(0,tau))
      b.box(u,d+.4,v,rand(2,7),rand(.08,.46),rand(2,6),i%4===2?0x8a7352:0x68824d,M.Turf)
    }
    if(dry===2||nth%11===0){
      for(let j=0;j<6;j++){
        b.disk(x,d-j*.64,z,6.3-j*.43,.94,tone(0x634a33,.91+.12*(j%2)),M.Timber,13,3.1,6.4-.46*j)
      }
      for(let i=0;i<33;i++){
        const a=rand(0,tau)
        b.box(...polar(x,d-rand(.5,3.6),z,5.6,a),rand(4,8),.61,.53,0x826449,M.Bark,a+PI/2+rand(-.4,.4))
      }
      b.blob(x+11,d-.7,z-7,2,2.4,2,0x774879,M.Leaf,.73)
    }
  }
  // Route the stalks towards real trunks. At each candidate depth, reject
  // paths that would grow straight through a lower water surface or the camera.
  const base:P=[x,d+r*.23,z]
  const targets=anchors.filter(([u,y,v])=>y>d+74&&y<d+210&&hypot(x-u,z-v)<184)
    .sort(([u,,v],[a,,c])=>hypot(x-u,z-v)-hypot(x-a,z-c))
  const nearby=all.filter(([u,y,v])=>y>d+7&&y<d+236&&hypot(u-x,v-z)<179)
  const choose=random(nth*85+71)
  let path:P[]=[base],attached=false,score=Infinity
  for(let trial=0;trial<18;trial++){
    const angle=Math.atan2(z+max(0,d-2020)*.35,x)+trial*2.4+choose(-.3,.3)
    const anchor=trial<11?targets[trial]:undefined
    const end=anchor??polar(x,d+choose(118,193),z,choose(40,108),angle)
    const len=end[1]-d
    const a=anchor?Math.atan2(end[2]-z,end[0]-x):angle
    const elbow=polar(x,d+len*.39,z,choose(.16,.79)*r,a+choose(-1.11,1.11))
    const mid=polar(x,d+len*.71,z,hypot(end[0]-x,end[2]-z)*.63,a+choose(-.49,.49))
    const pts=[base,elbow,mid,end]
    let cost=0
    for(let j=1;j<=14;j++){
      const p=spline(pts,j/14)
      if(nearFlight(...p,r*.27+11,16)){ cost+=200;break }
      cost+=visibility(p)*.074
      if(p[1]>2204&&p[1]<2235&&hypot(p[0],p[2])<82)cost+=10
      for(const [u,y,v,w] of nearby){
        if(abs(p[1]-y)<9&&hypot(u-p[0],v-p[2])<w*1.03+r*.26)cost+=1
      }
    }
    if(cost<score){
      score=cost;path=pts;attached=!!anchor
      if(!cost)break
    }
  }
  if(nth===14)path=[base,[9,d+26,52],[53,d+50,60],[107,d+95,107]]
  if(x===100&&d===2336)path=[base,[101,d+21,-215],[118,d+39,-244],[137,d+79,-268]]
  const p1=path[1]
  b.root(path,r*.155,attached?r*.21:.13,0x304938,detail===2?24:10,detail?7:4,M.Bark,nth)
  if(!attached&&detail)vine(b,choose,path[2],choose(11,43),.44)
  if(detail){
    for(let j=0;j<(detail===2?5:2);j++){
      const a=j*tau/5
      const start=polar(x,d+r*.16,z,r*.72,a)
      const mid=polar(x,d+r*.61,z,r*.24,a)
      b.root([start,mid,p1],r*.075,r*.108,0x394e37,7,5,M.Bark,j+29)
    }
  }
  if(nth===0) {
    pour(b,[34,d,-10.5],[43,1740.22,-36],4.36,80)
  }else if(nth===13){
    pour(b,[-97,d,44],[-25,2084.25,55],4.64,89)
  }else if(!dry&&d<2280&&nth!==11&&nth!==15&&rand()<.24){
    const p=point(floor(rand(0,n)),0,.98)
    if(visibility(p)<.1&&!nearFlight(p[0],p[1]+88,p[2],6,119)){
      fall(b,...p,rand(.69,2.13),min(2483-d,rand(95,238)),rand(-.6,.6),0x71c4ac,.01)
    }
  }
}

function giants(b:Batch){
  const r=random(5852)
  strata(b,0,-63,1514,2463,387,431,0x4e6966,0x29373a,101,14,65,4)
  for(let j=0;j<38;j++){
    const a=(j+r(-.26,.26))*tau/38
    const radius=r(196,405)
    const points:P[]=[]
    for(let k=0;k<11;k++){
      const d=1510+93*k
      points.push(polar(0,d,-.166*(d-1550),radius+r(-57,31),a+.22*sin(k*1.41+j)))
    }
    const s=r(7.3,24)
    b.root(points,s,s*1.65,0x31463c,61,10,M.Bark,j)
    for(let k=1;k<10;k+=2){
      const p=points[k],q=points[k+1]
      const mid=polar(p[0],p[1]+17,p[2],r(28,73),a+.84*PI)
      const top=polar(p[0],p[1]-r(26,77),p[2],r(34,104),a+.86*PI)
      // Where a limb would pierce a bowl, bend it into a supporting root
      // and terminate it on the underside of the basin.
      for(const [x,d,z,radius] of featured){
        if(q[1]<d+radius||top[1]>d)continue
        let hit=false
        for(let i=0;i<=18;i++){
          const [u,h,v]=spline([q,mid,top],i/18)
          if(abs(h-d)<7&&hypot(x-u,z-v)<radius+s*.44){hit=true;break}
        }
        if(!hit)continue
        mid[0]=x+(mid[0]-x)*.35
        mid[1]=d+(q[1]-d)*.51
        mid[2]=z+(mid[2]-z)*.35
        top[0]=x;top[1]=d+radius*.34;top[2]=z
        break
      }
      b.root([q,mid,top],s*.51,1.8,0x283f38,10,6,M.Bark,j)
      if(r()<.7)vine(b,r,mid,r(44,165),r(.41,1.5))
    }
  }
  for(let j=0;j<trunks.length;j++){
    const points=trunks[j]
    b.root(points,12,22,0x2b4739,53,13,M.Bark,j)
    for(let k=0;k<4;k++){
      const strand=points.map(([x,d,z],i)=>polar(x,d,z,14,k+1.8*i))
      b.root(strand,5,6.6,blend(0x324b39,0x5d7546,r()),44,7,M.Bark,k+j)
      vine(b,r,strand[1],r(78,241),1.15)
    }
  }
}

function elevation(x:number,z:number){
  const y=fbm(x*.081+8,z*.081)-.5
  const k=smooth(5,47,hypot(x,z))
  return 2219.8+round((y*(2+26*k)+sin(z*.13)*k*2.2-.8*cos(x*.12+z*.24))/.53)*.53
}
function inMeadow(x:number,z:number){
  return hypot(x*.97,z*.86)<65+15*(fbm(.08*x,.08*z)-.5)+4*sin(x*.18)
}
function meadow(b:Batch){
  const r=random(124)
  b.field(-78,-84,130,140,1.2,(x,z,i,j)=>{
    if(!inMeadow(x,z))return
    const c=blend(0x489453,0x82d085,.41*hash(i,j)+.59*fbm(.23*x,.22*z))
    return [elevation(x,z),c,blend(0x304c3d,0x5d8457,hash(i>>2,j>>2)),M.Turf,M.Turf]
  },2232,1.3)
  island(b,r,0,2229,0,61,74,0x38583e,0x5a843c,39)
  b.root([[0,2261,0],[57,2347,20],[131,2415,4]],18,21,0x2b4737,26,10)
  mound(b,-36,2199,77,32,34,18,0x385b37,0x579050,1.01,220)
  b.root([[-43,2203,77],[-97,2225,102],[-173,2186,142]],9,15,0x354e34,27,10)
  for(let i=0;i<35;i++){
    const [x,,z]=polar(-30,2200,73,r(5,33),r(0,tau))
    if(x>-10&&z>45)continue
    crown(b,r,x,2201+((x+28)**2+(z-77)**2)*.013,z,r(1.8,6),0x548940,1)
  }
  // The far cliff holds several staggered cups, catching the long silver falls.
  for(const x of [-152,-87,-45,13,85,107,150]){
    const z=x===13?-132:r(-192,-165),d=r(2073,2119)
    const w=x===13?4.4:r(.92,2.11),span=x===13?259:r(175,248)
    b.box(x,d,z-11,28,4,27,0x4b6b52,M.Rock)
    if(x===85){pour(b,[x,d,z],[99,2336.24,-209],3.9,43);continue}
    const basin=d+span-1.2,size=w*2.54+4
    fall(b,x,d,z,w,span,.18,0x8ccbb4,.004)
    const spill=random(297+x)
    island(b,spill,x,basin,z,size,size*1.84,0x26443d,0x39603c,20)
    b.disk(x,basin-.15,z,size*.76,.11,0x568d82,M.Water,23)
    for(let j=0;j<27;j++){
      const p=polar(x,basin-.35,z,spill(.81,.98)*size,j*tau/27)
      crown(b,spill,...p,spill(.67,1.76),0x376542,0)
    }
  }
  for(let i=0;i<67;i++){
    const x=(i-33)*6.4, v=-214+16*cos(x*.054)+12*fbm(x*.054,42)
    const f=fbm(21,x*.04),height=202+75*f
    const col=blend(0x4c5a58,0x808a7f,f)
    b.box(x,2170,v,r(7,13),height,r(13,32),col,M.Rock,0,1.81)
    for(let j=0;j<5;j++){
      const y=2062+j*50+r(-13,13),z=v+r(9,23),w=r(5,14)
      b.box(x,y,z,w,r(13,52),w,tone(col,r(.69,1.13)),M.Rock,0,1.93)
      if(r()<.41)crown(b,r,x,y-14,z,r(6,17),0x505d40,1)
    }
  }
  strata(b,0,0,2095,2282,255,256,0x758585,0x46565b,147,9,12,55)
}
function flowers(b:Batch){
  const r=random(2543)
  // Two alpha-tested quads per sprig: a tilted star-shaped bloom and its blade.
  // Vary the spacing outside the narrow path skimmed by the camera.
  for(let j=0;j<280;j++){
    const z=-77+.55*j
    for(let i=0;i<280;i++){
      const x=-77+.55*i
      if(!inMeadow(x,z))continue
      const close=abs(x)<18&&abs(z)<57
      const patch=fbm(.088*x+21,.091*z)
      if(hash(i,j)<(close?.08:.39)+.61*(patch-.5))continue
      const u=x+r(-.28,.28),v=z+r(-.28,.28)
      const g=elevation((floor(u/1.2)+.5)*1.2,(floor(v/1.2)+.5)*1.2)
      const d=g-r(.24,.71)
      const s=(close?.341:.421)*r(.64,1.31),l=r(.24,1.1)*s
      const white=tone(0xfffef3,r(.91,1.06))
      const a=r(-1,1),x1=s*cos(a),z1=s*sin(a)
      b.quad([u-x1+z1,d-l,v-z1-x1],[u+x1+z1,d-l,v+z1-x1],
        [u+x1-z1,d+l,v+z1+x1],[u-x1-z1,d+l,v-z1+x1],white,M.Flower,0)
      if(close)b.quad([u-.21,d,v],[u+.21,d,v],[u+.21,g+.17,v],[u-.21,g+.17,v],0x5fb53f,M.Blade,0)
    }
  }
}
function bird(add:Add){
  // An original little dusk-coloured swallow, gliding above the flowers.
  const pose=(side:number):Animate=>(g,t)=>{
    const f=t-74
    g.position.set(3.20+.9*f+3.4*smooth(74,75,t),-2213.32+.34*sin(f*4)+3*smooth(74,75,t),-5-2.13*f)
    g.rotation.set(.05*sin(t*4),.31*f,-.19+.18*sin(f*3)+(side?.56*side*sin(f*16+.25):0),'YXZ')
  }
  add('Meadow / swallow',67,78,b=>{
    b.box(0,0,0,.57,1.13,.53,0x312829,M.Leaf)
    b.box(0,-.24,.24,.41,.57,.24,0xc98d46,M.Stucco)
    b.box(0,-.58,.06,.66,.53,.59,0x26262b,M.Leaf)
    b.box(0,-.57,.42,.24,.15,.21,0xd6a544,M.Metal)
    for(const f of [-1,1]){
      b.box(f*.21,-.61,.37,.091,.088,.07,0xffde82,M.Lamp)
      b.beam([0,.25,0],[f*.23,1.57,-.2],.21,0x292633,M.Slate,.12,1,true)
      b.box(f*.23,1.57,-.2,.22,.19,.11,0xbd8c47)
    }
  },pose(0))
  for(const f of [-1,1])add('Meadow / wing '+f,67,78,b=>{
    for(let j=0;j<6;j++){
      const x=f*(.18+.26*j)
      b.box(x,-.22-.12*sin(j*.6),-.037*j,.34,.22,.93-.115*j,j===3?0x86623d:0x25272d,M.Slate)
      b.box(x,-.068-.12*sin(j*.6),-.17,.26,.24,.7-.087*j,0x3b3632,M.Slate)
    }
  },pose(f))
}

export function goblets(add:Add){
  const all=cups()
  for(let layer=0;layer<5;layer++){
    const low=1500+layer*180
    add('Goblets / tier '+(layer+1),[38,42,46,50,53][layer],[70,78,82,86,88][layer],b=>{
      all.forEach((c,i)=>{
        if(c[1]<low||c[1]>=low+180)return
        const level=i<featured.length?2:hypot(c[0],c[2]+45)<242?1:0
        cup(b,random(9477+i),c,level,i,all)
      })
    })
  }
  add('Goblets / stems',39,88,giants)
  add('Meadow / terrace',54,86,meadow)
  add('Meadow / petals',57,79,flowers)
  bird(add)
}

