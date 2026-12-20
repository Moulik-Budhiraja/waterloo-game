// Run in the source root with Node 24, ffprobe and ffmpeg. This never plays audio.
import {execFileSync, spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync, readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'

const run=(tool,args)=>execFileSync(tool,args,{maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']})
const files=readdirSync('public',{recursive:true}).filter(p=>/\.(mp3|wav|m4a|ogg|flac|aac|opus|webm|mp4)$/i.test(p)).sort()
const dependants=load().filter(row=>row.deps.includes('sound-asset-pipeline')).map(row=>row.id)
console.log(run('ffmpeg',['-version']).toString().split('\n')[0],{dependants:dependants.length})
let total=0,decoded=0
for(const path of files){
  const file='public/'+path, bytes=readFileSync(file)
  const {streams:[stream]}=JSON.parse(run('ffprobe',['-v','error','-select_streams','a:0',
    '-show_entries','stream=sample_rate,channels,bit_rate','-of','json',file]))
  const {channels}=stream
  const pcm=run('ffmpeg',['-v','error','-threads','1','-i',file,'-ar','48000','-f','f32le','-'])
  const samples=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4)
  const jumps=Array.from({length:channels},(_,i)=>Math.abs(samples[i]-samples.at(i-channels)))
  // This historical bank has no documented overlap positions. Test the wrap only.
  const limits=path.endsWith('/feet.mp3')?[]:jumps.map((_,i)=>{
    const differences=new Float64Array(samples.length/channels-1)
    for(let j=0;j<differences.length;j++){
      const k=j*channels+i
      differences[j]=Math.abs(samples[k+channels]-samples[k])
    }
    differences.sort()
    return Math.max(.001,differences[Math.ceil(.999*differences.length)-1])
  })
  // ebur128's final summary goes to stderr. Keep only its integrated and true peak fields.
  const result=spawnSync('ffmpeg',['-nostats','-threads','1','-i',file,'-af','aresample=48000,ebur128=peak=true:framelog=verbose',
    '-f','null','-'],{encoding:'utf8'})
  if(result.status!==0)throw Error(result.stderr)
  const meter=result.stderr.split('Summary:').at(-1).match(/(?:I:|Peak:) +[-.0-9]+ (?:LUFS|dBFS)/g)
  if(meter?.length!==2)throw Error(result.stderr)
  total+=bytes.length
  decoded+=pcm.length
  console.log(path,{...stream,bytes:bytes.length,frames:samples.length/channels,jumps,limits,
    digest:createHash('sha256').update(bytes).digest('hex'),meter})
}
console.log({files:files.length,total,decoded})

const json=path=>JSON.parse(readFileSync(path,'utf8'))
const covered=new Set(json('public/assets/campus.json').tiles)
const base='public/assets/things/landmark-register/'
const {revision}=json(base+'placements/sites/manifest.json')
const {records}=json(base+revision+'.json')
console.log({covered:covered.size,porter:covered.has('-1_0'),revision})
for(const city of ['Waterloo','Kitchener']){
  const sites=records.filter(p=>p.city===city)
  const doors=sites.flatMap(p=>p.parts.flatMap(part=>part.entrances.map(e=>e.point)))
  const areas=new Set(doors.map(([x,z])=>Math.floor(x/256)+'_'+Math.floor(z/256)))
  console.log(city,{sites:sites.length,doors:doors.length,areas:areas.size,covered:[...areas].filter(k=>covered.has(k)).length})
}
