import { parseArgs } from 'node:util'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawn, execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, rename, rmdir, unlink, writeFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { open, browserPath } from './browser.mjs'
import { cadence, ffmpeg, ffprobe, quiet, run, verify } from './video.mjs'

const {values}=parseArgs({options:{
  fps:{type:'string',default:'60'}, start:{type:'string',default:'0'}, end:{type:'string',default:'139'},
  output:{type:'string'},scale:{type:'string',default:'2'},crf:{type:'string',default:'16'},
  chunk:{type:'string',default:'5'},help:{type:'boolean',short:'h'},
}})
if(values.help){
  console.log('npm run render -- [--start 0 --end 139] [--fps 30|60] [--scale 1|1.5|2] [--crf 16] [--chunk 5] [--output out/abyss.mp4]')
  process.exit()
}
const fps=+values.fps,start=+values.start,end=+values.end,crf=+values.crf,scale=+values.scale
const count=Math.round((end-start)*fps),chunk=+values.chunk*fps
assert.ok([30,60].includes(fps),'Use --fps 30 or --fps 60')
assert.ok(start>=0&&start<end&&end<=139&&count>0,'Use 0 <= start < end <= 139')
assert.ok(Math.abs((end-start)*fps-count)<.00001,'Range must span a whole number of frames')
assert.ok([1,1.5,2].includes(scale),'Use --scale 1, 1.5 or 2')
assert.ok(Number.isInteger(crf)&&crf>=1&&crf<=40,'Use an integer CRF between 1 and 40')
assert.ok(Number.isInteger(chunk)&&chunk>0,'Chunk length must span a positive integer number of frames')
const width=1280*scale,height=720*scale
const full=start===0&&end===139
const output=resolve(values.output||(full?'out/abyss.mp4':'out/test.mp4'))
assert.ok(output.endsWith('.mp4'),'Output must end with .mp4')
await mkdir(dirname(output),{recursive:true})

// Include code, runtime and capture settings in the key. Old work can only be
// resumed when the next frame belongs to precisely the same version of the film.
const hash=createHash('sha256')
for(const dir of ['src','scripts']){
  for(const name of (await readdir(dir,{recursive:true})).sort()){
    if(!/\.(ts|css|mjs)$/.test(name))continue
    hash.update(name).update(await readFile(join(dir,name)))
  }
}
for(const file of ['index.html','package.json','package-lock.json','vite.config.mjs'])hash.update(await readFile(file))
for(const [bin,flag] of [[browserPath(),'--version'],[ffmpeg,'-version'],[ffprobe,'-version']])
  hash.update(execFileSync(bin,[flag]))
hash.update(JSON.stringify([process.version,start,end,fps,scale,crf,chunk,process.env.ABYSS_GPU]))
const cache=join(dirname(output),'.'+basename(output)+'-'+hash.digest('hex').slice(0,16))
await mkdir(cache,{recursive:true})
const totalStart=performance.now()
const parts=Array.from({length:Math.ceil(count/chunk)},(_,i)=>{
  const from=i*chunk,to=Math.min(count,from+chunk),name=String(i).padStart(5,'0')+'.mp4'
  return {from,to,name,path:join(cache,name)}
})
let app,writer,expected=0,rendered=0
async function receive(index,buffer){
  assert.equal(index,expected,'Unexpected frame number')
  assert.equal(buffer.length,width*height*4,'Truncated frame')
  assert.ok(writer?.writable,'ffmpeg is not accepting frames')
  await new Promise((ok,fail)=>writer.write(buffer,e=>e?fail(e):ok()))
  expected++
}
const videoFilter='vflip,scale=1280:720:in_range=pc:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p'
async function capture({from,to,path}){
  if(!app)app=await open({width,full:true,onFrame:receive})
  const temp=path+'.partial.mp4'
  // Start the black tail on an intra frame so no residual star can be
  // carried into the last second by motion prediction.
  const black=Math.ceil((138-start)*fps-.000001)
  const ending=black>from&&black<to?['-force_key_frames','expr:eq(n,'+(black-from)+')']:[]
  const ff=spawn(ffmpeg,[...quiet,
    '-f','rawvideo','-pixel_format','rgba','-video_size',width+'x'+height,'-framerate',String(fps),'-i','pipe:0',
    '-an','-filter_threads','2','-vf',videoFilter,'-c:v','libx264','-profile:v','high',
    '-preset','slow','-crf',String(crf),'-threads','3','-g',String(fps*2),'-bf','3',
    ...ending,'-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
    '-video_track_timescale','60000','-movflags','+faststart',temp],
    {stdio:['pipe','ignore','inherit']})
  let failed
  writer=ff.stdin
  writer.on('error',e=>{failed=e})
  ff.on('error',e=>{failed=e})
  const result=new Promise(resolve=>ff.on('close',code=>resolve(code)))
  expected=from
  try{
    for(let i=from;i<to;i++){
      if(failed)throw failed
      await app.frame(i,start+i/fps)
      assert.equal(expected,i+1,'Frame submission was not acknowledged')
      rendered++
      // Retire completed uploads on long software renders. No simulation
      // state depends on the wall time between two frames.
      if(rendered%30===0)await app.page.requestGC()
      if(rendered===1||rendered%30===0||i+1===to){
        const elapsed=(performance.now()-totalStart)/1000
        const eta=elapsed*(count-i-1)/rendered
        console.log(new Date().toISOString(),(i+1)+'/'+count,((i+1)/count*100).toFixed(2)+'%',
          't='+Number(start+(i+1)/fps).toFixed(3),'s/frame='+(elapsed/rendered).toFixed(3),'ETA '+Math.ceil(eta/60)+' min')
      }
    }
    app.assertOK()
    writer.end()
    const code=await result
    if(failed)throw failed
    if(code!==0)throw Error('ffmpeg exited '+code)
    await verify(temp,to-from,fps)
    await rename(temp,path)
  }finally{
    writer=undefined
    if(ff.exitCode===null&&ff.signalCode===null)ff.kill('SIGTERM')
    await result
  }
}
console.log('Capture',start,'to',end,'at',fps,'fps.',width+'x'+height,'→ 1280x720.',count,'frames')
console.log('Checkpoints',cache)
try{
  for(const part of parts){
    if(existsSync(part.path)){
      try{
        await verify(part.path,part.to-part.from,fps)
        console.log('Resume',part.name,part.to+'/'+count)
        continue
      }catch{console.warn('Replacing incomplete part',part.name)}
    }
    await capture(part)
  }
}finally{
  await app?.close()
}
const list=join(cache,'parts.ffconcat'),temp=join(cache,'joined.mp4')
await writeFile(list,'ffconcat version 1.0\n'+parts.map(p=>'file '+p.name+'\nduration '+((p.to-p.from)/fps).toFixed(9)).join('\n')+'\n')
await run(ffmpeg,[...quiet,'-f','concat','-safe','1','-i',list,'-map','0:v:0','-an','-c','copy',
  '-video_track_timescale','60000','-movflags','+faststart',temp])
const report=await verify(temp,count,fps,true)
await cadence(temp,count,fps)
await rename(temp,output)
console.log(JSON.stringify({...report,file:output,timestamps:'OK',decoded:true,elapsed:Math.round((performance.now()-totalStart)/1000)},null,2))
for(const path of [...parts.map(p=>p.path),list])await unlink(path)
await rmdir(cache)
