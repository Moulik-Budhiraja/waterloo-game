import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {Ground} from '../../../../src/height.ts'

const asset=name=>readFileSync('public/assets/'+name)
const hash=a=>createHash('sha256').update(a).digest('hex')
const n=1536,w=n+4
// Decode stored RGBA without canvas premultiplication near cutaways.
function decode(png){
  assert.deepEqual([...png.subarray(16,29)],[0,0,6,4,0,0,6,4,8,6,0,0,0])
  const chunks=[]
  for(let i=8;i<png.length;){
    const size=png.readUInt32BE(i)
    if(png.toString('ascii',i+4,i+8)==='IDAT')chunks.push(png.subarray(i+8,i+8+size))
    i+=size+12
  }
  const data=inflateSync(Buffer.concat(chunks)),stride=4*w,out=Buffer.alloc(w*stride)
  for(let y=0,k=0;y<w;y++){
    const f=data[k++]
    assert.ok(f<=4)
    for(let i=y*stride;i<(y+1)*stride;i++){
      const a=i%stride>=4?out[i-4]:0,b=y?out[i-stride]:0,c=y&&i%stride>=4?out[i-stride-4]:0
      const l=Math.abs(b-c),u=Math.abs(a-c),d=Math.abs(a+b-2*c)
      out[i]=data[k++]+(f===0?0:f===1?a:f===2?b:f===3?(a+b)>>1:l<=u&&l<=d?a:u<=d?b:c)
    }
  }
  return out
}
const key=(i,j)=>i+'_'+j,owner=(x,z)=>key(Math.floor(x/n),Math.floor(z/n))
const tiles={},sha256={},fixed={},edits=[]
for(const i of [-1,0,1])for(const j of [-2,-1]){
  const id=key(i,j),png=asset('land/'+id+'.png')
  sha256[id]=hash(png)
  tiles[id]=decode(png)
  fixed[id]=Buffer.from(tiles[id])
}
function pixel(set,id,x,z){
  const [i,j]=id.split('_').map(Number),u=x-i*n+2,v=z-j*n+2
  assert.ok(u>=0&&u<w&&v>=0&&v<w)
  const off=(v*w+u)*4
  return set[id].subarray(off,off+4)
}
function repair(id,x,z){
  const source=owner(x,z)
  if(source===id)return
  const before=pixel(fixed,id,x,z),after=pixel(tiles,source,x,z)
  if(!before.equals(after)){
    const [i,j]=id.split('_').map(Number)
    edits.push([id,x-i*n+2,z-j*n+2,...after])
    after.copy(before)
  }
}
function sweep(axis,edge,lo,hi,set,change=false){
  const result={pairs:0,unequal:0,alphaUnequal:0,discardSplits:0,centres:0,peak:0,at:[],channel:'',spans:[]}
  let last
  for(let s=lo*6;s<hi*6;s++){
    const point=t=>axis==='x'?[edge*6+t,s]:[s,edge*6+t]
    const ids=[owner(...point(-1)),owner(...point(0))]
    const sum=[Array(4).fill(0),Array(4).fill(0)]
    for(let t=-2;t<2;t++){
      const p=point(t),pair=ids.map(id=>pixel(set,id,...p))
      result.pairs++
      if(!pair[0].equals(pair[1])){
        result.unequal++
        if(pair[0][3]!==pair[1][3])result.alphaUnequal++
        if(last===undefined||s>last+1)result.spans.push([s,s])
        result.spans.at(-1)[1]=last=s
      }
      if(t===-1||t===0)pair.forEach((v,i)=>v.forEach((b,c)=>sum[i][c]+=b/2))
      if(change)ids.forEach(id=>repair(id,...p))
    }
    result.centres++
    if((sum[0][3]<255*.483)!==(sum[1][3]<255*.483))result.discardSplits++
    for(let c=0;c<4;c++){
      const delta=Math.abs(sum[0][c]-sum[1][c])
      if(delta>result.peak)Object.assign(result,{peak:delta,channel:'rgba'[c],at:axis==='x'?[edge,(s+.5)/6]:[(s+.5)/6,edge],sides:sum})
    }
  }
  result.spans=result.spans.map(([a,b])=>[a/6,(b+1)/6])
  return result
}
const cross=(set,change)=>[sweep('x',0,-300,-100,set,change),sweep('z',-256,-100,100,set,change)]
const before=cross(tiles,true)
let cornerCopies=0,cornerUnequal=0
for(let x=-2;x<=1;x++)for(let z=-n-2;z<=-n+1;z++){
  for(const i of [-1,0])for(const j of [-2,-1]){
    const id=key(i,j),source=key(x<0?-1:0,z< -n?-2:-1)
    assert.equal(owner(x,z),source)
    const expected=pixel(tiles,source,x,z)
    if(!pixel(tiles,id,x,z).equals(expected))cornerUnequal++
    repair(id,x,z)
    assert.deepEqual(pixel(fixed,id,x,z),expected)
    cornerCopies++
  }
}
const after=cross(fixed),neighbour=sweep('x',256,-300,-100,tiles)
assert.deepEqual(neighbour,sweep('x',256,-300,-100,fixed))
assert.deepEqual(before.map(r=>r.pairs),[4800,4800])
assert.ok(before.some(r=>r.unequal))
assert.ok(after.every(r=>!r.unequal&&!r.peak))
const cover=asset('cover.bin'),terrain=asset('ground.bin')
const ground=new Ground(terrain.buffer.slice(terrain.byteOffset,terrain.byteOffset+terrain.length),cover)
let interiors=0,cells=0,stale=0
function code([r,g,b,a]){
  return a<185?8:g>202?b>180?r>188?7:6:r>197?7:4:r>208?b>124?2:5:b>204?3:r>49?2:1
}
for(const id of ['-1_-2','0_-2','-1_-1','0_-1']){
  const [i,j]=id.split('_').map(Number)
  for(let y=2;y<w-2;y++){
    const a=4*(w*y+2),b=a+n*4
    assert.ok(tiles[id].subarray(a,b).equals(fixed[id].subarray(a,b)))
    interiors+=n
    if(y%3)continue
    for(let x=3;x<w-2;x+=3){
      const k=4*(w*y+x),v=code(tiles[id].subarray(k,k+4))
      assert.equal(v,code(fixed[id].subarray(k,k+4)))
      if(v!==ground.surface(i*256+(x-1.5)/6,j*256+(y-1.5)/6))stale++
      cells++
    }
  }
}
export const audit={sha256,coverSHA:hash(cover),before,after,neighbour,cornerCopies,cornerUnequal,
  interiors,cells,coverDisagreementsWithCentreClassifier:stale,edits}
if(import.meta.main)console.log(JSON.stringify(audit,null,0))
