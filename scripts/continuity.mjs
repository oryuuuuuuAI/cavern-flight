import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { open } from './browser.mjs'

// Step across each activation boundary without appreciable camera motion.
// Ordinary neighbours 1/60 s apart can differ widely during the rolls and dive.
const airAndLight=[
  4.76,5,8.1,9.7,17.6,18,18.5,19,20,27.7,28,30,39.9,40.7,42,43,52.6,52.9,54,
  68.8,69,77.4,77.6,83,85.2,86.4,86.5,87,96,97,98,99.8,99.9,100,101.62,103.8,
  105,105.4,105.6,106.8,112,113,118,124,124.5,125,126,127,128,130,132,134,135,138
]
const app=await open({width:416,full:true})
try{
  const edges=await app.page.evaluate(()=>window.abyss.engine.world.parts.flatMap(p=>[p.start,p.end]))
  const times=[...new Set([...edges,...airAndLight])].filter(t=>t>0&&t<139).sort((a,b)=>a-b)
  const checks=[]
  for(const time of times){
    const result=await app.page.evaluate(t=>{
      const engine=window.abyss.engine,gl=engine.renderer.getContext()
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      function read(t){
        engine.draw(t)
        const pixels=new Uint8Array(w*h*4)
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        if(gl.getError()!==gl.NO_ERROR)throw Error('Readback failed at '+t)
        return pixels
      }
      const a=read(t-.000001),b=read(t+.000001)
      let sum=0,large=0
      for(let i=0;i<a.length;i+=4){
        const delta=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3
        sum+=delta
        if(delta>60)large++
      }
      return {time:t,mean:sum/(w*h),changedFraction:large/(w*h)}
    },time)
    app.assertOK()
    checks.push(result)
  }
  await mkdir('out',{recursive:true})
  await writeFile('out/continuity.json',JSON.stringify(checks,null,2)+'\n')
  // Allow subpixel edge rasterisation and depth quantisation, while catching
  // a visible piece of geometry appearing or a sudden change in exposure.
  const suspect=checks.filter(s=>s.mean>.5||s.changedFraction>.001)
  console.log('Tested',times.length,'boundaries. Largest mean RGB difference:',
    Math.max(...checks.map(s=>s.mean)).toFixed(3),'of 255')
  if(suspect.length)console.table(suspect)
  assert.equal(suspect.length,0,'Inspect the indicated transitions')
}finally{
  await app.close()
}
