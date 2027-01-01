import {Euler,PerspectiveCamera,Vector3,WebGLRenderer} from 'three'
import {StageScene} from './terrain'
import {stations} from './stations'
import './style.css'
const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id)! as T
const canvas=el<HTMLCanvasElement>('view')
const loading=el('loading'),start=el<HTMLButtonElement>('start'),panel=el('panel'),marker=el('marker')
const key=new Set<string>();let stage:StageScene|undefined,index=0,started=false,busy=false,flight=false,low=false
let yaw=0,pitch=0,vy=0,onGround=true,toastTimer=0,ignoreLockedUntil=0
const player=new Vector3(),camera=new PerspectiveCamera(72,1,.06,1600)
let renderer:WebGLRenderer
let joystick={x:0,y:0},jumpHeld=false,descendHeld=false,sprintHeld=false
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(v,b))
const saveKey='cavern-explorer-stamps-v1'
function readSaved(){try{const a:unknown=JSON.parse(localStorage.getItem(saveKey)??'[]');return new Set<number>(Array.isArray(a)?a.filter(x=>Number.isInteger(x)&&x>=0&&x<stations.length):[])}catch{return new Set<number>()}}
const collected=readSaved()
const debug={get station(){return index},get player(){return player.toArray()},get route(){return stage?.route},get ready(){return !!stage&&!busy},get render(){return renderer?.info.render},get stamps(){return [...collected]},get collision(){return stage?.collision.count},get flight(){return flight},get error(){return el('error').hidden?'':el('error').textContent}}
Object.defineProperty(window,'cavernStatus',{value:debug,enumerable:false})
function save(){try{localStorage.setItem(saveKey,JSON.stringify([...collected]))}catch{/* Private browsing may disable storage. */}}
function showToast(message:string){el('toast').textContent=message;el('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>el('toast').classList.remove('visible'),3000)}
function resize(){
  const w=window.innerWidth,h=window.innerHeight,cap=low?760:1280
  const ratio=Math.min(1,cap/Math.max(w,h))
  renderer.setPixelRatio(1);renderer.setSize(Math.max(1,Math.round(w*ratio)),Math.max(1,Math.round(h*ratio)),false)
  camera.aspect=w/h;camera.updateProjectionMatrix()
}
function updateJournal(){
  el('count').textContent=collected.size+'/10'
  el('progress').style.width=collected.size*10+'%'
  const nav=el('stations');nav.replaceChildren()
  stations.forEach((s,i)=>{
    const b=document.createElement('button');b.className=i===index?'active':'';b.dataset.station=String(i)
    b.innerHTML='<span class="station-index">'+String(i+1).padStart(2,'0')+'</span><span><b class="station-title">'+s.name+'</b><small class="station-depth">'+s.label.split(' · ')[0]+'</small></span><span class="station-check">'+(collected.has(i)?'◆':'◇')+'</span>'
    b.addEventListener('click',()=>{if(i===index){closeJournal();return}void loadStage(i)})
    nav.append(b)
  })
  el('objective').textContent=collected.has(index)?'この地点の探窟印は取得済み':'金色の探窟印に近づこう'
  el('journal-info').textContent=collected.size===10?'全10地点の探窟印を集めました！':collected.size+' / 10 個の探窟印を記録済み'
}
function openJournal(){if(busy)return;document.exitPointerLock?.();key.clear();panel.hidden=false;updateJournal()}
function closeJournal(){panel.hidden=true;key.clear()}
function reset(){
  if(!stage)return
  const p=stage.route.start;player.set(...p);vy=0;onGround=true
  yaw=stage.route.angle;pitch=0;flight=false;el('flight').textContent='◇ 歩行';key.clear();joystick={x:0,y:0};el('stick').querySelector('i')!.style.transform=''
  jumpHeld=false;descendHeld=false;sprintHeld=false
}
async function loadStage(n:number){
  if(busy)return;busy=true;closeJournal();loading.hidden=false;start.disabled=true;el('loading-text').textContent=stations[n].name+' の地形を準備中'
  await new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))
  try{
    stage?.dispose();stage=undefined
    stage=new StageScene(stations[n]);index=n;reset()
    el('station-number').textContent=String(n+1).padStart(2,'0')+' / 10'
    el('station-name').textContent=stations[n].name;el('depth').textContent=stations[n].label
    updateJournal();loading.hidden=true;start.disabled=false;start.textContent='探窟を始める  →';el('error').hidden=true
  }catch(e){
    console.error(e);loading.hidden=true;el('error').hidden=false;el('error').textContent='地形を表示できませんでした。ブラウザを再読み込みしてお試しください。 '+String(e)
  }finally{busy=false}
}
function toggleFlight(){if(!stage||busy)return;flight=!flight;vy=0;el('flight').textContent=flight?'◈ 飛行':'◇ 歩行';showToast(flight?'自由飛行：Spaceで上昇、Ctrlで下降':'歩行モード：足場に戻るには「復帰」')}
function lock(){if(!started||busy||!panel.hidden)return;try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{/* Drag look remains usable. */}}
start.addEventListener('click',()=>{if(!stage)return;started=true;el('intro').hidden=true;showToast('金色の探窟印を目指そう');})
el('journal').onclick=()=>panel.hidden?openJournal():closeJournal()
el('close').onclick=closeJournal
el('reset').onclick=()=>{reset();showToast('出発地点へ復帰しました')}
el('flight').onclick=toggleFlight
el('quality').onclick=()=>{low=!low;el('quality').textContent=low?'画質: 軽量':'画質: 標準';resize()}
el('lock').onclick=lock
window.addEventListener('resize',resize)
window.addEventListener('blur',()=>{key.clear();jumpHeld=descendHeld=sprintHeld=false;joystick={x:0,y:0}})
document.addEventListener('keydown',e=>{
  if(!started||busy)return
  const k=e.code
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyF','KeyJ','KeyR'].includes(k))e.preventDefault()
  if(k==='KeyJ'&&!e.repeat){panel.hidden?openJournal():closeJournal();return}
  if(!panel.hidden)return
  if(k==='KeyF'&&!e.repeat)toggleFlight()
  if(k==='KeyR'&&!e.repeat)reset()
  key.add(k)
})
document.addEventListener('keyup',e=>key.delete(e.code))
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas)key.clear();else ignoreLockedUntil=performance.now()+220;el('lock').textContent=document.pointerLockElement===canvas?'Escで解除':'視点を固定'})
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&started&&!busy&&panel.hidden&&performance.now()>ignoreLockedUntil&&Math.abs(e.movementX)<130&&Math.abs(e.movementY)<130){yaw+=e.movementX*.0024;pitch=clamp(pitch-e.movementY*.0024,-1.45,1.45)}})
let drag:number|null=null,lastX=0,lastY=0
canvas.addEventListener('pointerdown',e=>{if(!started||busy||!panel.hidden||document.pointerLockElement===canvas)return;drag=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)})
canvas.addEventListener('pointermove',e=>{if(drag!==e.pointerId)return;yaw+=(e.clientX-lastX)*.005;pitch=clamp(pitch-(e.clientY-lastY)*.005,-1.45,1.45);lastX=e.clientX;lastY=e.clientY})
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if((e as PointerEvent).pointerId===drag)drag=null})
const stick=el('stick');let stickID:number|null=null
function stickMove(e:PointerEvent){const b=stick.getBoundingClientRect(),x=e.clientX-(b.left+b.width/2),y=e.clientY-(b.top+b.height/2),max=b.width*.32,len=Math.max(1,Math.hypot(x,y)/max)
  joystick={x:clamp(x/len/max,-1,1),y:clamp(-y/len/max,-1,1)};stick.querySelector('i')!.style.transform='translate('+x/len+'px,'+y/len+'px)'}
stick.onpointerdown=e=>{stickID=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e)}
stick.onpointermove=e=>{if(e.pointerId===stickID)stickMove(e)}
const stickEnd=(e:PointerEvent)=>{if(e.pointerId===stickID){stickID=null;joystick={x:0,y:0};stick.querySelector('i')!.style.transform=''}}
stick.onpointerup=stickEnd;stick.onpointercancel=stickEnd;stick.onlostpointercapture=stickEnd
function hold(id:string,cb:(b:boolean)=>void){const b=el(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);cb(true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>cb(false)}
hold('jump',b=>jumpHeld=b);hold('descend',b=>descendHeld=b);hold('sprint',b=>sprintHeld=b)
function move(dt:number){
  if(!stage||!started||busy||!panel.hidden)return
  const s=stage
  const pressed=(...codes:string[])=>codes.some(c=>key.has(c))
  let f=Number(pressed('KeyW','ArrowUp'))-Number(pressed('KeyS','ArrowDown'))+joystick.y
  let strafe=Number(pressed('KeyD','ArrowRight'))-Number(pressed('KeyA','ArrowLeft'))+joystick.x
  const mag=Math.max(1,Math.hypot(f,strafe));f/=mag;strafe/=mag
  const run=pressed('ShiftLeft','ShiftRight')||sprintHeld
  const speed=s.s.pace*(flight?3:1)*(run?1.9:1)
  const dx=(Math.sin(yaw)*f+Math.cos(yaw)*strafe)*speed*dt,dz=(-Math.cos(yaw)*f+Math.sin(yaw)*strafe)*speed*dt
  if(flight){
    player.x+=dx;player.z+=dz
    player.y+=(Number(pressed('Space')||jumpHeld)-Number(pressed('ControlLeft','ControlRight')||descendHeld))*speed*dt
    const [x,y,z]=s.s.seed;player.x=clamp(player.x,x-225,x+225);player.z=clamp(player.z,z-225,z+225);player.y=clamp(player.y,y-150,y+150)
  }else{
    const tryMove=(x:number,z:number)=>{
      const floor=s.ground(x,z,player.y+.58,player.y-1.1)
      const ny=Number.isFinite(floor)?Math.max(player.y,floor):player.y
      if(s.collision.obstruction(x,ny+.02,z,.32)||s.collision.head(x,ny+.03,z))return
      if(Number.isFinite(floor)&&floor>player.y+.04&&vy<=0)player.y=floor
      player.x=x;player.z=z
    }
    if(dx||dz){tryMove(player.x+dx,player.z);tryMove(player.x,player.z+dz)}
    if(onGround&&(pressed('Space')||jumpHeld)){vy=6.8;onGround=false}
    const oldY=player.y
    vy-=17*dt;player.y+=vy*dt
    const floor=s.ground(player.x,player.z,oldY+.08,player.y-.18)
    if(vy<=0&&Number.isFinite(floor)&&player.y<=floor+.06){player.y=floor;vy=0;onGround=true}else onGround=false
    const p=s.route.start
    if(player.y<p[1]-42||Math.hypot(player.x-p[0],player.z-p[2])>82){reset();showToast('安全な出発地点へ復帰しました')}
  }
  const target=s.stampPos
  if(Math.hypot(player.x-target.x,player.z-target.z)<1.85&&Math.abs(player.y-target.y)<2.1&&!collected.has(index)){
    collected.add(index);save();updateJournal();showToast(collected.size===10?'全10個コンプリート！おめでとう！':'探窟印を獲得！ '+s.s.name+'  '+collected.size+'/10')
  }
}
let last=performance.now()
function tick(now:number){
  requestAnimationFrame(tick);const dt=Math.min(.16,(now-last)/1000);last=now
  if(!stage||busy||el('error').hidden===false)return
  if(started){const steps=Math.max(1,Math.ceil(dt/.025));for(let i=0;i<steps;i++)move(dt/steps)}
  camera.position.copy(player);camera.position.y+=1.68
  camera.quaternion.setFromEuler(new Euler(pitch,-yaw,0,'YXZ'));camera.updateMatrixWorld()
  stage.render(renderer,camera,now/1000)
  const target=stage.stampPos.clone();target.y+=2.4
  const d=target.distanceTo(camera.position)
  el('direction').textContent=collected.has(index)?'手帳から次の地点に移動できます':'探窟印まで '+Math.round(d)+'m'
  const local=target.clone().applyMatrix4(camera.matrixWorldInverse)
  const p=target.project(camera)
  marker.hidden=collected.has(index)||local.z>=0||Math.abs(p.x)>1||Math.abs(p.y)>1||!started
  if(!marker.hidden){marker.style.left=((p.x+1)*50)+'%';marker.style.top=((1-p.y)*50)+'%';marker.querySelector('small')!.textContent=Math.round(d)+'m'}
}
try{
  renderer=new WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
  renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{const msg=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment)].join('\n');console.error(msg);el('error').hidden=false;el('error').textContent='WebGLの描画に失敗しました。 '+msg}
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();el('error').hidden=false;el('error').textContent='描画が中断されました。再読み込みしてください。'})
  low=matchMedia('(pointer:coarse)').matches;if(low)el('quality').textContent='画質: 軽量'
  resize();void loadStage(0);requestAnimationFrame(tick)
}catch(e){el('error').hidden=false;el('error').textContent='WebGL 2対応のブラウザが必要です。 '+String(e)}
