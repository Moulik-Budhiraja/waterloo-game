// Supply a directory containing steps.7z and walk/ID_2257299-lq.mp3 for each
// ID from 166284 through 166306, as listed by Freesound pack 10338 on 2026-12-20.
// https://cdn.freesound.org/previews/166/ID_2257299-lq.mp3
// Report the top two normalized dot products for the first 200 ms at every
// integer alignment. Scores indicate candidates only, never clearance.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'

const dir=resolve(process.argv[2])
const hash=b=>createHash('sha256').update(b).digest('hex')
const read=file=>readFileSync(resolve(dir,file))
assert.equal(hash(read('steps.7z')),'415d360e0911c1c1c5355ee94023b772e6f4044f59b9b580610e7dbffd1840fd')
function decode(input){
  const data=execFileSync('ffmpeg',['-v','error','-threads','1','-i','-','-ac','1','-ar','4000','-f','f32le','-'],{input})
  return new Float32Array(data.buffer,data.byteOffset,data.length/4)
}
function score(x,y){
  const a=x.reduce((s,v)=>s+v*v,0)
  let best=0,ms=-1,b=0
  for(let j=0;j<x.length-1;j++)b+=y[j]**2
  for(let i=0;i<=y.length-x.length;i++){
    b+=y[i+x.length-1]**2
    let dot=0
    for(let j=0;j<x.length;j++)dot+=x[j]*y[i+j]
    const value=dot/Math.sqrt(a*b)
    if(value>best){best=value;ms=i}
    b-=y[i]**2
  }
  return {ms:ms/4,score:+best.toFixed(4)}
}
const clips=[]
for(let id=166284;id<=166306;id++){
  const bytes=read('walk/'+id+'_2257299-lq.mp3')
  clips.push({id,pcm:decode(bytes)})
}
for(const material of ['Stone','Sand'])for(const side of ['L','R'])for(const n of [1,2,3]){
  const cut=material+side+n
  const input=execFileSync('bsdtar',['-xOf',resolve(dir,'steps.7z'),'Fantozzi-footsteps/flac/Fantozzi-'+cut+'.flac'])
  const span=decode(input).subarray(0,800)
  const ranked=clips.map(({id,pcm})=>({id,...score(span,pcm)})).sort((a,b)=>b.score-a.score)
  console.log(cut,ranked[0],ranked[1])
}
