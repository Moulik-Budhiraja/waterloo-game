import {execFileSync} from 'node:child_process'
import {readFileSync,rmSync,mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {sha} from './rights.mjs'
import {dry,rate,trim,seams} from './master.mjs'
import {passes} from './meter.mjs'

const ff=(args,input)=>execFileSync('ffmpeg',['-v','error','-threads','1',...args],{input,maxBuffer:48*1024*1024})
const raw=channels=>['-f','f32le','-ar',String(rate),'-ac',String(channels)]
export function interleave(pcm){
  const samples=new Float32Array(pcm.length*pcm[0].length)
  for(let i=0;i<pcm.length;i++)for(let j=0;j<pcm[i].length;j++)samples[j*pcm.length+i]=pcm[i][j]
  return Buffer.from(samples.buffer)
}
export function planar(bytes,channels){
  if(bytes.length%(4*channels))throw Error('Incomplete PCM frame')
  const data=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
  return Array.from({length:channels},(_,c)=>Float32Array.from({length:data.length/channels},(_,i)=>data[i*channels+c]))
}

export function inspect(file){
  const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_packets',
    '-show_entries','stream=codec_name,channels,sample_rate:packet=side_data_list','-of','json',file]))
  const [{channels,sample_rate,codec_name}]=info.streams
  if(info.streams.length!==1||![1,2].includes(channels))throw Error('Wrong channel count')
  const padding=info.packets.flatMap(p=>p.side_data_list??[])
  const physical={rate:+sample_rate,lead:padding.reduce((n,p)=>n+(p.skip_samples??0),0),
    tail:padding.reduce((n,p)=>n+(p.discard_padding??0),0)}
  const pcm=planar(ff(['-i',file,'-ar',String(rate),'-f','f32le','-']),channels)
  return {pcm,physical,codec:codec_name,channels}
}
export function markers(pcm,master){
  // Alignment is unique within a quarter period of the default QA tone.
  // Check both ends independently, including any untrimmed encoder delay.
  return pcm.map((c,k)=>[0,c.length-960].map(at=>{
    const scores=[]
    for(let delta=-12;delta<=12;delta++){
      let xy=0,xx=0,yy=0
      for(let i=at+12;i<at+948;i++){
        const x=master[k][i],y=c[i+delta]
        xy+=x*y;xx+=x*x;yy+=y*y
      }
      scores.push(xy/Math.sqrt(xx*yy))
    }
    if(!(scores[12]>.98)||scores.some((v,i)=>i!==12&&v>=scores[12]))throw Error('Ambiguous or shifted marker')
    return scores[12]
  }))
}

export function encode(directory,pcm,format){
  const folder=mkdtempSync(join(directory,'encoding-'))
  try{
    const channels=pcm.length,opus=format==='ogg'
    if(!opus&&format!=='mp3')throw Error('Unsupported encoding')
    const kbps=opus?(channels===1?64:112):(channels===1?96:160)
    const path=join(folder,'delivery.'+format),lossless=join(folder,'master.wav')
    const clean=['-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact','-threads','1']
    ff([...raw(channels),'-i','-',...clean,'-c:a','pcm_s24le',lossless],interleave(pcm))
    const options=opus?['-c:a','libopus','-vbr','off','-frame_duration','20']:['-c:a','libmp3lame','-id3v2_version','0','-write_xing','1']
    ff(['-i',lossless,...clean,...options,'-b:a',kbps+'k',path])
    const bytes=readFileSync(path),master=readFileSync(lossless)
    const decoded=inspect(path),losslessPCM=planar(ff(['-i',lossless,'-f','f32le','-']),channels)
    if(bytes.length>1000000||decoded.channels!==channels||decoded.physical.rate!==rate||
      decoded.codec!==(opus?'opus':'mp3'))throw Error('Invalid encoding')
    return {...decoded,bytes,master,losslessPCM,recipe:{format,channels,kbps,options,digest:sha(bytes),master:sha(master),bytes:bytes.length}}
  }finally{rmSync(folder,{recursive:true,force:true})}
}

export function qualify(result,profile,master,bus,edges){
  const pcm=trim(result.pcm,profile)
  const meter=dry(pcm,profile.channels)
  if(!passes(bus,meter))throw Error('Out of range delivery')
  const joins=edges&&seams(pcm,edges)
  if(joins?.some(c=>!c.pass))throw Error('Loop seam '+JSON.stringify(joins))
  return {meter,joins,markers:markers(pcm,master)}
}
