import { open } from './browser.mjs'
import { mkdir,writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const args=process.argv.slice(2).filter(arg=>arg!=='--geometry')
const start=Number(args[0]??0),end=Number(args[1]??139)
assert.ok(start>=0&&end<=139&&start<end,'Use an interval inside 0..139')
const app=await open({width:480,start,end,full:true})
try{
  const result=await app.page.evaluate(([a,b])=>window.abyss.audit(a,b),[start,end])
  await mkdir('out',{recursive:true})
  await writeFile('out/path.json',JSON.stringify(result,null,2)+'\n')
  const bad=result.filter(r=>r.hitCount>0)
  console.table(result.map(({name,quads,hitCount,closest,time})=>({name,quads,hitCount,
    clearance:closest<2?closest.toFixed(3):'>=2',at:time<0?'':time.toFixed(3)})))
  for(const b of bad)console.log(b.name,b.issues.slice(0,8))
  if(!process.argv.includes('--geometry')){
    const samples=[6.75,21.8,32.1,47.2,74,91.8,99.9,103.4,120.3,135.7]
      .filter(t=>t>=start&&t<=end)
    if(!samples.length)samples.push((start+end)*.5)
    const first=new Map()
    for(const t of samples)first.set(t,await app.still(t))
    await app.still(end)
    await app.still(start)
    // Alternate between the bottom and the top to invalidate visibility
    // and shadow caches in a different order from the linear first pass.
    for(let i=0;i<samples.length;i++){
      const t=samples[i%2 ? (i-1)/2 : samples.length-1-i/2]
      const second=await app.still(t)
      assert.ok(first.get(t).equals(second),'Non-deterministic seek at t='+t)
    }
    console.log('Reproducible seeks at '+samples.length+' timestamps')
  }
  app.assertOK()
  assert.equal(bad.length,0,'Camera intersects geometry')
} finally{await app.close()}
