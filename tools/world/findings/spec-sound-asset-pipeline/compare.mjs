// Optional pre-pipeline source comparison. Supply a directory holding the public
// preview files and original archive named in the spec. No material is extracted to disk.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const dir=resolve(process.argv[2])
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const archive=resolve(dir,'steps.7z')
assert.equal(digest(archive),'415d360e0911c1c1c5355ee94023b772e6f4044f59b9b580610e7dbffd1840fd')
function mono(file,rate,input){
  const b=execFileSync('ffmpeg',['-v','error','-threads','1','-i',file,...(rate===1000?['-t','20','-af','highpass=f=150']:[]),'-ac','1','-ar',String(rate),'-f','f32le','-'],
    {input,maxBuffer:8*1024*1024})
  return new Float32Array(b.buffer,b.byteOffset,b.length/4)
}
// Search every integral alignment, normalizing by both complete window energies.
function match(window,source){
  const x2=window.reduce((s,x)=>s+x*x,0)
  let score=-1,start=-1,y2=0
  for(let k=0;k<window.length-1;k++)y2+=source[k]**2
  for(let i=0;i<=source.length-window.length;i++){
    y2+=source[i+window.length-1]**2
    let dot=0
    for(let j=0;j<window.length;j++)dot+=window[j]*source[i+j]
    if(y2>0&&dot/Math.sqrt(x2*y2)>score){score=dot/Math.sqrt(x2*y2);start=i}
    y2-=source[i]**2
  }
  return {start,score:Number(score.toFixed(4))}
}
const feet=mono('public/assets/sound/feet.mp3',4000)
const takes=[]
for(const material of ['Stone','Sand'])for(const side of ['L','R'])for(const n of [1,2,3]){
  const id=material+side+n
  const input=execFileSync('bsdtar',['-xOf',archive,'Fantozzi-footsteps/flac/Fantozzi-'+id+'.flac'])
  takes.push({id,data:mono('pipe:0',4000,input)})
}
for(let i=0;i<12;i++){
  const window=feet.subarray(i*2000+200,i*2000+1000)
  const ranked=takes.map(({id,data})=>({id,...match(window,data)})).sort((a,b)=>b.score-a.score)
  console.log(i,ranked[0],ranked[1])
}
for(const name of ['park','road','hall','creek']){
  const path=resolve(dir,name+'-lq.mp3'),s=mono(path,1000),local=mono('public/assets/sound/'+name+'.mp3',1000)
  console.log(name,digest(path),[2,8,14].map(t=>match(local.subarray(t*1000,t*1000+1000),s)))
}
