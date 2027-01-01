import { mkdir, rename, stat } from 'node:fs/promises'
import { ffmpeg, probe, quiet, run } from './video.mjs'
import assert from 'node:assert/strict'

// A small silent reel for the repository. Keep full speed so the banking,
// the wingbeats and the plunge through the surface remain easy to judge.
const ranges=[[0,2.4],[5,7],[14.4,16.8],[21,23],[33.6,36],[39.6,42],[47.6,49.6],
  [56.5,59.1],[72.4,75],[82.6,84.6],[89,92],[96.8,101.2],[105.4,108.4],
  [112,114.5],[119,121.5],[129,131.4],[134,137.5]]
const input=process.argv[2]||'out/abyss.mp4'
const duration=ranges.reduce((s,[a,b])=>s+b-a,0)
const sel=ranges.map(([a,b])=>'gte(t,'+a+')*lt(t,'+b+')').join('+')
const fps=24
const vf="select='"+sel+"',setpts=N/FRAME_RATE/TB,fps="+fps+',scale=640:360:flags=lanczos,format=yuv420p'
await mkdir('docs',{recursive:true})
const dest='docs/preview.webm',temp='docs/preview.partial.webm'
const bitrate=Math.floor(4_380_000*8/duration/1000)
for(const factor of [1,.82,.64]){
  const k=Math.floor(bitrate*factor)
  await run(ffmpeg,[...quiet,'-i',input,'-map','0:v:0','-an','-map_metadata','-1','-map_chapters','-1','-fflags','+bitexact','-vf',vf,'-c:v','libvpx-vp9',
    '-b:v',k+'k','-maxrate',Math.round(k*1.22)+'k','-bufsize',k*2+'k','-row-mt','1',
    '-deadline','good','-cpu-used','3','-threads','4','-g','72',temp])
  const bytes=(await stat(temp)).size
  if(bytes>=5_000_000)continue
  const {streams,format}=await probe(temp)
  assert.equal(streams.length,1)
  assert.equal(streams[0].codec_name,'vp9')
  assert.ok(Math.abs(+format.duration-duration)<.15)
  await rename(temp,dest)
  console.log(dest,bytes,'bytes',format.duration,'seconds')
  process.exit(0)
}
throw Error('Short preview exceeds the 5 MB limit')
