import { mkdir, writeFile } from 'node:fs/promises'
import { open } from './browser.mjs'

const times=process.argv.slice(2).map(Number)
if(!times.length)for(let i=0;i<139;i+=2)times.push(i)
const width=Number(process.env.WIDTH||640)
const dir=process.env.DIR||'out/checks'
await mkdir(dir,{recursive:true})
const start=performance.now()
const app=await open({width,start:Math.min(...times),end:Math.max(...times),full:true})
try{
  console.log('World ready',Math.round(performance.now()-start),'ms')
  for(const t of times){
    const begin=performance.now()
    const png=await app.still(t)
    await writeFile(dir+'/'+String(t).padStart(3,'0')+'.png',png)
    console.log(t,Math.round(performance.now()-begin)+'ms')
  }
} finally {await app.close()}
