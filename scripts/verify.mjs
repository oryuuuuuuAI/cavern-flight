import {probe, verify, cadence} from './video.mjs'
const path=process.argv[2]||'out/abyss.mp4'
const info=await probe(path)
const fps=Number(info.streams[0].avg_frame_rate.split('/')[0])
if(fps!==30&&fps!==60)throw Error('Expected 30 or 60 fps')
const summary=await verify(path,139*fps,fps,true)
await cadence(path,139*fps,fps)
console.log(JSON.stringify({...summary,timestamps:'OK',decoded:true},null,2))
