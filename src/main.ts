import { Engine } from './engine'
import { chapters, length } from './path'

const $=<T extends HTMLElement>(s:string)=>document.querySelector<T>(s)!
const canvas=$<HTMLCanvasElement>('canvas')
const params=new URLSearchParams(location.search)
const offline=params.has('capture')
const selector=$<HTMLSelectElement>('#quality')
const width=Number(params.get('width'))||960
selector.value=String(width)
selector.onchange=()=>{
  params.set('width',selector.value)
  params.set('t',String(now))
  location.search=params.toString()
}
const initial=Number(params.get('t'))||0
let now=Math.max(0,Math.min(length,initial)), playing=false, last=0, tick=0
const load=$('#loading')
if(offline)document.body.classList.add('capture')
const timeline=$<HTMLInputElement>('input')
const play=$('#play')
function showError(e:unknown) {
  load.hidden=false
  load.textContent='描画に失敗しました。WebGL 2 が利用できるブラウザで再読み込みしてください。'
  console.error(e)
}
window.addEventListener('error',e=>showError(e.error))
function player(engine:Engine) {
  const buttons=chapters.map(([time,title])=>{
    const btn=document.createElement('button')
    btn.textContent=title
    btn.onclick=()=>seek(time)
    $('nav').append(btn)
    return btn
  })
  function draw(){
    engine.draw(now)
    timeline.value=String(now)
    timeline.style.setProperty('--at',now*100/length+'%')
    const dec=Math.round(now*10)
    $('output').textContent=Math.floor(dec/600)+':'+(dec%600/10).toFixed(1).padStart(4,'0')
    buttons.forEach((b,i)=>b.setAttribute('aria-current',String(now>=chapters[i][0] && now<(chapters[i+1]?.[0]??140))))
  }
  function frame(ts:number){
    if(!playing)return
    now=Math.min(length,now+Math.max(0,ts-last)/1000)
    last=ts
    draw()
    if(now>=length)toggle()
    else tick=requestAnimationFrame(frame)
  }
  function toggle(){
    playing=!playing
    if(playing&&now>=length)now=0
    last=performance.now()
    if(playing)tick=requestAnimationFrame(frame)
    else cancelAnimationFrame(tick)
    play.setAttribute('aria-label',playing?'一時停止':'再生')
    $('#symbol').setAttribute('d',playing?'M4 3h4v14H4zm8 0h4v14h-4z':'M5 2.5 17 10 5 17.5Z')
  }
  function seek(t:number){
    now=Math.max(0,Math.min(length,t))
    last=performance.now()
    draw()
  }
  play.onclick=toggle
  canvas.onclick=toggle
  $('#expand').onclick=()=>$('#player').requestFullscreen()
  timeline.oninput=()=>seek(+timeline.value)
  document.addEventListener('keydown',e=>{
    if(e.target instanceof HTMLSelectElement)return
    if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();toggle()}
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
      e.preventDefault()
      seek(now+(e.shiftKey?1/60:1)*(e.code==='ArrowRight'?1:-1))
    }
  })
  draw()
}
function init(){
  const range=[Number(params.get('start')),Number(params.get('end')??139)]
  const engine=new Engine(canvas,width,Math.round(width*9/16),range,offline||width>=960?1:0)
  if(offline){
    const gl=engine.renderer.getContext()
    const pixels=new Uint8Array(canvas.width*canvas.height*4)
    function render(t:number){
      engine.draw(t)
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      const err=gl.getError()
      if(err!==gl.NO_ERROR)throw Error('WebGL error '+err)
    }
    Object.assign(window,{abyss:{
      still(t:number){render(t);return canvas.toDataURL('image/png').split(',')[1]},
      async send(t:number,frame:number){
        render(t)
        // Blob snapshots the same RGBA bytes without duplicating the entire
        // binary upload as a protocol string in Chromium's debugger.
        const result=await fetch('/__frame/'+frame,{method:'POST',body:new Blob([pixels])})
        if(!result.ok)throw Error('Frame rejected: '+result.status)
      },
      audit:async(from=range[0],to=range[1])=> (await import('./audit')).audit(engine.world,from,to),
      stats:()=>engine.world.parts.map(p=>[p.group.name,p.group.children.length]),
      engine
    }})
  } else player(engine)
  load.hidden=true
}
requestAnimationFrame(()=>requestAnimationFrame(init))
