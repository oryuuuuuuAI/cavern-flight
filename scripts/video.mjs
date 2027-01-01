import assert from 'node:assert/strict'
import { execFile, spawn } from 'node:child_process'
import { open } from 'node:fs/promises'
import { promisify } from 'node:util'

const exec=promisify(execFile)
export const ffmpeg=process.env.FFMPEG||'ffmpeg'
export const ffprobe=process.env.FFPROBE||'ffprobe'
export const quiet=['-hide_banner','-loglevel','error','-nostdin','-y']
export async function run(bin,args){
  await new Promise((resolve,reject)=>{
    const child=spawn(bin,args,{stdio:['ignore','inherit','inherit']})
    child.on('error',reject)
    child.on('close',(code,signal)=>code===0?resolve():reject(Error(bin+' exited '+(signal||code))))
  })
}
export async function probe(path,count=false){
  const {stdout}=await exec(ffprobe,['-v','error','-of','json','-show_format','-show_streams',
    ...(count?['-count_frames']:[]),path])
  return JSON.parse(stdout)
}
export async function verify(path,frames,fps,count=false) {
  const {streams,format}=await probe(path,count)
  assert.equal(streams.length,1,'Expected a silent video with exactly one stream')
  const [v]=streams
  assert.equal(v.codec_type,'video')
  assert.equal(v.codec_name,'h264')
  assert.equal(v.pix_fmt,'yuv420p')
  assert.equal(v.width,1280)
  assert.equal(v.height,720)
  assert.equal(v.avg_frame_rate,fps+'/1')
  assert.equal(Number(v.nb_frames),frames)
  if(count)assert.equal(Number(v.nb_read_frames),frames)
  assert.ok(Math.abs(Number(v.duration)-frames/fps)<.00001,'Bad stream duration')
  assert.ok(Math.abs(Number(format.duration)-frames/fps)<.0011,'Bad file duration')
  const file=await open(path,'r')
  try{
    // Read the top-level ISO BMFF atom headers, without assuming any one
    // metadata size. The moov box must be available before the media data.
    const header=Buffer.alloc(16)
    let offset=0,moov=false,media=false
    while((await file.read(header,0,16,offset)).bytesRead>=8){
      const id=header.toString('ascii',4,8)
      if(id==='moov')moov=true
      if(id==='mdat'){media=true;break}
      const size=header.readUInt32BE()
      if(!size)break
      offset+=size===1?Number(header.readBigUInt64BE(8)):size
    }
    assert.ok(moov&&media,'Expected +faststart metadata before mdat')
  }finally{await file.close()}
  return {file:path,seconds:+v.duration,pixels:v.width+'x'+v.height,fps:v.avg_frame_rate,
    frames:Number(v.nb_frames),codec:v.codec_name,format:v.pix_fmt,color:v.color_space,
    audio:0,faststart:true,bytes:Number(format.size)}
}
export async function cadence(path,frames,fps){
  // Packet order includes B-frames. Presentation order must contain every
  // instant exactly once, including across the losslessly joined chunks.
  const {stdout}=await exec(ffprobe,['-v','error','-select_streams','v:0','-show_entries',
    'packet=pts_time','-of','csv=p=0',path],{maxBuffer:4*1024*1024})
  const pts=stdout.trim().split(/\s+/).map(Number).sort((a,b)=>a-b)
  assert.equal(pts.length,frames)
  for(let i=0;i<pts.length;i++)assert.ok(Math.abs(pts[i]-i/fps)<.000001,'Timestamp mismatch at frame '+i)
}
