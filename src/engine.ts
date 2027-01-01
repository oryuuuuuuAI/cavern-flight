import {
  AdditiveBlending, BufferAttribute, BufferGeometry, DepthTexture, DoubleSide,
  Matrix4, Mesh, MeshBasicMaterial, NearestFilter, OrthographicCamera, PerspectiveCamera,
  PlaneGeometry, Points, Scene, ShaderMaterial, Vector2, Vector3, Vector4,
  WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { atlas, noiseMap } from './atlas'
import { look } from './look'
import { clamp, random, smooth } from './math'
import { place } from './path'
import * as shader from './shaders'
import { World } from './world'

type Zone = [from:number,to:number,x:number,d:number,z:number,width:number,strength:number]
const sunZones:Zone[]=[
  [0,4.76,0,0,30,1100,.45],
  [4.76,9.7,0,0,306,164,.52],
  [9.7,17.6,0,55,0,665,.36],
  [17.6,27.7,30,355,-77,436,.37],
  [27.7,40.7,0,755,0,455,.35],
  [40.7,52.6,0,1190,0,440,.29],
  [52.6,68.8,0,1910,0,585,.22],
  [68.8,77.6,0,2220,0,199,.115],
  [77.6,86.4,0,2410,-120,560,.29],
  [86.4,97,0,2650,-470,290,.38],
  [97,99.88,0,2669,-470,64,.34],
  [105,112,-5,2900,-550,452,.41],
  [112,118,0,3160,-605,450,.36],
  [118,125,0,3470,-600,367,.48],
  [125,135,0,3790,-600,443,.51],
]

// centre depth, half-thickness, noise wavelength, extinction, colour, cutoff, profile
type Clouds=[number,number,number,number,number,number,number]
function weather(t:number,d:number):Clouds {
  if(t<19){
    const height=139-21*smooth(13,16,t)+68*smooth(16,18.56,t)
    return [height,40,32,3.74,0xc7c7d1,.409,1]
  }
  if(t<28)return [d+73,64,52,1.21,0x89a9af,.423,0]
  if(t<39.9)return [838,38,49,2.23,0xaa8095,.406,4]
  if(t<52.25){
    const center=Math.min(1556,d+215-43*smooth(42,46,t))
    return [center,116,36,5.3,0xcccbcc,.357,2]
  }
  if(t<69)return [d+108,89,64,1.02,0x7ca0af,.446,0]
  if(t<77.4)return [2206,20,36,.48,0xa7babc,.471,0]
  if(t<83)return [2346,56,56,.72,0x829bad,.44,0]
  if(t<87)return [2510,61,44,.71,0x7b708d,.46,0]
  if(t<105)return [2610,60,52,0,0,.5,0]
  if(t<113)return [2994,68,59,2.29,0xeee7e3,.385,5]
  if(t<124.5)return [d+114,47,56,.89,0xe8d4c8,.482,0]
  return [3951,41,28,8.6,0xafabb7,.387,3]
}
function strength(t:number){
  if(t<19) return 1.-.58*smooth(16.2,18,t)-.42*smooth(18,19,t)
  // Smooth the small changes in the distant mist between the permanent banks.
  if(t>50.28&&t<52.25)return smooth(52.25,50.28,t)
  for(const x of [19,28,39.9,52.25,69,77.4,83,87,105,113,124.5])
    if(Math.abs(t-x)<.92) return smooth(0,.92,Math.abs(t-x))
  return 1
}

function makeTarget(w:number,h:number,depth=false) {
  const target=new WebGLRenderTarget(w,h,{depthBuffer:depth,stencilBuffer:false})
  if(depth) {
    target.depthTexture=new DepthTexture(w,h)
    target.depthTexture.minFilter=target.depthTexture.magFilter=NearestFilter
  }
  return target
}
function dust(depth:DepthTexture){
  const group=new Scene()
  const rand=random(1117)
  const sets=[
    [27,40,2350,0,695,0,173,152,173,0xffefb9,.26,.8,.87],
    [78,85,1800,0,2372,-122,170,120,154,0xffefba,.24,.76,.95],
    [99.8,105.6,7500,0,2721,-458,43,58,38,0xd7f4ff,.099,.83,.59],
    [105,120,2600,0,3070,-591,141,345,152,0xffdd8f,.21,.61,.58],
    [132,138,426,0,4080,-600,193,143,193,0xd1dfff,.86,.86,.07]
  ]
  const animated=sets.map(([start,end,n,x,d,z,w,h,l,col,r,opacity,drift])=>{
    const positions=[],sizes=[],phases=[]
    for(let i=0;i<n;i++){
      positions.push(x+rand(-w,w),-d+rand(-h,h),z+rand(-l,l))
      sizes.push(rand(.47,1.6)*r*2.8)
      phases.push(rand(0,100))
    }
    const geo=new BufferGeometry()
    geo.setAttribute('position',new BufferAttribute(new Float32Array(positions),3))
    geo.setAttribute('size',new BufferAttribute(new Float32Array(sizes),1))
    geo.setAttribute('phase',new BufferAttribute(new Float32Array(phases),1))
    const uni={
      t:{value:0},height:{value:1},color:{value:new Vector3(col>>16,col>>8&255,col&255).divideScalar(255)},
      solids:{value:depth},drift:{value:drift},opacity:{value:opacity},
    }
    const mat=new ShaderMaterial({vertexShader:shader.particleVertex,fragmentShader:shader.particleFragment,
      uniforms:uni,blending:AdditiveBlending,transparent:true,depthWrite:false})
    const obj=new Points(geo,mat)
    group.add(obj)
    return (t:number,height:number)=>{
      obj.visible=t>=start&&t<end
      uni.t.value=t;uni.height.value=height
      uni.opacity.value=opacity*smooth(start,start+.53,t)*smooth(end,end-.9,t)
    }
  })
  return {group,animate:(t:number,height:number)=>animated.forEach(f=>f(t,height))}
}

export class Engine {
  renderer:WebGLRenderer
  world:World
  cam=new PerspectiveCamera(70,16/9,.06,2050)
  readonly errors:string[]=[]
  private scene:WebGLRenderTarget
  private haze:WebGLRenderTarget
  private glowX:WebGLRenderTarget
  private glowY:WebGLRenderTarget
  private depth=makeTarget(2048,2048,true)
  private dust:ReturnType<typeof dust>
  private lighting:WebGLRenderTarget
  private surfacePass:ShaderMaterial
  private common
  private screen=new Scene()
  private screenCam=new OrthographicCamera(-1,1,1,-1,0,2)
  private quad=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial())
  private shadowCam=new OrthographicCamera()
  private shade=new MeshBasicMaterial({side:DoubleSide,colorWrite:false})
  private shadowIndex=-1
  private cloudPass:ShaderMaterial
  private finishPass:ShaderMaterial
  private blurPass:ShaderMaterial
  constructor(canvas:HTMLCanvasElement, w:number,h:number,range=[0,139], private quality=1){
    const renderer=this.renderer=new WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,
      powerPreference:'high-performance',alpha:false})
    renderer.debug.onShaderError=(gl,p,v,f)=>{
      const msg=[gl.getProgramInfoLog(p),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f)].join('\n')
      this.errors.push(msg)
      console.error(msg)
    }
    canvas.addEventListener('webglcontextlost',()=>{this.errors.push('WebGL context lost')})
    renderer.setSize(w,h,false)
    const scale=quality>0?3:5
    const scene=this.scene=makeTarget(w,h,true)
    this.dust=dust(scene.depthTexture!)
    const lighting=this.lighting=makeTarget(w,h)
    const haze=this.haze=makeTarget(Math.ceil(w/scale),Math.ceil(h/scale))
    this.glowX=makeTarget(Math.ceil(w/4),Math.ceil(h/4))
    this.glowY=makeTarget(Math.ceil(w/4),Math.ceil(h/4))
    const u=this.common={
      t:{value:0},uNoise:{value:noiseMap()},fogColor:{value:new Vector3()},reach:{value:1000},
      image:{value:lighting.texture},blocks:{value:scene.texture},zBuffer:{value:scene.depthTexture},pixel:{value:new Vector2(1/w,1/h)},
      eye:{value:this.cam.position},forward:{value:new Vector3()},side:{value:new Vector3()},up:{value:new Vector3()},
      planes:{value:new Vector2()},grade:{value:new Vector4()},lit:{value:0},stars:{value:0},
      cloud:{value:new Vector4()},tint:{value:new Vector4()},shape:{value:0},cloudMix:{value:1},
      glow:{value:this.glowY.texture},aerial:{value:haze.texture},
      shadowMapLocal:{value:this.depth.depthTexture},shadowView:{value:new Matrix4()},shadowPower:{value:0},
    }
    const material=new ShaderMaterial({vertexShader:shader.blockVertex,fragmentShader:shader.blockFragment,
      uniforms:{...u,atlas:{value:atlas()}},side:DoubleSide})
    this.world=new World(material,range)
    this.screen.add(this.quad)
    this.quad.frustumCulled=false
    this.surfacePass=new ShaderMaterial({vertexShader:shader.screenVertex,fragmentShader:shader.surfaceFragment,uniforms:u})
    this.cloudPass=new ShaderMaterial({vertexShader:shader.screenVertex,fragmentShader:shader.cloudFragment,uniforms:u})
    this.finishPass=new ShaderMaterial({vertexShader:shader.screenVertex,fragmentShader:shader.finishFragment,uniforms:u})
    this.blurPass=new ShaderMaterial({vertexShader:shader.screenVertex,fragmentShader:shader.blurFragment,
      uniforms:{image:{value:scene.texture},stepUV:{value:new Vector2()},threshold:{value:1}}})
  }
  private shadow(t:number){
    const index=sunZones.findIndex(([a,b])=>t>=a&&t<b)
    const u=this.common
    u.shadowPower.value=0
    if(index<0||this.quality<0)return
    const [from,to,x,d,z,w,power]=sunZones[index]
    u.shadowPower.value=power*(from?smooth(from,from+.45,t):1)*smooth(to,to-.45,t)
    if(index===this.shadowIndex)return
    const light=this.shadowCam
    const width=w*.5
    light.left=-width;light.right=width;light.top=width;light.bottom=-width
    light.near=.5; light.far=w*1.91
    light.position.set(x+w*.39,-d+w*.88,z+w*.22)
    light.lookAt(x,-d,z)
    light.updateProjectionMatrix()
    light.updateMatrixWorld()
    u.shadowView.value.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
    this.world.setTime((from+to)/2)
    for(const p of this.world.parts) if(p.animation||p.group.name.startsWith('light:'))p.group.visible=false
    this.world.scene.overrideMaterial=this.shade
    this.renderer.setRenderTarget(this.depth)
    this.renderer.render(this.world.scene,light)
    this.world.scene.overrideMaterial=null
    this.shadowIndex=index
  }
  draw(seconds:number){
    const t=clamp(seconds,0,139)
    const cam=this.cam, gl=this.renderer
    const u=this.common
    place(cam,t)
    this.shadow(t)
    this.world.setTime(t)
    this.dust.animate(t,this.scene.height)
    const l=look(t), tf=Math.tan(cam.fov*Math.PI/360)
    u.t.value=t; u.reach.value=l.far;u.fogColor.value.copy(l.fog)
    u.forward.value.set(0,0,-1).applyQuaternion(cam.quaternion)
    u.up.value.set(0,tf,0).applyQuaternion(cam.quaternion)
    u.side.value.set(tf*cam.aspect,0,0).applyQuaternion(cam.quaternion)
    u.planes.value.set(cam.near,cam.far)
    u.grade.value.set(l.exposure,l.shafts,l.bloom,l.contrast)
    u.lit.value=smooth(16,5,t)
    u.stars.value=smooth(136.48,137.95,t)
    const [d,h,f,v,c,k,g]=weather(t,-cam.position.y)
    u.cloud.value.set(d,h,f,v)
    u.tint.value.set((c>>16)/255,(c>>8&255)/255,(c&255)/255,k)
    u.shape.value=g;u.cloudMix.value=strength(t)
    gl.setRenderTarget(this.scene)
    gl.render(this.world.scene,cam)
    const pass=(mat:ShaderMaterial,out:WebGLRenderTarget|null)=>{
      this.quad.material=mat
      gl.setRenderTarget(out)
      gl.render(this.screen,this.screenCam)
    }
    pass(this.surfacePass,this.lighting)
    gl.autoClear=false
    gl.render(this.dust.group,cam)
    gl.autoClear=true
    pass(this.cloudPass,this.haze)
    const blur=this.blurPass.uniforms
    blur.image.value=this.lighting.texture; blur.stepUV.value.set(1.8/this.glowX.width,0); blur.threshold.value=1
    pass(this.blurPass,this.glowX)
    blur.image.value=this.glowX.texture; blur.stepUV.value.set(0,1.8/this.glowX.height); blur.threshold.value=0
    pass(this.blurPass,this.glowY)
    pass(this.finishPass,null)
    if(this.errors.length)throw Error(this.errors.join('\n'))
  }
}
