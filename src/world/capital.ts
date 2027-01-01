import {type P, type Rand, PI, abs, atan2, blend, cos, fbm, hash, hypot, lerp, max, min, noise, polar, random, round, sin, spline, tau, tone} from '../math'
import {Batch,M} from '../mesh'
import {nearFlight} from '../path'
import type {Add} from '../world'
import {bareTree,crown,fall,island,mound,ringGap,strata} from './nature'

const sand=0xc4a384, limestone=0xe0cbaa
type Dial=(x:number,y:number,z:number)=>P
// x and y lie on a local face, one unit from the hub to the outer ring.
// Positive z lifts the hands clear of the face of the clock.
function dial(base:P,rad:number,yaw:number,tilt:number):Dial{
  const c=cos(yaw),s=sin(yaw),u=cos(tilt),v=sin(tilt)
  return (x,y,z)=>[base[0]+rad*(c*x+s*(v*y+u*z)),base[1]+rad*(u*y-v*z),base[2]+rad*(-s*x+c*(v*y+u*z))]
}

function timepiece(b:Batch,o:P,R:number,yaw:number,tilt:number,style:number){
  const p=dial(o,R,yaw,tilt)
  const r=random(2054+style)
  const dark=style===2
  const edge=dark?0x977852:0xe9ba57
  const gild=dark?0xbe9762:0xffdc82
  const q=(angle:number,w:number,h:number)=>p(w*sin(angle),-w*cos(angle),h)
  function ring(a:number,z:number,c:number,z1:number,col:number,m=M.Gold,n=96,skip=0){
    for(let i=0;i<n;i++){
      const v=i*tau/n,u=v+tau/n
      if(skip&&i%skip===0)continue
      if(style===3&&(i<n*.16||i>n*.84))continue
      const l=1+(z-z1)*cos(v+.82)*1.64+.078*sin(8*v)
      const color=tone(col,l*r(.87,1.065))
      b.quad(q(v,a,z),q(u,a,z),q(u,c,z1),q(v,c,z1),color,m,.94)
    }
  }
  ring(1.03,-.38,1.03,-.12,0x786045,M.Brick,64)
  ring(1.035,-.1,.004,-.1,dark?0x332930:0xbc9366,M.Sand)
  ring(1.03,-.12,1.09,-.079,0x654633,M.Brick)
  ring(1.09,-.08,1.035,.034,dark?0x615144:0xb88b49)
  ring(1.04,.034,.99,.06,gild)
  ring(1.01,.06,.806,.055,edge,M.Gold,120,20)
  ring(.815,.058,.778,-.038,0x835332)
  ring(.778,-.039,.704,-.06,dark?0x1d1821:0x674333,M.Brick)
  ring(.704,-.06,.665,.03,0x725139)
  ring(.665,.03,.607,.04,gild)
  ring(.608,.04,.589,.03,0x7d542e)
  ring(.581,0,.493,.01,dark?0x392d2b:0xd5a852)
  ring(.493,.01,.448,-.046,0x614032)
  ring(.449,-.046,.028,-.048,dark?0x322426:0xd6b484,M.Sand)
  if(dark){
    ring(.861,.079,.546,.083,0x241f25,M.Metal)
    ring(.88,.072,.845,.092,0xe0b572)
    ring(.555,.08,.521,.089,0xe1ba77)
    // Twelve raised Roman hour marks, with individual stone strokes.
    const text=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
    for(let i=0;i<12;i++){
      const a=i*tau/12
      const s=text[i]
      for(let j=0;j<s.length;j++){
        const x=(j-(s.length-1)*.5)*.077
        const pt=(u:number,v:number)=>p(v*sin(a)+(x+u)*cos(a),-v*cos(a)+(x+u)*sin(a),.107)
        const line=(u:number,v:number,w:number,y:number)=>b.beam(pt(u,v),pt(w,y),R*.019,0xf9dfa3,M.Gold,.024*R,1,true)
        if(s[j]==='I')line(0,.606,0,.797)
        else if(s[j]==='V'){line(-.04,.797,0,.606);line(.04,.797,0,.606)}
        else {line(-.04,.797,.04,.606);line(.04,.797,-.04,.606)}
      }
    }
    for(let i=0;i<12;i++){
      const a=i*tau/12+.18
      b.beam(q(a,.11,.102),q(a+.42,.49,.074),R*.025,0x966336,M.Gold)
    }
  }else{
    for(const k of [.202,.327,.423])ring(k,-.033,k-.008,-.026,0x955f35,M.Gold,64)
    for(let i=0;i<12;i++){
      const a=i*tau/12
      b.beam(q(a,.47,.01),q(a,.598,.055),R*.018,0xffd475,M.Gold,.03*R,1,true)
      if(i%2===1){
        b.beam(q(a,.58,.052),q(a,.79,.055),R*.058,0xd19457,M.Brick,R*.041,1,true)
        b.beam(q(a,.82,.095),q(a,1.03,.095),R*.106,0xb7864c,M.Gold,R*.045,1,true)
      }
    }
  }
  for(let i=0;i<120;i++){
    const a=i*tau/120
    const f=i%5===0
    if(style===3&&cos(a)>.55)continue
    b.beam(q(a,.995,.067),q(a,f?.905:.948,.078),R*(f?.021:.009),f?0x794a29:0x9a743c,M.Gold,R*.018,.63)
    if(i%5===1){
      const [x,d,z]=q(a,dark?.48:.72,.045)
      b.box(x,d,z,R*.042,R*.042,R*.042,dark?0x967553:0xffdd99,M.Gold,a)
    }
  }
  if(style!==3){
    const metal=dark?0xe6b26d:0x563327
    for(const [a,l,w,z] of [[dark?.21:-.52,dark?.722:.509,.037,.14],[dark?1.73:3.64,.35,.064,.183]]){
      b.beam(q(a,-.149,z),q(a,l,z),R*w,metal,M.Gold,R*.046,.85,true)
      b.beam(q(a,l*.78,z+.016),q(a,l,z+.016),R*w*1.92,metal,M.Gold,R*.048,.77,true)
    }
    ring(.102,.021,.094,.204,dark?0xba8248:0x6d3e29)
    ring(.094,.204,.023,.217,dark?0xe5bf73:0x72442f)
  }
}

function parvis(b:Batch){
  const r=random(673)
  const base:P=[-43,2834,-554], R=30.4
  const p=dial(base,R,.32,.382)
  // Shattered wall behind the dial. Follow the angle of the masonry and allow
  // the lower edge to disintegrate into a trail of sandstone and moss.
  for(let i=-33;i<=33;i++){
    const u=i*.081, ext=abs(u)
    const swell=.44*noise(i*.32,53)+.11*r()
    const foot=.88-.103*ext+swell-(ext>1?.23:0)
    const top=-3.1+.71*sin(u*2)
    const w=r(.056,.146),z=r(-.62,-.37)
    const col=blend(0x98715a,0xeac699,r())
    b.beam(p(u,top,z),p(u,foot,z),R*w,col,M.Sand,R*.52,1.64,true)
    for(let j=0;j<8;j++){
      const v=lerp(top,foot,j/8)
      b.beam(p(u,v,z+.25),p(u,v+(foot-top)*.14,z+.25),R*.094,tone(col,r(.91,1.21)),M.Brick,R*r(.04,.23),1.2,true)
    }
    for(let j=0;j<4;j++){
      const v=foot-r(.03,.41)
      const a=p(u,v,z+r(.1,.39))
      b.box(...a,r(1.03,3.3),r(2,10),r(1.7,4.9),tone(sand,r(.78,1.14)),M.Sand,.06,1.2)
      if(r()<.19)crown(b,r,...a,r(.8,2.3),0x79933e,1)
    }
  }
  for(let j=0;j<5;j++){
    const a=j*.31+1.14
    b.beam(p(-2.6,-a,.037),p(2.6,-a,.037),r(.98,2.7),tone(limestone,r(.71,1.02)),M.Brick,r(1.4,3.1),1.33,true)
  }
  timepiece(b,base,R,.32,.382,1)
  // A smaller shattered arcade on the opposite rock wall.
  timepiece(b,[39,2856,-664],18,-.34,.07,3)
}

// A worn viaduct follows a three-dimensional spline. Each arch is a sequence
// of wedge-shaped blocks, so its silhouette stays broken in a grazing view.
function bridge(b:Batch,path:P[],w:number,r:Rand,arches=0,green=.46){
  let total=0
  for(let j=1;j<path.length;j++)total+=hypot(...path[j].map((x,k)=>x-path[j-1][k]))
  const n=round(total*1.16)
  const p=(t:number,y=0,offset=0)=>{
    const v=spline(path,t),a=spline(path,t-.001),c=spline(path,t+.001)
    return polar(v[0],v[1]+y,v[2],offset,atan2(c[2]-a[2],c[0]-a[0])+PI*.5)
  }
  for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n
    const a=p(t),v=p(u)
    const rot=atan2(v[2]-a[2],v[0]-a[0])
    const len=hypot(v[2]-a[2],v[0]-a[0])
    const s=lerp(.77,1.21,noise(i*.16,42))
    const deep=arches?w*(.46+.81*(1-Math.sqrt(1-(2*((t*arches)%1)-1)**2))):w*.26
    const main=blend(0xaf885f,0xe6d1a9,r())
    b.box(...p((t+u)/2,deep*.5),len+.44,deep+.1,w*s,main,M.Brick,rot,1.48)
    for(let j=-2;j<=2;j++){
      const k=s*w/5
      const lush=fbm(.12*i,j*.73)<green
      const col=blend(0x658534,0x9bab59,r())
      const h=r(.32,.67)
      if(j!==0&&abs(j)===2&&r()<.17)continue
      const q=p((t+u)/2,-h*.34,j*k)
      b.box(...q,len+.31,h,k+.14,lush?tone(col,r(.82,1.19)):tone(limestone,r(.84,1.13)),lush?M.Turf:M.Sand,rot,.84,61)
      if(lush&&abs(j)===2&&r()<.49){
        crown(b,r,...q,r(.43,1.32),col,0)
        b.box(...p(t,r(.56,1.76),j*k*1.29),.46,r(1.9,6.1),.42,0x49622c,M.Leaf)
      }
    }
    if(arches&&i%2===0){
      for(const f of [-1,1])b.beam(p(t,deep-.56,w*.46*f),p(u,deep-.56,w*.46*f),w*.19,0x9c7a5a,M.Brick,1.15)
    }
    if(r()<.61) {
      const k=r(-.45,.45)*w
      b.box(...p(t,deep),len*1.5,r(.57,2.98),w*.26,tone(sand,r(.75,1.12)),M.Sand,rot,1.41)
      if(r()<.6)b.box(...p(t,deep+1.46,k),.64,r(.96,4.75),.55,0x957159,M.Rock)
    }
  }
  for(let i=1;i<arches;i++){
    const q=p(i/arches,2)
    b.disk(...q,w*.71,w*3.7,0xa07d5d,M.Brick,8,0,w*.49)
    b.disk(...q,w*.88,w*.25,0xd7b88d,M.Sand,8)
  }
}

function ivory(b:Batch){
  const r=random(2439)
  const X=22,Z=-651
  b.disk(X,2925,Z,12.3,364,0xfef4e6,M.Stucco,96,0,15.4,1.3)
  for(let i=0;i<68;i++){
    const a=i*tau/68
    const y=r(2914,2925)
    const [x,,z]=polar(X,0,Z,r(9.3,11.35),a)
    b.disk(x,y,z,r(.86,1.7),2928-y,blend(0xc4ac94,0xf8ecdc,r()),M.Sand,7,0,r(.97,1.77))
    if(i%4===2)b.box(x,y,z,1,r(.95,3.2),1,0x747445,M.Turf)
  }
  b.disk(X,2924,Z,11.1,1.22,0xb6a491,M.Rock,48,7.9)
  b.disk(X,2924.7,Z,7.96,.6,0x696063,M.Tile,48)
  bareTree(b,r,X+5,2925,Z-4,15,0x613b32)
  bareTree(b,r,X-3,2926,Z+5,8.5,0x443436)
  // Wound in the ivory column, with a wreath of red rootlets and broken tiles.
  const socket:P=[10,3158,-648]
  const pt=dial(socket,10,-1.25,-.1)
  for(let i=0;i<44;i++){
    const a=tau*i/44
    const [u,v]=[cos(a),sin(a)]
    const f=r(.66,1.14)
    b.beam(pt(.06*u,.06*v,.43),pt(f*u,f*v,.36),1.44,blend(0x692933,0xb74838,r()),M.Brick,2.91,1.3,true)
    b.beam(pt(.14*u,.14*v,.64),pt(.39*u,.39*v,.54),1,0x5a4035,M.Rock,1.19,1.3,true)
    if(i%2)continue
    const k=r(.94,1.53)
    b.root([pt(f*u,f*v,.35),pt((f+.43)*u,(f+.36)*v,.31),pt(k*u-.26,k*v,.06),pt((k+.47)*u,(k+.31)*v,-.22)],.91,.09,0x6e2c26,11,5)
  }
  b.disk(X,3255,Z,19,27,0x92705d,M.Brick,28,0,29,1.64)
  for(let i=0;i<14;i++){
    const a=i*tau/14
    b.root([polar(X,3241,Z,13,a),polar(X,3262,Z,23,a-.28),polar(X,3288,Z,26+r(-2,4),a+.35),polar(X,3310+r(0,28),Z,24,a+1.27)],r(2.2,5.3),r(.04,.37),blend(0x4a2429,0x903b30,r()),16,7,M.Bark,i)
  }
  b.disk(X,3276,Z,27,61,0x725240,M.Rock,16,0,12)
  const base=random(189)
  for(let i=0;i<40;i++){
    const a=i*tau/40
    const [x,y,z]=polar(X,base(3278,3291),Z,base(17,24),a)
    const h=base(31,64),w=base(1.3,4.6)
    b.disk(x,y,z,w,h,blend(0x725040,0xb5815b,base()),M.Brick,6,0,.63*w,1.6)
    if(i%4===0)b.root([[x,y+h-3,z],polar(X,y+h+5,Z,18,a+.34),polar(X,y+h+base(9,28),Z,11,a+.92)],w*.41,.09,0x735045,10,5)
  }
  bridge(b,[[-147,3173,-660],[-97,3175,-658],[-57,3169,-654],[-20,3165,-650],[10,3161,-648]],5.7,r,0,.416)
  bareTree(b,r,-66,3170,-658,11)
  bareTree(b,r,-35,3169,-650,6.8)
  bridge(b,[[-144,3269,-639],[-68,3278,-675],[8,3286,-684],[26,3299,-626],[35,3314,-571],[87,3318,-528]],7.1,r,3,.49)
  bareTree(b,r,-84,3277,-673,16)
  bareTree(b,r,18,3291,-659,14)
  bareTree(b,r,28,3304,-608,13.45)
}

// The inner scarp is a horseshoe of fractured pale rock. Long strips of
// sediment cross the joints and become protruding shelves on the lower face.
function escarpment(b:Batch){
  const r=random(4549)
  function bank(line:P[],height:number,steps:number,stone:number){
    for(let i=0;i<=steps;i++){
      const f=i/steps
      const [x,d,z]=spline(line,f),p=spline(line,f-.01),q=spline(line,f+.01)
      const a=atan2(q[2]-p[2],q[0]-p[0])
      const lip=11*fbm(f*18,41)+3*fbm(f*83,37)
      const h=d+round(25*(fbm(f*12,109)-.5))
      const w=r(1.92,4.3)
      const c=tone(stone,.81+.41*fbm(i*.09,793)+r(-.074,.074))
      // Warm fractured tops, greyer shadows beneath each ledge.
      const edge=(k:number,y:number)=>polar(x,y,z,lip+k,a+PI*.5)
      const at=edge(0,h+height*.49)
      if(nearFlight(...at,15,height*.52))continue
      b.box(...edge(-9,h+height*.5),w+.86,height,16.8,c,M.Sand,a,1.76,61)
      const count=round(height/13.2)
      for(let j=0;j<count;j++){
        const dh=height/count
        const top=h+j*dh
        const extent=3.67+2.7*sin(.17*i+1.84*j)+4.8*fbm(i*.16,j*.63)
        const c2=tone(c,.89+.085*sin((top+4*sin(.11*i))*.27)+r(-.18,.19))
        b.box(...edge(extent*.5-2,top+dh*.57),w,dh*r(1.09,1.56),extent+3,c2,M.Sand,a,1.57)
        if(j%4===2||r()<.16){
          b.box(...edge(extent-1,top+dh*.14),w*1.12,r(.81,2.38),r(1.7,4.8),tone(c2,1.21),M.Brick,a)
        }
      }
      for(let j=0;j<6;j++){
        const [u,,v]=edge(r(-14,3),h)
        const y=r(1,9)
        b.disk(u,h-y,v,r(1.09,3.76),y+3,tone(c,r(.92,1.24)),M.Sand,6,0,w,1.14)
        if(j===1&&r()<.24)crown(b,r,u,h-y,v,r(1.3,3.2),0x909749,1)
      }
    }
  }
  bank([[-163,2987,-596],[-120,2967,-656],[-74,2982,-707],[-8,2974,-735],[33,2953,-737],[86,2958,-698]],368,126,0xe3c7a7)
  bank([[-91,3217,-527],[-103,3197,-562],[-115,3175,-612],[-112,3153,-649],[-115,3139,-691]],230,69,0xd7b894)
  bank([[117,3441,-540],[104,3438,-605],[105,3434,-651],[114,3411,-691]],180,63,0xcc9e79)
}

function canyon(b:Batch,top:number,base:number,r1:number,r2:number,seed:number){
  const r=random(seed)
  const col=top<3200?0xebd1a8:top<3490?0xc39877:0x816751
  const shade=top<3200?0x8c655a:top<3490?0x694941:0x55464a
  strata(b,0,-601,top,base,r1,r2,col,shade,171,19,46,seed,M.Sand)
  // Jointed basalt growing at the foot of the cliffs. Keep its six facets
  // intact on the closer columns, grouping distant blocks into larger prisms.
  for(let i=0;i<98;i++){
    const a=i*tau/98
    if(top<2900&&ringGap(a,PI*.5)<.61)continue
    const f=r(.08,.86)
    const d=lerp(top,base,f)
    const [x,,z]=polar(0,d,-601,lerp(r1,r2,f)+r(-31,9),a)
    const w=r(3.4,10.7)
    const h=r(49,197)
    const stone=blend(shade,col,r(.36,1))
    for(let j=0;j<8;j++){
      const [u,y,v]=polar(x,d+r(-16,16),z,j?w*1.64:0,j*PI/3)
      if(nearFlight(u,y+h*.46,v,w+23,h*.63))continue
      const k=w*r(.84,1.12),len=h*r(.72,1.24)
      const c=tone(stone,r(.81,1.24))
      b.disk(u,y,v,k,len,c,M.Sand,6,0,k*r(.81,1.34),1.96,.5236)
      b.disk(u,y-.64,v,k*1.035,1.4,tone(c,1.12),M.Brick,6,0,k,1.33,.5236)
      if(j%3===1){
        b.disk(u,y+len*.53,v,k*1.021,2.7,tone(c,.76),M.Brick,6,0,k*1.13,1.5,.5236)
        b.box(u,y-1.87,v,k,r(1.51,6.73),k,tone(c,.89),M.Sand,a,2)
      }
    }
  }
}

function watchtower(b:Batch,r:Rand,x:number,d:number,z:number,w:number,ruin:boolean){
  const brick=ruin?0x5e483e:0xad845f
  const high=ruin?0x857056:0xceb08a
  const sides=ruin?12:16
  for(let i=0;i<8;i++){
    const a=i*PI/4
    const [u,,v]=polar(x,d,z,w*.72,a)
    b.box(u,d+w*2.44,v,w*.28,w*3.35,w*.34,brick,M.Brick,a,1.32)
    b.box(u,d+w*1.13,v,w*.38,w*.56,w*.45,high,M.Sand,a,1.13)
    b.box(u,d+w*3.44,v,w*.39,w*.68,w*.44,high,M.Brick,a)
    if(ruin&&i%3===0)b.root([[u,d+w*1.2,v],[u+3,d+w*3,v+2],[u-3,d+w*3.56,v-5]],.97,.05,0x332628)
  }
  b.disk(x,d+w*.81,z,w*1.12,w*.42,brick,M.Brick,sides)
  b.disk(x,d+w*.74,z,w*1.23,w*.14,high,M.Sand,sides)
  b.disk(x,d+w*1.22,z,w*1.09,w*.14,high,M.Brick,sides)
  b.disk(x,d+w*3.8,z,w*1.12,w*1.64,high,M.Brick,sides,0,w*1.61,1.76)
  for(let i=0;i<31;i++){
    const a=i*tau/31
    const h=ruin?1.12+.7*sin(a*2)+.28*sin(a*7):1.61
    const [u,,v]=polar(x,d,z,w*.72,a)
    const top=d+w*(.82-h*r(.73,1.29))
    if(!ruin&&v>z-w*.36)continue
    b.disk(u,top,v,w*.255,d+w-top,tone(brick,r(.74,1.33)),i%2?M.Brick:M.Sand,6,0,w*.24)
    for(let j=0;j<5;j++){
      const p=polar(u,top,v,w*.21,r(0,tau))
      b.box(...p,r(.47,1.6),r(1.4,4.8),r(.95,2.98),high,M.Brick,a)
    }
    if(i%3===1)crown(b,r,u,top-.42,v,r(1.4,3.3),0x466329,1)
  }
  if(!ruin){
    b.box(x,d+.27,z-w*.36,1.57*w,w*2,.67*w,brick,M.Brick,0,1.51)
    b.box(x,d-w*1.08,z-w*.26,w,w*.42,.6*w,high,M.Sand)
    for(let j=0;j<8;j++){
      const a=j*tau/8
      b.box(x+cos(a)*w*.206,d-w*(1.28-.206*sin(a)),z-w*.013,w*.13,w*.14,w*.17,0x725038,M.Brick,a)
    }
  }
}

function pools(b:Batch,r:Rand,x:number,d:number,z:number,R:number){
  island(b,r,x,d+1.21,z,R*1.64,R*3.13,0xb77d50,0xe0be92,32)
  for(let i=0;i<41;i++){
    const a=i*tau/41
    const s=r(.32,.75)
    const [u,y,v]=polar(x,d-r(.02,1.3),z,R*1.27,a)
    b.disk(u,y,v,R*s,R*r(.7,1.4),tone(0xeac793,r(.85,1.1)),M.Sand,6,0,R*s*1.13)
    if(i%3===0)crown(b,r,u,y,v,r(.77,2.43),0x759d48,1)
  }
  const rim=random(round(z*9))
  for(let j=0;j<84;j++){
    const a=j*tau/84
    const [u,y,v]=polar(x,d,z,R*rim(1.04,1.78),a)
    const h=rim(1,3.8)+3.54*noise(3*u,2*v)
    const c=blend(0xb57c51,0xedcf98,rim())
    b.disk(u,y-h,v,rim(1,3.62),h+2,c,M.Sand,6,0,2.4)
    if(rim()<.28)b.box(u,y-h,v,1.2,1.54,1.4,0xd6b07b,M.Brick,a)
  }
  b.disk(x,d,z,R,0,0x4caeb3,M.Water,40)
  b.disk(x,d+.13,z,R,1.86,0x75b6a9,M.Sand,40)
}
function ruins(b:Batch){
  const r=random(27111)
  // The second wheel sits on the front of a high, roofless watchtower.
  watchtower(b,r,-31,3454,-641,15,false)
  timepiece(b,[-31,3454,-626],12,.123,.43,2)
  b.disk(-31,3516,-641,21,57,0xb78862,M.Sand,8,0,17,1.53)
  mound(b,-61,3450,-594,31,37,32,0xe0c297,0x71933e,.94,2)
  island(b,r,-61,3491,-594,37,81,0xae774b,0xe0b76d,36)
  for(let i=0;i<37;i++){
    const a=i*tau/37
    const p=polar(-62,3453+r(0,14),-594,r(7,21),a)
    b.box(...p,r(1,4),r(.5,3),r(2,5),blend(0x7fad36,0x9cba43,r()),M.Turf)
  }
  bridge(b,[[-66,3456,-600],[-57,3466,-615],[-39,3477,-617],[-32,3481,-632]],7.7,r,1,.36)
  bridge(b,[[-32,3489,-627],[-17,3506,-618],[-8,3525,-611],[16,3548,-588],[46,3574,-570],[91,3594,-544]],10.3,r,3,.37)
  pools(b,r,-1,3535,-601,10)
  pools(b,r,36,3521,-586,11.3)
  pools(b,r,43,3545,-617,6.73)
  fall(b,2,3523,-603,2.81,12.4,.12,0x7ed0c3)
  b.root([[36,3521,-586],[40,3522,-595],[43,3526,-606],[43,3545,-617]],1.4,1.08,0x5ac5b3,12,6,M.Stream)
  bridge(b,[[87,3552,-615],[64,3547,-617],[51,3572,-641],[15,3596,-635],[-20,3614,-656],[-53,3631,-697]],9.6,r,3,.19)
  watchtower(b,r,-71,3556,-587,16,true)
  island(b,r,-71,3621,-587,26,72,0x62483e,0x8b704d,18)
  // A long broken colonnade, a set of limestone mesas, and a second,
  // darker wheel with its upper half eaten away.
  for(let i=0;i<15;i++){
    const [x,d,z]=polar(55,3503+r(-16,10),-749,r(5,32),i*tau/15)
    const w=r(9,18)
    b.disk(x,d,z,w,138,blend(0xb28a64,0xd4b58c,r()),M.Sand,6,0,w*1.3,1.54)
    b.disk(x,d-.87,z,w*1.04,1.23,0xe2c89e,M.Brick,6)
    if(i%4===0)mound(b,x,d-6,z,w,w,7,0xd1b38b,0x8d9950,1.44,i)
  }
  watchtower(b,r,-63,3599,-705,18,true)
  timepiece(b,[-52,3597,-697],16.5,.71,.76,3)
  island(b,r,-60,3673,-704,31,75,0x5c4740,0x977154,20)
  bridge(b,[[-47,3644,-689],[-41,3627,-645],[-23,3614,-607],[-37,3608,-565],[-63,3618,-548],[-106,3624,-570]],12.7,r,3,.4)
  mound(b,-49,3611,-568,27,32,16,0xc39668,0x75853d,1.51,8)
  island(b,r,-44,3627,-568,29,78,0x7b5145,0x8f6841,29)
  bareTree(b,r,-27,3612,-603,9)
  bareTree(b,r,-38,3629,-653,13)
  mound(b,-69,3603,-638,23,26,16,0xca9b62,0xb59367,1.31,52)
  island(b,r,-65,3619,-638,26,51,0x80583c,0x997250,32)
  bridge(b,[[-69,3605,-638],[-61,3617,-651],[-56,3623,-674],[-58,3627,-699]],10.4,r,2,.29)
  for(let j=0;j<8;j++){
    const y=3606+r(-13,16)
    const [x,,z]=polar(-47,0,-568,24,j*PI/4)
    b.disk(x,y,z,r(6,12),74,0xbc895b,M.Sand,6,0,11)
  }
}

function broken(b:Batch,x:number,d:number,z:number,r:number,h:number,seed:number,c=0xb09477){
  const n=random(seed)
  b.disk(x,d,z,r,h,c,M.Sand,11,0,r*1.31,1.7)
  for(let i=0;i<17;i++){
    const a=i*tau/17
    const k=r*n(.13,.34),y=d+r*(.63*cos(a)+n(-.83,.41))
    const [u,,v]=polar(x,y,z,r*.86,a)
    const stone=tone(c,n(.73,1.25))
    b.disk(u,y,v,k,d+h-y,stone,M.Brick,6,0,k*1.72,1.21)
    b.disk(u,y-k*.34,v,k*1.1,k*.41,tone(stone,1.2),M.Sand,6)
    for(let j=0;j<5;j++){
      const p=polar(u,y-k*.41,v,k*n(.28,.94),n(0,tau))
      b.box(...p,k*.64,n(.74,2.69),k*.61,stone,M.Sand,a)
    }
  }
  for(let i=0;i<46;i++){
    const [u,,v]=polar(x,d,z,n(.02,r*.87),n(0,tau))
    const len=r*max(.16,.9-(u-x)/r+.62*n(-1,1))
    b.box(u,d-len*.5,v,r*.24,len,r*.23,tone(c,n(.84,1.13)),M.Sand)
  }
}
function lastTerrace(b:Batch,x:number,d:number,z:number,rx:number,rz:number,seed:number,step=1.27){
  const r=random(seed)
  const nx=Math.ceil(rx/step*1.12),nz=Math.ceil(rz/step*1.12)
  const Y=(u:number,v:number)=>d+round((11*(fbm(u*.072,v*.072)-.5)+6*sin(.13*v+.05*u)+
    5*((u-x)/rx)**2+7*((v-z)/rz)**2)/step)*step
  const spots:P[]=[]
  b.field(x-nx*step,z-nz*step,2*nx,2*nz,step,(u,v,i,j)=>{
    const k=hypot((u-x)/rx,(v-z)/rz), f=fbm(u*.181,v*.181)
    if(k>.98+.25*(f-.5))return
    const y=Y(u,v)
    if(nearFlight(u,y+6,v,step+3,18))return
    const grass=fbm(u*.075+4,v*.1)+f*.14>.54
    const color=grass?blend(0x43772d,0x9ebb51,f):blend(0xa78d6b,0xf1dfb9,f)
    if(grass&&hash(i,j)>.91)spots.push([u,y,v])
    return [y,tone(color,.92+.19*hash(i+seed,j)),grass?0x5e733a:0xb49979,grass?M.Turf:M.Sand,M.Sand]
  },d+22,1.09)
  for(const [u,y,v] of spots){
    if(r()<.09)crown(b,r,u,y-.43,v,r(.8,2.3),0x527a36,1)
    else for(let j=0;j<4;j++){
      const p=polar(u,y-.24,v,r(0,step*.63),j*PI/2)
      b.box(...p,.23,r(.2,.56),.21,r()<.66?0x8abb49:0xf9f8d3,M.Leaf)
    }
  }
  island(b,r,x,d+20,z,min(rx,rz)*.71,64,0x715844,0x958269,26)
}
function abyss(b:Batch){
  const r=random(9876)
  strata(b,0,-600,3594,4004,192,204,0x876e5e,0x372e31,113,15,34,114)
  for(let i=0;i<33;i++){
    const a=i*tau/33
    const x=cos(a)*r(100,175),z=-600+sin(a)*r(104,168)
    if(nearFlight(x,3808,z,59,151)||i%3===0)continue
    const h=r(55,232)
    broken(b,x,3956-h,z,r(7,22),h,r(0,1000),blend(0x6d5646,0xa18460,r()))
  }
  watchtower(b,r,43,3701,-681,16.5,true)
  island(b,r,42,3764,-680,29,77,0x4f3e33,0x7e6345,22)
  // Rubble and vegetation break up the lower parapet of the ruined tower.
  const chips=random(8423)
  for(let j=0;j<72;j++){
    const a=j*tau/72,rad=chips(18,29.4)
    const p=polar(42,3764,-680,rad,a),h=chips(.83,6.1)
    b.box(p[0],p[1]-h*.5,p[2],chips(2.8,7.1),h,3.3,blend(0x735641,0xcdaf8c,chips()),M.Brick,a)
    if(j%3!==0)crown(b,chips,p[0],p[1]-h,p[2],chips(1.1,4.5),blend(0x4d6e28,0x8a9c3c,chips()),1)
  }
  for(let i=0;i<9;i++){
    const p=polar(42,3765,-680,22,3.01+i*.11)
    b.box(p[0],p[1]-5+i*.35,p[2],6,1.9,2.4,0xb59370,M.Sand,3.01+i*.11)
  }
  bridge(b,[[44,3741,-685],[29,3746,-715],[33,3753,-742],[58,3761,-762],[112,3760,-771]],10.8,r,3,.33)
  broken(b,67,3736,-729,13.1,108,345,0x886c58)
  bareTree(b,r,28,3746,-716,10)
  lastTerrace(b,-13,3804,-484,114,63,195,1.67)
  lastTerrace(b,-121,3808,-562,37,46,187)
  lastTerrace(b,32,3817,-553,37,47,214)
  broken(b,-119,3739,-567,12.5,80,407)
  broken(b,27,3774,-571,10.5,66,319)
  bridge(b,[[-117,3808,-571],[-103,3811,-588],[-72,3815,-601],[-43,3819,-608],[-8,3823,-597],[16,3825,-575]],6.7,r,0,.397)
  bridge(b,[[-140,3807,-558],[-107,3809,-517],[-55,3812,-516],[-19,3810,-490]],6.1,r,1,.56)
  lastTerrace(b,-46,3859,-528,59,38,233,.89)
  lastTerrace(b,-75,3863,-644,48,46,585,.88)
  lastTerrace(b,-98,3849,-703,38,45,369,1.13)
  broken(b,-52,3812,-518,5.3,60,457)
  broken(b,-89,3845,-557,6.3,82,479)
  bareTree(b,r,-29,3850,-531,11)
  bareTree(b,r,-66,3826,-520,16)
  for(const [x,d,z,size] of [[-41,3877,-588,5.7],[-37,3886,-583,3.8],[24,3883,-582,6.7],[29,3893,-578,5.2],[17,3927,-663,4.3],[-68,3887,-653,7.6]]){
    broken(b,x,d,z,size,(x>20?3927:3934)-d,x+d,0xdcc9a9)
  }
  for(let i=0;i<134;i++){
    const p=polar(0,r(3770,3952),-600,r(69,159),r(0,tau))
    const w=r(.46,4.75)
    if(nearFlight(...p,w+11,w*2.5+9))continue
    b.box(...p,w,r(1,3)*w,w*.94,tone(0x907862,r(.4,1.23)),M.Sand,r(0,tau))
  }
}

export function capital(add:Add){
  add('Capital / first clock',104.9,118,parvis)
  add('Capital / gold cliffs',104.9,121,b=>canyon(b,2649,3209,202,146,2931))
  add('Capital / ivory tower',104.9,126,ivory)
  add('Capital / inner escarpment',104.9,128,escarpment)
  add('Capital / terraces',106.8,128,b=>canyon(b,3201,3595,145,194,1945))
  add('Capital / clock tower',107,128,ruins)
  add('Capital / basalt',111,135,b=>canyon(b,3561,3799,194,197,814))
  add('Capital / final crossing',114,138,abyss)
}

