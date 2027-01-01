import { type P, type Rand, PI, abs, blend, cos, fbm, floor, hypot, max, noise, polar, random, round, sin, tau, tone } from '../math'
import { Batch, M } from '../mesh'
import type { Add } from '../world'
import { fall, strata, tree, crown } from './nature'

const roofColors=[0xb36a51,0x97503c,0xc28263,0x8f5749,0xaa7257,0x955948,0x765349,0x874d3c,0xa46149,0x54656a]
const wood=0x54382a,timber=0x785039,chalk=0xeadcc2

// Timber frame with stepped clay shingles, chimneys, dormers and lit windows.
// Distant houses use a four-plane roof, sharing the same footprint and pitch.
function house(b:Batch,r:Rand,x:number,d:number,z:number,w:number,h:number,l:number,a:number,detail:number){
  const c=cos(a),s=sin(a)
  const roof=roofColors[floor(r()*roofColors.length)],wall=tone(chalk,r(.76,1.06))
  const pt=(u:number,y:number,v:number):P=>[x+c*u-s*v,d-y,z+s*u+c*v]
  const part=(u:number,y:number,v:number,W:number,H:number,L:number,col:number,m=M.Timber,mask=63)=>
    b.box(...pt(u,y,v),W,H,L,col,m,a,1.3,mask)
  part(0,h/2,0,w,h,l,wall,M.Stucco,60)
  const e=w*.58,ridge=w*.38+.4
  if(detail>=2){
    const steps=Math.ceil(w*.65)
    for(let k=0;k<steps;k++){
      const rise=ridge/steps, width=2*e*(1-k/steps)
      part(0,h+rise*(k+.28),0,width,rise*1.05,l+.9,tone(roof,.95+k*.025),M.Tile,61)
      if(width>2.3)part(0,h+rise*(k+.3),0,width-1.4,rise*1.05,l+.94,wall,M.Stucco,20)
    }
    part(0,h+ridge,0,.48,.57,l+1.1,wood)
  }else{
    for(const j of [-1,1]){
      b.quad(pt(j*e,h-.3,-l*.57),pt(j*e,h-.3,l*.57),pt(0,h+ridge,l*.57),pt(0,h+ridge,-l*.57),roof,M.Tile,1.3,j>0?1:.75)
      b.quad(pt(-e,h-.31,j*l*.5),pt(e,h-.31,j*l*.5),pt(0,h+ridge,j*l*.5),pt(0,h+ridge,j*l*.5),wall,M.Stucco,1.1,.85)
    }
  }
  if(detail||r()<.34){
    part(w*.28,h+ridge*.6,l*.3,.94,ridge+.6,.93,0x866456,M.Brick,61)
    if(detail>1)part(w*.28,h+ridge*1.1+.36,l*.3,1.18,.37,1.13,0x4e423b,M.Brick)
  }
  if(!detail)return
  const floors=max(1,round(h/3.6))
  for(let j=1;j<=floors;j++){
    const y=(j-.53)*h/floors
    part(0,j*h/floors-.25,0,w+.25,.45,l+.23,wood,M.Timber,60)
    for(const k of [-1,1]){
      if(detail>=2)for(const f of [-1,1]){
        part(k*w*.49,y+.1,f*l*.49,.5,h/floors,.52,wood,M.Bark)
        part(k*w*.5,y,f*l*.25,.15,1.73,1.3,r()<.14?0xe5aa56:0x303039,M.Metal)
        part(k*(w*.5+.16),y-.96,f*l*.25,.48,.2,1.62,timber)
        part(f*w*.23,y,k*l*.5,1.24,1.58,.18,0x423633,M.Metal)
        part(f*w*.23,y,k*(l*.5+.11),.16,1.62,.21,0x9e7951)
      }
      else part(k*w*.5,y,0,.18,1.68,1.48,0x413835,M.Metal)
    }
  }
  if(detail>1){
    part(0,1.4,l*.5,1.75,2.83,.36,wood)
    for(const k of [-1,1]){
      part(k*w*.51,h*.5,0,.36,h,.36,wood,M.Bark)
      b.beam(pt(k*w*.52,h-2.42,0),pt(k*w*.52,h-.36,l*.45),.28,wood)
      b.beam(pt(k*w*.52,h-2.42,0),pt(k*w*.52,h-.36,-l*.45),.28,wood)
    }
  }
}

function spire(b:Batch,x:number,d:number,z:number,r:number,h:number,tile:number){
  b.disk(x,d-h,z,r,h,chalk,M.Brick,10,0,r*1.14)
  for(const y of [.25,.66,.94,1]){
    b.disk(x,d-h*y,z,r*1.16,1,wood,M.Timber,10)
    for(let j=0;j<10;j++){
      const a=(j+.5)*tau/10
      b.box(...polar(x,d-h*y+2.45,z,r*1.035,a),r*.2,2,r*.26,0x382b32,M.Metal,a)
    }
  }
  for(let i=0;i<9;i++)b.disk(x,d-h-i*r*.26,z,r*(1.18-i*.126),r*.29,tone(tile,.98+.05*(i%2)),M.Tile,10)
  b.box(x,d-h-2.61*r,z,.27,1.85*r,.27,wood)
  b.box(x+1.1,d-h-3.16*r,z,2.35,1.1,.1,0xc73f23,M.Timber)
}
const cartRoad=(s:number)=>391+7*cos(s*.054)+4*sin(s*.094)-s*s/1010
const streets=(a:number)=>5.2*sin(11*a)+2.7*sin(26*a)+2.3*sin(43*a)+5.2*sin(5*a)
function terrain(b:Batch){
  const rand=random(1629)
  // Meadow, radial tracks and tangled concentric streets.
  const radii=[273,287,294,306,309,320,334,338,349,366,373,404,438,480,525,559]
  const N=320
  for(let i=0;i<N;i++){
    const a=i*tau/N,c=(i+1)*tau/N
    for(let j=0;j<radii.length-1;j++){
      const pt=(f:number,k:number):P=>{
        const radius=radii[k]+(k>0&&k<10?streets(f):0)
        return polar(0,k>10?-(k-10)*1.5:0,0,radius,f)
      }
      const col=blend(0x436739,0x94ad59,noise(31*cos(a),31*sin(a)+j*.79))
      const street=j===3||j===6||j===9||i%21===5
      b.quad(pt(a,j),pt(c,j),pt(c,j+1),pt(a,j+1),street?0xc1ad84:col,street?M.Cobble:M.Turf,2.3)
    }
    const r=rand(268,280)
    if(abs(cos(a))>.044||sin(a)<0)b.box(...polar(0,5,0,r+6,a),12,13,7.4,rand()<.42?0x9a9681:0x708749,M.Rock,a,2,61)
  }
  // Eroded limestone ridges. Two frequency bands control the silhouette and buttresses.
  for(let i=0;i<385;i++){
    const a=i*tau/385
    const r=510+37*sin(4*a)+23*sin(a*11)
    const m=fbm(8*cos(a),8*sin(a))
    const ht=(44+96*m+rand(-6,9)+15*cos(17*a)+6*sin(45*a))*(.93+.09*cos(4*a))*(.055+.945*(1-max(0,sin(a))**2.2))
    const base=blend(0x918575,0xdaba95,rand())
    for(let k=0;k<5;k++){
      const rad=r+(k-2)*31+rand(-9,9),hh=round(ht*[.16,.47,1,.82,.41][k]*rand(.82,1.1))
      const cap=blend(base,0x7f9849,k===0?.58:rand(0,.27))
      b.box(...polar(0,6-hh*.5,0,rad,a),42,hh+16,rand(14,25),tone(base,rand(.87,1.1)),M.Sand,a,3,61)
      b.box(...polar(0,-hh-2,0,rad,a),41,2,18,cap,M.Turf,a,3,61)
    }
    for(let k=0;k<3;k++){
      const len=ht*rand(.55,1.14),body=r+rand(-34,26)
      b.box(...polar(0,-len*.5,0,body,a),rand(9,24),len,rand(7,14),tone(base,rand(.83,1.1)),M.Sand,a,3,61)
    }
    if(i%27===15) spire(b,...polar(0,-ht,0,r,a),3,12,0x5e5153)
  }
  // Small offset fingers of rock catch the light on the inner slopes.
  for(let i=0;i<335;i++){
    const a=i*tau/335
    const foot=448+31*sin(4*a)+22*sin(a*11)+rand(-8,15)
    const h=(25+61*fbm(8*cos(a),8*sin(a))+17*cos(17*a)+rand(-9,9))*(1-.86*max(0,sin(a))**8)
    for(let j=0;j<5;j++){
      const y=-h*(.11+.18*j)
      const rad=foot+11*j
      const color=blend(0x8a7b67,0xe2c19d,rand(.24,.91))
      b.box(...polar(0,y*.5,0,rad,a),rand(15,27),-y+5,rand(6,15),color,M.Sand,a,2.2,61)
      if(rand()<.51)b.box(...polar(0,y-1,0,rad,a),19,2.6,10,0x919253,M.Turf,a,2,61)
    }
  }
  // Grassy spurs descend in irregular steps from the windward peaks.
  const upland=random(1379)
  for(let i=0;i<490;i++){
    const a=tau*i/490
    const r=510+37*sin(4*a)+23*sin(a*11)
    const h=(32+108*fbm(8*cos(a),8*sin(a))+14*cos(17*a))*(1-.91*max(0,sin(a))**6)
    const green=fbm(11*cos(a)+6,9*sin(a))
    const end=green>.39?6:3
    for(let k=0;k<end;k++){
      const w=upland(13.6,26.1)
      const radius=r-103+14.7*k+upland(-7,7)
      const ht=2.4+h*(.076+.124*k)*(.42+.99*green)+upland(-2.7,1.23)
      const shade=blend(0x405e38,0x859d49,upland())
      b.box(...polar(0,2-ht*.5,0,radius,a),w,ht+4,10.3,blend(0x8e7d5d,0xcac6a1,green*.86),M.Sand,a,2.7,60)
      b.box(...polar(0,-ht+.15,0,radius,a),w+.16,1.64,10.66,shade,M.Turf,a,2.23,61)
      if(upland()<.44)tree(b,upland,...polar(0,-ht,0,radius+upland(-6,4),a),upland(4.3,11),upland(2.4,5.8),shade,0)
    }
  }
  for(let i=0;i<3050;i++){
    const a=rand(0,tau),radius=rand(349,478)
    if(abs(cos(a)*radius)<64&&sin(a)>.6)continue
    if(abs(cos(a)*radius)<203&&abs(sin(a)*radius-cartRoad(cos(a)*radius)-2)<10)continue
    const p=polar(0,-3.5,0,radius,a)
    tree(b,rand,...p,rand(4,13),rand(1.8,5.5),blend(0x284e36,0x7e9a42,rand()),0)
  }
}
function city(b:Batch){
  const rand=random(2824)
  for(const R of [289,299,315,326,344,357,381]){
    const n=floor(R*tau/10.6)
    for(let i=0;i<n;i++){
      const a=(i+rand(-.32,.32))*tau/n, radius=R+streets(a)+rand(-2.4,2.4)
      const [x,,z]=polar(0,0,0,radius,a)
      if(x>-142&&x<38&&z>235 || abs(x)<97&&z>350 || rand()<(R>355?.61:.182))continue
      if(rand()<.073){tree(b,rand,x,0,z,rand(6,14),rand(2,5),0x567a3a,1);continue}
      const detail=z>150&&abs(x)<175?1:0
      house(b,rand,x,0,z,rand(5.6,9.4),rand(5.3,13),rand(7,10.8),a+rand(-.22,.22),detail)
    }
    b.flush()
  }
  for(let i=0;i<25;i++){
    const a=i*tau/25
    if(abs(cos(a))<.41&&sin(a)>.7)continue
    spire(b,...polar(0,0,0,rand(285,342),a),rand(2,4.3),rand(16,27),0x9c4937)
  }
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    house(b,rand,57+12*j,0,299+14*i,12,20+10*(1-abs(i-1)),12,.02,1)
  }
  spire(b,55,0,289,7,40,0x7a3835)
  spire(b,84,0,297,6,32,0x8d4030)
  spire(b,78,0,329,8,42,0x9b4835)
  for(let j=0;j<7;j++){
    for(const k of [-1,1]){
      house(b,rand,k*rand(11,13),.15,287+11*j,rand(8,11),rand(7.4,15.2),rand(9,12),rand(-.09,.09),2)
      if(k<0||j<2||j>4)house(b,rand,k*26,.15,287+11*j,rand(9,14),rand(9,17),12,rand(-.23,.23),2)
      if(k<0)house(b,rand,-39,.2,286+11*j,10,rand(6,13),12,.36,1)
    }
  }
  for(let j=0;j<75;j++){
    const x=rand(-107,-49),z=rand(285,350)
    if((x+113)**2+(z-293)**2<425)continue
    tree(b,rand,x,0,z,rand(4,13),rand(1.7,5.3),blend(0x395928,0x829744,rand()),1)
  }
  const fields=random(4982)
  for(let i=0;i<213;i++){
    const a=fields(0,tau),rad=fields(383,446)
    const [x,d,z]=polar(0,-1,0,rad,a)
    if(z>200&&(abs(x)<33||abs(z-cartRoad(x)-2)<11))continue
    house(b,fields,x,d,z,fields(7.2,10.3),fields(4.4,10.6),fields(8,13),a+fields(-.43,.6),0)
  }
  // Follow a meandering cart track beyond the last row of stalls.
  for(let i=0;i<57;i++){
    const x=i*6.6-183
    const z=cartRoad
    const h=-2.26
    b.quad([x,h,z(x)],[x,h,z(x)+5],[x+6.6,h,z(x+6.6)+5],[x+6.6,h,z(x+6.6)],0xd3b785,M.Cobble,2)
    const place=fields(-1,1)
    if(place<.35)house(b,fields,x,h*.43,z(x)+fields(12,24),fields(6,10),fields(5,12),fields(8,12),fields(-.28,.28),1)
    else tree(b,fields,x,h*.62,z(x)+fields(9,14),fields(6,13),fields(2,5),blend(0x294b32,0x6a9244,fields()),1)
    if(abs(x)<75){
      for(let j=0;j<4;j++) tree(b,fields,x,0,z(x)-fields(9,21),fields(4,10),fields(1.5,3.76),blend(0x34502d,0x7f9e43,fields()),0)
    }
  }
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const x=-105+i*11+fields(-1,1),z=308+j*13+fields(-2,2)
    if(i+j===2||i+j===5)continue
    house(b,fields,x,0,z,fields(7,10),fields(7,14),fields(9,12),fields(-.44,.44),1)
  }
  // An outlying timber district clings to the opposite lip.
  for(let j=0;j<24;j++){
    const a=-1.21+j*.014
    const [x,,z]=polar(0,0,0,rand(235,258),a)
    b.box(x,3,z,21,6,14,0x574238,M.Timber,a)
    b.beam([x,5,z],polar(0,48,0,287,a),2.9,wood)
    house(b,rand,x,.2,z,rand(6,9),rand(6,14),9,a,1)
  }
}

function market(b:Batch){
  const rand=random(14)
  b.box(0,.21,314,14,.58,99,0x837663,M.Cobble,0,2.66)
  b.box(0,.92,273,16,2.1,26,0xb4a37f,M.Brick,0,1.9)
  b.box(0,-.15,274,7.1,.18,29,0x837e6c,M.Cobble,0,2.34)
  for(const side of [-1,1]){
    for(let i=0;i<13;i++){
      b.box(side*4.36,-.74,261+i*2,1.65,1.36,1.98,0xc9b995,M.Brick,0,1.8)
      b.box(side*4.36,-1.47,261+i*2,1.84,.3,1.97,0xdfcdae,M.Sand)
      if(i%3===0)b.box(side*4.36,-1.84,261+i*2,1.84,.5,1.73,0xc7b89e,M.Brick)
      for(let j=0;j<3;j++){
        const x=side*rand(3.1,3.65),z=260+i*2+rand(0,2),d=rand(-1.35,-.62)
        b.box(x,(d-.2)/2,z,.1,-d-.2,.1,0x45763d,M.Turf)
        b.box(x,d,z,.27,.27,.27,j?0xfff9dc:0xd4da77,M.Stucco)
      }
    }
    for(let i=0;i<7;i++){
      const z=291+i*5.25
      b.box(side*5.1,-1.01,z,2.25,1.89,4.83,timber,M.Timber,0,1.4)
      b.box(side*5.1,-2.07,z,2.5,.25,5,tone(timber,1.24),M.Timber)
      for(const e of [-1,1]){
        b.box(side*4,-2.11,z+e*2.28,.22,4.21,.22,wood,M.Bark)
        b.box(side*4.7,-3.53,z+e*2.26,.23,2.06,.24,timber,M.Timber)
        b.beam([side*3.8,-3.21,z+e*2.28],[side*5.31,-5.32,z+e*2.28],.2,wood)
      }
      const color=[0xb43e2a,0x428677,0xb45a31,0xa03221][floor(rand(0,4))]
      for(let j=0;j<7;j++){
        const f=tone(color,j%2===0?1:.78)
        b.beam([side*3.33,-4.02,z-2.13+j*.71],[side*7.8,-5.83,z-2.13+j*.71],.738,f,M.Stucco,.18)
        b.box(side*3.33,-3.77,z-2.13+j*.71,.24,j%2?.49:.64,.7,f,M.Stucco)
      }
      for(let j=0;j<12;j++){
        const fruit=[0xb8251c,0xe08427,0x9da52d,0xd9bd70][(i+floor(j/6))%4]
        b.box(side*rand(4,5),-2.34,z+rand(-2,2),.38,rand(.31,.67),.43,fruit,M.Leaf,rand())
      }
      b.box(side*3.35,-3.05,z-1.69,.38,.48,.38,(i+side)%3?0xef9946:0x985230,M.Lamp)
      for(const u of [-1,1])b.box(side*3.35,-3.05+u*.34,z-1.69,.61,.15,.58,wood)
      if(i%2===0){
        for(let j=0;j<4;j++){
          b.box(side*3.76,-3.33,z+j*.31,.26,rand(.53,1.06),.27,0xb22f26,M.Timber)
        }
        const x=side*3.41
        b.disk(x,-1.5,z+1.4,.63,1.5,0xa06639,M.Bark,10)
        for(const y of [-1.44,-.47])b.disk(x,y,z+1.4,.69,.16,0x443836,M.Metal,10)
      }
    }
  }
  // The last vendor still has a few scarlet bundles under a reed awning.
  for(const side of [-1,1]){
    b.box(side*2.99,-.64,320.1,1.03,1.31,2.42,0x79422e,M.Timber)
    b.box(side*2.81,-1.36,320.1,.93,.12,2.5,0x984438,M.Stucco)
    for(let k=0;k<6;k++){
      const z=318.93+k*.384
      b.beam([side*4,-3.83,z],[side*2.31,-3.42,z],.41,k%2?0x8c2917:0xa63825,M.Stucco,.18)
      b.box(side*2.39,-3.15,z,.15,.55,.41,k%2?0x81281b:0xa66c30,M.Stucco)
      b.box(side*2.73,-1.74,z,.56,.56,.38,0xa32922,M.Timber)
      b.box(side*2.71,-2.03,z,.3,.11,.23,0xe3a741,M.Stucco)
    }
    b.box(side*2.49,-2.18,321,.14,2.63,.15,wood)
    b.box(side*2.23,-2.11,321.31,.38,.51,.35,0xffaf57,M.Lamp)
    for(const k of [-1,1])b.box(side*2.23,-2.11+k*.27,321.31,.42,.09,.38,wood)
    for(let j=0;j<47;j++){
      const z=rand(260,285),x=side*rand(2.48,3.48)
      crown(b,rand,x,-.24,z,rand(.14,.52),blend(0x345c31,0x7b9738,rand()),0)
      if(j%4===3)b.box(x,-.54,z,.18,.19,.22,0xffffe3,M.Stucco)
    }
  }
  // Hand-painted fruit crates, drying herbs, baskets and hanging red peppers.
  const wares=random(182)
  for(let j=0;j<6;j++){
    const side=j%3===0?1:-1
    const z=321.52-j*3.65,x=side*wares(2.4,3.2)
    const h=wares(.59,1.23)
    b.box(x,-h*.5,z,1.12,h,1.02,0x75472a,M.Timber)
    for(const f of [-1,1]){
      b.box(x,-h-.1,z+f*.51,1.23,.37,.13,0xb9844a,M.Timber)
      b.box(x+f*.54,-h-.09,z,.13,.33,1.03,0x996536,M.Timber)
    }
    for(let i=0;i<22;i++){
      const y=-h-wares(.06,.39),size=wares(.16,.31)
      b.box(x+wares(-.44,.44),y,z+wares(-.4,.4),size,size,size,
        tone([0xe68323,0xa52c1b,0x909738][j%3],wares(.79,1.21)),M.Turf,wares())
    }
  }
  for(let j=0;j<6;j++){
    const x=-2.89+j*.195,z=321.07+wares(-.13,.13)
    b.box(x,-3.64,z,.039,.93,.049,0xbf9d72,M.Timber)
    for(let i=0;i<5;i++)
      b.box(x+wares(-.063,.063),-3.18+i*.137,z+wares(-.09,.09),.13,.24,.13,tone(0xc92b20,wares(.61,1.27)),M.Stucco,wares())
  }
  for(let i=0;i<14;i++){
    const h=wares(.33,1.16)
    const z=wares(320.7,321.3),x=wares(2.29,3.19)
    b.box(x,-3.18-h*.5,z,.056,h,.061,0x513d20,M.Bark)
    crown(b,wares,x,-3.17-h,z,wares(.16,.38),blend(0x355c2a,0x8aa140,wares()),0)
  }
  // A tunnel with staggered ashlar and a voussoir arch on each side.
  for(const f of [-1,1]){
    b.box(f*5.89,-5.6,328,4.44,11.34,13.5,0x807360,M.Brick,0,2.64)
    b.box(f*3.75,-2.23,328,.59,4.52,13.45,0x827460,M.Brick,0,2.4)
    for(const z of [322,326,330,334]){
      b.box(f*3.68,-2.36,z,.73,4.78,1.04,0x9d8d76,M.Brick,0,2.1)
      b.box(f*3.63,-4.54,z,.89,.52,1.37,0xa08e70,M.Sand,0,1.85)
      b.box(f*3.63,-.54,z,.86,1.14,1.38,0x56554a,M.Brick)
      b.box(f*3.55,-6.44,z,.52,3.6,.6,wood)
    }
  }
  for(let j=0;j<15;j++){
    const a=PI*j/15,e=PI*(j+1)/15
    const pt=(r:number,f:number,z:number):P=>[r*cos(f),-4.4-r*sin(f),z]
    b.quad(pt(3.5,a,321.27),pt(3.5,e,321.27),pt(3.5,e,334.79),pt(3.5,a,334.79),tone(0x584e45,rand(.67,.89)),M.Brick,2.35)
    for(const z of [321.22,325.32,330.6,334.84]){
      b.beam(pt(3.48,a,z),pt(3.48,e,z),.82,tone(0x8c7f6b,rand(.73,1.09)),M.Sand,.69,1,true)
      b.quad(pt(3.5,a,z),pt(3.5,e,z),pt(8.93,e,z),pt(8.93,a,z),0x7c7061,M.Brick,2.7)
    }
  }
  b.box(0,-9.41,328,16,2.67,13.4,0x655342,M.Timber)
  for(let k=0;k<5;k++) b.box(0,-10.93-k*.72,328,18.5-k*3.35,.75,14.8,0x8d4737,M.Tile)
  for(const z of [302,315]){
    b.cable([[-6,-7.5,z],[0,-5.9,z],[6,-7.3,z]],.065,wood)
    for(let i=-4;i<=4;i++) {
      b.box(i,-5.54-.043*i*i,z,.71,i%2===0?.84:.62,.086,i%2===0?0xad3526:0xffd392,M.Stucco)
    }
  }
  for(const f of [-1,1])tree(b,rand,6.3*f,-.2,287,5.9,2.7,0x517831,2)
}

function crane(b:Batch){
  const gold=0xd5a34e, dark=0x402c24
  const start:P=[-126,-2,278],end:P=[-78,-23,156]
  const p=(t:number,x=0,y=0):P=>[start[0]+t*48+x,start[1]-21*t+y,278-t*122]
  b.box(-126,-1,285,39,3,67,0xb6a385,M.Brick,.14,2)
  for(const side of [-1,1]){
    const x=-126+15.2*side
    b.box(x,-3.12,282,1.2,2.73,49,0xf6d0a2,M.Sand)
    for(let j=0;j<8;j++){
      const z=267+j*5.4
      b.box(x,-4.21,z,2.1,4.47,1.98,0xc2aa81,M.Brick)
      b.box(x,-6.6,z,2.23,.73,2.21,wood,M.Timber)
      if(j%2===0){
        b.box(x,-9.01,z,.43,6,.47,wood)
        b.box(x+side*1.29,-11.27,z,3,.87,.12,0xce3728,M.Stucco)
        b.box(x+side*1.27,-10.44,z,3,.86,.12,chalk,M.Stucco)
      }
    }
    for(let j=0;j<6;j++){
      const a=x-side*(3.56+j%2*2.63)
      const z=293+j*3.1
      b.box(a,-4.13,z,3.33,3.46,2.98,timber,M.Timber,.19)
      for(const h of [-3.2,-5.23])b.box(a,h,z,3.42,.43,3.12,wood,M.Bark,.19)
    }
    b.box(x-side*6.25,-11.38,290,1.72,18.2,1.83,wood,M.Bark)
    b.beam([x-side*6.25,-16,290],[x-side*6.25,-3,303],1.19,timber)
    b.beam([x-side*6.25,-18.5,290],p(.42,0,-.58),.27,dark,M.Metal)
  }
  b.beam(start,end,7.1,0xb13225,M.Timber,2.4)
  b.beam(p(0,0,-1.26),p(1,0,-1.26),3.9,0xe4472c,M.Timber,.18)
  for(const f of [-1,1]){
    b.beam(p(0,f*3.36,-2.12),p(1,f*3.36,-2.12),.41,gold)
    b.beam(p(0,f*3.36,1.54),p(1,f*3.36,1.54),.77,dark)
    for(let j=0;j<=19;j++){
      const t=j/19
      b.box(...p(t,3.36*f,-1.53),.43,3.7,.51,wood)
      b.box(...p(t,3.36*f,-3.24),.55,.72,.55,gold)
      if(j<19)b.beam(p(t,3.16*f,1),p((j+1)/19,3.16*f,-2.31),.46,0x813324)
    }
    b.cable([p(.1,3.27*f,1),p(.55,3.27*f,18),p(1,3.27*f,0)],.37,dark, M.Metal)
    b.beam(p(.1,3*f,-1),p(1,3*f,-17),.24,dark,M.Metal)
  }
  const x=end[0],z=end[2]
  b.disk(x,-31,z,6.7,24,wood,M.Timber,12,0,2)
  for(let j=0;j<8;j++){
    const a=j*tau/8
    b.beam(polar(x,-49,z,3.3,a),polar(x,-27,z,6.4,a),.78,dark)
    b.beam(polar(x,-27,z,6.4,a),polar(x,-5,z,1,a),.68,timber)
  }
  for(const d of [-9,-20,-28,-32,-43,-47]){
    const r=d===-9?3.3: d===-20?5: d<-40?6.4:10
    b.disk(x,d,z,r,1.45,gold,M.Metal,16)
    b.disk(x,d+1.44,z,r-.39,1.73,wood,M.Timber,16)
  }
  b.disk(x,-57,z,.55,10,0x4e342b,M.Tile,12,0,5)
  b.box(x,-58,z,.49,15,.51,gold)
  b.box(x+2,-64,z,4,1.91,.2,0xca4527,M.Tile)
  // The crane's arch casts cables down to a ringed basket, close to the dive.
  const path:P[]=[[x,-33,z],[-70,-37,154],[-57,-39,151],[-48,-37,148],[-44,-32,146]]
  b.cable(path,1.62,gold,M.Timber,15)
  b.beam([x,-53,z],[-45,-33,146],.34,dark,M.Metal)
  b.beam([x,-25,z],[-58,-38,151],.89,timber)
  for(let j=0;j<4;j++)b.beam(polar(-44,-32,146,.65,j*PI/2),polar(-44,41,146,2.9,j*PI/2),.31,dark,M.Metal)
  b.disk(-44,41,146,3.5,1,gold,M.Metal,12,2.97)
  b.disk(-44,43,146,3.32,3.21,timber,M.Bark,12,0,2.13)
  for(let j=0;j<12;j++)b.beam(polar(-44,41,146,3.3,j*tau/12),polar(-44,46,146,2.18,j*tau/12),.27,gold)
  for(const y of [43,45.35])b.disk(-44,y,146,y===43?3.48:2.65,.31,gold,M.Metal,12)
}

export function surface(add:Add){
  add('Orth / rim',0,20,terrain)
  add('Orth / rooflines',0,19,city)
  add('Orth / covered market',0,12,market)
  add('Orth / gondola',0,18.3,crane)
  add('Orth / mill',0,17,b=>{
    b.disk(-37,-20,263,4,23,0xe0d4b2,M.Brick,12,0,7.2)
    b.disk(-37,-28,263,.48,9,0x923d2d,M.Tile,12,0,6.04)
    b.disk(-37,-13,263,7,.82,timber,M.Timber,16)
    b.box(-37,-17,268,.94,1.3,6,timber)
    for(let i=0;i<8;i++){
      const a=tau*i/8
      b.box(...polar(-37,-16.4,263,4.72,a),1,3.1,.87,wood,M.Stucco,a)
    }
    b.box(-37,2,270,29,4,38,0x968367,M.Brick,0,2)
  })
  add('Orth / sails',0,17,b=>{
    b.box(0,0,0,2,2,1.62,0xb77a48)
    for(let i=0;i<4;i++){
      const a=i*tau/4
      const pt=(r:number,u:number):P=>[r*cos(a)-u*sin(a),r*sin(a)+u*cos(a),0]
      b.beam(pt(0,0),pt(13.5,0),.48,wood)
      b.beam(pt(3,2.17),pt(13.5,2.17),.23,wood)
      for(let j=0;j<8;j++) {
        b.beam(pt(3+j*1.4,-.34),pt(3+j*1.4,2.44),.22,timber)
        if(j<7)b.quad(pt(3.03+j*1.4,0),pt(4.34+j*1.4,0),pt(4.34+j*1.4,2.15),pt(3.03+j*1.4,2.15),j===5?0xc45037:0xe2d7b5,M.Stucco)
      }
    }
  },(g,t)=>{g.position.set(-37,17,271);g.rotation.z=t*.49})
  add('First descent / limestone',0,27,b=>{
    strata(b,0,0,0,224,271,227,0xc5bca9,0x615763,262,15,22,36,M.Sand)
    const rand=random(917)
    for(let j=0;j<175;j++){
      const a=rand(0,tau),r=rand(250,276)
      const len=rand(18,104)
      b.box(...polar(0,3+len*.5,0,r,a),rand(6,19),len,rand(4,17),blend(0x666465,0xa49d90,rand()),M.Rock,a,2)
      if(abs(cos(a))>.06||sin(a)<0)b.box(...polar(0,2,0,r,a),13,2,13,0x577835,M.Turf,a,2)
    }
    for(let j=0;j<66;j++){
      const a=j*tau/66
      if(a>1.28&&a<1.91)continue
      const [x,d,z]=polar(0,rand(17,78),0,rand(228,263),a)
      for(let k=0;k<7;k++){
        const v=rand(-14,14)
        const p:P=[x-sin(a)*v,d+rand(-1,2),z+cos(a)*v]
        b.box(...p,29,rand(4,11),8,0x80816f,M.Rock,a)
        crown(b,rand,p[0],p[1]-4,p[2],rand(2,8),blend(0x335535,0x79934a,rand()),1)
      }
    }
    for(let j=0;j<36;j++){
      const a=j*tau/36+rand(-.05,.05)
      if(a>1.18&&a<1.95)continue
      const w=j%6?rand(.91,2.64):rand(4.7,9.3)
      const [x,,z]=polar(0,0,0,rand(226,247),a)
      const d=rand(2,24)
      b.box(...polar(0,d+3,0,hypot(x,z)+24,a),51,6,w+2.5,0x777469,M.Rock,a,2)
      for(const f of [-1,1])b.box(...polar(0,d+1,0,hypot(x,z)+20,a+.0055*(w*.5+1.9)*f),39,4.5,2.1,0x487d38,M.Turf,a,1.71)
      b.box(...polar(0,d-.25,0,hypot(x,z)+21,a),44,.7,w,0x99cdd7,M.Water,a)
      const foot=polar(0,d+57,0,hypot(x,z)+20,a)
      b.root([[x+13*cos(a),d+4,z+13*sin(a)],foot,polar(0,d+74,0,276,a)],9.6,6.2,0x695e5b,9,7,M.Rock)
      fall(b,x,d-.4,z,w,rand(119,268),a-PI/2)
    }
  })
}

