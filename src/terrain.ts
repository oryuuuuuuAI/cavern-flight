import {Scene,ShaderMaterial,Vector3,DoubleSide,WebGLRenderer,PerspectiveCamera,Color,Mesh,Group,MeshBasicMaterial,OctahedronGeometry,TorusGeometry,BoxGeometry} from 'three'
import {atlas} from './atlas'
import {look} from './look'
import {World} from './world'
import {Batch,M} from './mesh'
import {Collision} from './collision'
import type {Station,V} from './stations'
const vertex=`
attribute vec4 ink;
varying vec2 tile; varying vec3 pigment; varying float nearD; flat varying int kind;
uniform float time;
void main(){vec4 p=modelMatrix*vec4(position,1.);kind=int(ink.a*255.+.5);if(kind==18||kind==19){p.x+=.045*sin(time*2.+p.x*.4+p.z*.2);};vec4 v=viewMatrix*p;nearD=length(v.xyz);tile=uv;pigment=ink.rgb;gl_Position=projectionMatrix*v;}
`
const fragment=`
precision highp sampler2DArray;
uniform sampler2DArray atlas;uniform vec3 fogColor;uniform float fogEnd;uniform float time;uniform float exposure;
varying vec2 tile;varying vec3 pigment;varying float nearD;flat varying int kind;
void main(){
 vec2 uv=tile;if(kind>=12&&kind<=16)uv+=vec2(sin(time*.3)*.06,time*.12);
 vec4 px=texture(atlas,vec3(uv,float(kind)));if(px.a<.4)discard;
 vec3 c=pigment*px.rgb*(255./188.)*exposure;
 if(kind==17||kind==20||kind==23)c*=1.14;
 if(kind>=12&&kind<=16)c+=vec3(.025,.04,.055)*(1.+.5*sin(uv.x*3.+uv.y*2.));
 float fog=1.-exp(-pow(nearD/fogEnd,1.3));c=mix(c,fogColor,min(fog,.99));
 gl_FragColor=vec4(c,1.);
}
`
type Route={start:V;end:V;length:number;natural:boolean;angle:number}
const dist=(a:V,b:V)=>Math.hypot(a[0]-b[0],a[2]-b[2])
const interp=(a:V,b:V,t:number):V=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
export class StageScene{
  world:World;scene:Scene;collision:Collision;route:Route;stamp:Group;stampPos:Vector3;material:ShaderMaterial;
  private tex;private routeGroup?:Group; private bays: {p:V;w:number;l:number;angle:number}[]=[];
  constructor(public s:Station){
    const l=look(s.t)
    const fog=l.fog.clone().multiplyScalar(.9).addScalar(.035)
    this.tex=atlas()
    this.material=new ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
      uniforms:{atlas:{value:this.tex},fogColor:{value:fog},fogEnd:{value:Math.max(150,l.far*.85)},time:{value:0},exposure:{value:1.04}},side:DoubleSide})
    this.world=new World(this.material,[s.t,s.t],{point:new Vector3(...s.seed),radius:s.t<10?620:420})
    this.scene=this.world.scene
    this.scene.background=new Color(fog.x,fog.y,fog.z)
    this.world.setTime(s.t)
    // Limit collision bookkeeping to the explorable sector while retaining the original visible model.
    this.collision=new Collision(this.scene,s.seed,92,48)
    this.route=this.makeRoute()
    if(!this.route.natural)this.addWalkway()
    this.stamp=new Group();this.stampPos=new Vector3(...this.route.end);this.stamp.position.copy(this.stampPos)
    const gold=new MeshBasicMaterial({color:0xffc76f}),white=new MeshBasicMaterial({color:0xfff5c2})
    const base=new Mesh(new BoxGeometry(1.35,.24,1.35),gold);base.position.y=.12;this.stamp.add(base)
    const gem=new Mesh(new OctahedronGeometry(.6,0),white);gem.position.y=1.45;gem.name='gem';this.stamp.add(gem)
    for(let i=0;i<2;i++){let ring=new Mesh(new TorusGeometry(.91+i*.2,.035,8,40),gold);ring.rotation.x=Math.PI/2;ring.position.y=.25+i*.3;this.stamp.add(ring)}
    this.scene.add(this.stamp)
  }
  private makeRoute():Route{
    const [x,y,z]=this.s.seed
    // Use actual original market paving or meadow ground whenever a continuous walking path exists.
    if(this.s.natural){
      for(const a of [this.s.heading,this.s.heading+.3,this.s.heading-.3,this.s.heading+Math.PI]){
        for(const len of [35,26,18,12]){
          let prev=-Infinity, start:V|undefined,end:V|undefined,good=true
          for(let j=0;j<=len*2;j++){
            const xx=x+Math.sin(a)*j/2,zz=z-Math.cos(a)*j/2
            const f=this.collision.floor(xx,zz,j===0?y+2:prev+.7,j===0?y-4:prev-.85)
            if(!Number.isFinite(f)||this.collision.obstruction(xx,f+.03,zz,.42)||this.collision.head(xx,f+.03,zz)){good=false;break}
            if(j===0)start=[xx,f,zz];prev=f;end=[xx,f,zz]
          }
          if(good&&start&&end)return{start,end,length:len,natural:true,angle:a}
        }
      }
    }
    // The original movie flies over bottomless areas. Add a new survey footbridge in a clear
    // sector rather than pretending that the camera's airborne trajectory is walkable.
    const headings=[this.s.heading,this.s.heading+.55,this.s.heading-.55,this.s.heading+1.3,this.s.heading-1.3,this.s.heading+Math.PI,0,Math.PI/2,-Math.PI/2,Math.PI]
    for(const len of [34,26,18,12]){
      for(const offset of [0,2,-2,5,-5,9,-9,15,-15]){
        for(const a of headings){
          const start:V=[x,y+offset,z],end:V=[x+len*Math.sin(a),y+offset,z-len*Math.cos(a)]
          let good=true
          for(let d=0;d<=len;d+=1.5){
            const p=interp(start,end,d/len)
            for(const side of [0,-1.65,1.65]){
              const xx=p[0]+Math.cos(a)*side,zz=p[2]+Math.sin(a)*side
              if(this.collision.obstruction(xx,p[1]+.03,zz,.43)||this.collision.head(xx,p[1]+.03,zz)){good=false;break}
            }
            if(!good)break
          }
          if(good)return{start,end,length:len,natural:false,angle:a}
        }
      }
    }
    throw new Error('安全な探窟足場を配置できません')
  }
  private addWalkway(){
    const r=this.route,b=new Batch(this.material),rot=Math.atan2(r.end[2]-r.start[2],r.end[0]-r.start[0])
    // Step-free planks, rail lights, and a roomy platform at each end. Geometry is separate.
    for(let i=0;i<Math.ceil(r.length);i++){
      const p=interp(r.start,r.end,(i+.5)/Math.ceil(r.length))
      b.box(p[0],-p[1]+.18,p[2],r.length/Math.ceil(r.length)+.04,.36,4.2,i%2?0x957a59:0x87694d,M.Timber,rot,.87)
      if(i%4===0)for(const side of [-1,1]){
        const x=p[0]+Math.cos(r.angle)*side*2.05,z=p[2]+Math.sin(r.angle)*side*2.05
        b.box(x,-p[1]-.54,z,.17,1.08,.17,0x796149,M.Timber)
        b.box(x,-p[1]-1.12,z,.29,.24,.29,0xefd19a,M.Lamp)
      }
    }
    for(const p of [r.start,r.end]){
      b.box(p[0],-p[1]+.18,p[2],5.4,.36,5.4,0x9e8358,M.Timber,rot,.9)
    }
    // Place one or two safe lateral observation decks off the central trail.
    for(const fraction of [.31,.68]){
      for(const side of [fraction<.5?-1:1,fraction<.5?1:-1]){
        const c=interp(r.start,r.end,fraction),a=r.angle
        const p:V=[c[0]+Math.cos(a)*side*4.7,c[1],c[2]+Math.sin(a)*side*4.7]
        let safe=true
        for(let v=-3;v<=3;v+=1)for(let u=-3.2;u<=3.2;u+=.8){
          const x=p[0]+Math.cos(a)*u+Math.sin(a)*v,z=p[2]+Math.sin(a)*u-Math.cos(a)*v
          if(this.collision.obstruction(x,p[1]+.03,z,.42)||this.collision.head(x,p[1]+.03,z))safe=false
        }
        if(!safe)continue
        this.bays.push({p,w:6.5,l:6.2,angle:a})
        for(let j=-3;j<=3;j++){
          b.box(p[0]+Math.sin(a)*j,-p[1]+.19,p[2]-Math.cos(a)*j,1.04,.36,6.5,j%2?0x8e7654:0x987e59,M.Timber,rot,.87)
        }
        for(const f of [-1,1]){
          const x=p[0]+Math.cos(a)*side*3.14+Math.sin(a)*f*2.8,z=p[2]+Math.sin(a)*side*3.14-Math.cos(a)*f*2.8
          b.box(x,-p[1]-.54,z,.2,1.08,.2,0x796149,M.Timber)
          b.box(x,-p[1]-1.13,z,.35,.26,.35,0xe8d39e,M.Lamp)
        }
        break
      }
    }
    this.routeGroup=b.finish();this.routeGroup.name='Explorer survey walkway';this.scene.add(this.routeGroup)
  }
  ground(x:number,z:number,top:number,bottom:number){
    let g=this.collision.floor(x,z,top,bottom)
    if(!this.route.natural){
      const {start:a,end:b}=this.route,dx=b[0]-a[0],dz=b[2]-a[2]
      const along=((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)
      const p=interp(a,b,Math.max(0,Math.min(1,along)))
      const inside=(along>=0&&along<=1&&Math.hypot(x-p[0],z-p[2])<=2.1)||dist([x,0,z],a)<=2.7||dist([x,0,z],b)<=2.7
      if(inside&&p[1]<=top&&p[1]>=bottom)g=Math.max(g,p[1])
      for(const bay of this.bays){
        const a=bay.angle,xx=x-bay.p[0],zz=z-bay.p[2]
        if(Math.abs(xx*Math.cos(a)+zz*Math.sin(a))<=bay.w/2&&Math.abs(xx*Math.sin(a)-zz*Math.cos(a))<=bay.l/2&&bay.p[1]<=top&&bay.p[1]>=bottom)g=Math.max(g,bay.p[1])
      }
    }
    return g
  }
  render(renderer:WebGLRenderer,camera:PerspectiveCamera,seconds:number){
    this.material.uniforms.time.value=seconds
    const g=this.stamp.getObjectByName('gem')!;g.rotation.y=seconds*.9;g.position.y=1.45+.12*Math.sin(seconds*2.1)
    renderer.render(this.scene,camera)
  }
  dispose(){
    const materials=new Set<import('three').Material>()
    this.scene.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>materials.add(m));else materials.add(o.material)}})
    materials.forEach(m=>m.dispose());this.tex.dispose()
  }
}
