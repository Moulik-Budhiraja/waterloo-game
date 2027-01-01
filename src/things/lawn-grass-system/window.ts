import * as T from 'three'
import {perBlock,wide} from './shader.ts'
import {far} from './profiles.ts'
import type {Planted} from './surface.ts'

// Two complete 25 by 25 m windows can be resident for a pair of views.
export const span=25,most=span*span,capacity=2*most+30
const height=Math.ceil(capacity*perBlock/wide)
type Block={slot:number,low:number,high:number,count:number,used:number}
export type Source={
  // Undefined while the ground is still missing.
  plant(i:number,j:number):Planted[]|undefined
  // An estimate for blocks nobody has needed yet, good to a metre or so.
  height(x:number,z:number):number
  bounds:readonly number[]
}
export type Wind=(points:Float32Array,out:Float32Array)=>unknown
export type Uniforms=ReturnType<typeof residents>['uniforms']
const key=(i:number,j:number)=>(i+32768)*65536+j+32768

export function pack(rows:Planted[],out:Uint32Array,at:number){
  const real=new Float32Array(out.buffer,out.byteOffset,out.length)
  out.fill(0,at,at+4*perBlock)
  for(const [k,r] of rows.entries()){
    const i=at+4*k,part=(v:number)=>Math.min(65535,Math.floor((v-Math.floor(v))*65536))
    const unit=(v:number,n:number)=>Math.max(0,Math.min(n,Math.round(v*n)))
    const tilt=(v:number)=>Math.max(0,Math.min(511,Math.round(v*320+256)))
    out[i]=(part(r.z)<<16|part(r.x))>>>0
    real[i+1]=r.y
    out[i+2]=(r.bend<<30|unit((r.factor-.85)/.3,1023)<<20|unit((r.width-4)/4,255)<<12|Math.round(r.azimuth/(2*Math.PI)*4096)%4096)>>>0
    out[i+3]=(1<<31|r.rank<<26|unit(r.join,255)<<18|tilt(r.normal[2])<<9|tilt(r.normal[0]))>>>0
  }
}

// Plant records stay on the GPU by square metre. Each camera then submits
// only the squares it can see and the wind at their corners.
export function residents(lawn:T.Texture,time:{value:number}){
  const records=new T.DataTexture(new Uint32Array(wide*height*4),wide,height,T.RGBAIntegerFormat,T.UnsignedIntType)
  records.internalFormat='RGBA32UI'
  const views=new T.DataTexture(new Float32Array(3*most*4),3,most,T.RGBAFormat,T.FloatType)
  records.needsUpdate=views.needsUpdate=true
  const uniforms={lgRoots:{value:records as T.Texture},lgWindow:{value:views as T.Texture},lgLawn:{value:lawn},
    lgTurf:{value:new T.Vector4(.08,10,.3,0)},lgColour:{value:new T.Color()},lgPixel:{value:0},lgTime:time,snowCover:{value:0}}
  // Squares without a root own no slot. They are kept apart, so that making
  // room never picks one, and the oldest are forgotten first.
  const empty=new Set<number>(),nothing:Block={slot:-1,low:Infinity,high:-Infinity,count:0,used:0}
  const blocks=new Map<number,Block>(),free=Array.from({length:capacity},(_,i)=>capacity-1-i)
  const chosen:{i:number,j:number,block:Block}[]=[]
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),box=new T.Box3(),port=new T.Vector4()
  const corners=new Float32Array((span+2)**2*3),flow=new Float32Array((span+2)**2*2),index=new Int32Array((span+2)**2)
  let serial=0,planted=0,uploads=0
  function room(){
    if(free.length)return free.pop()!
    let old:number|undefined,least=Infinity
    for(const [k,b] of blocks)if(b.used<least){least=b.used;old=k}
    // A single view never fills the store, so this is another view's square.
    const b=blocks.get(old!)!
    blocks.delete(old!)
    return b.slot
  }
  const find=(i:number,j:number)=>blocks.get(key(i,j))??(empty.has(key(i,j))?nothing:undefined)
  function build(source:Source,i:number,j:number){
    const rows=source.plant(i,j)
    if(!rows)return
    planted++
    if(!rows.length){
      if(empty.size===capacity)empty.delete(empty.values().next().value!)
      empty.add(key(i,j))
      return nothing
    }
    let low=Infinity,high=-Infinity
    for(const r of rows){low=Math.min(low,r.y);high=Math.max(high,r.y)}
    const block:Block={slot:room(),low,high,count:rows.length,used:serial}
    pack(rows,records.image.data as unknown as Uint32Array,4*perBlock*block.slot)
    records.addUpdateRange(4*perBlock*block.slot,4*perBlock)
    records.needsUpdate=true;uploads++
    blocks.set(key(i,j),block)
    return block
  }
  const gap=(v:number,a:number,b:number)=>Math.max(0,a-v,v-b)
  // Visit the whole-metre squares which the view distance can touch.
  function visit(source:Source,x:number,y:number,z:number,reach:number,all:boolean,fn:(i:number,j:number,block:Block|undefined)=>void){
    const [a,b,c,d]=source.bounds
    if(gap(x,a,c)>reach||gap(z,b,d)>reach)return
    for(let i=Math.max(Math.floor(x-reach),Math.floor(a));i<=Math.min(Math.floor(x+reach),Math.floor(c));i++)
      for(let j=Math.max(Math.floor(z-reach),Math.floor(b));j<=Math.min(Math.floor(z+reach),Math.floor(d));j++){
        const flat=gap(x,i,i+1)**2+gap(z,j,j+1)**2
        if(!all&&flat>=reach*reach)continue
        const block=find(i,j)
        if(!block&&!all&&flat+gap(y,source.height(i+.5,j+.5)-2,source.height(i+.5,j+.5)+2)**2>=reach*reach)continue
        fn(i,j,block)
      }
  }
  // Plant a little beyond the edge ahead of time, a few squares per frame.
  function prefetch(source:Source,x:number,y:number,z:number,limit:number){
    let n=0
    visit(source,x,y,z,far+2,false,(i,j,block)=>{if(!block&&n<limit&&build(source,i,j))n++})
    return n
  }
  // The full path submits every candidate square, whatever it covers.
  function view(renderer:T.WebGLRenderer,camera:T.Camera,source:Source,wind:Wind,tallest:number,full:boolean,hidden?:(i:number,j:number)=>boolean){
    serial++;chosen.length=0
    const [x,y,z]=camera.matrixWorld.elements.slice(12)
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    visit(source,x,y,z,far,full,(i,j,block)=>{
      block??=build(source,i,j)
      if(!block?.count)return
      block.used=serial
      if(!full){
        // Leaning tips stay within the blade's own length of its root.
        box.min.set(i-tallest,block.low-.05,j-tallest);box.max.set(i+1+tallest,block.high+tallest,j+1+tallest)
        if(gap(x,i,i+1)**2+gap(y,block.low,block.high)**2+gap(z,j,j+1)**2>=far*far||!frustum.intersectsBox(box)||hidden?.(i,j))return
      }
      if(chosen.length<most)chosen.push({i,j,block})
    })
    if(chosen.length){
      index.fill(-1)
      const left=Math.min(...chosen.map(c=>c.i)),top=Math.min(...chosen.map(c=>c.j)),row=span+2
      let n=0
      // A corner's height comes from the ground, never from whichever square
      // is drawn first. Skipping a square must not stir its neighbours.
      for(const {i,j} of chosen)for(let k=0;k<4;k++){
        const at=(i-left+(k&1))*row+j-top+(k>>1)
        if(index[at]<0){index[at]=n;corners.set([i+(k&1),source.height(i+(k&1),j+(k>>1)),j+(k>>1)],3*n++)}
      }
      wind(corners.subarray(0,3*n),flow.subarray(0,2*n))
      const out=views.image.data as unknown as Float32Array
      for(const [n,{i,j,block}] of chosen.entries()){
        out.set([i,j,block.slot,0],12*n)
        for(let k=0;k<4;k++){
          const at=index[(i-left+(k&1))*row+j-top+(k>>1)]
          out[12*n+4+2*k]=flow[2*at];out[12*n+5+2*k]=flow[2*at+1]
        }
      }
      views.needsUpdate=true
    }
    renderer.getCurrentViewport(port)
    const pitch=camera.projectionMatrix.elements[5]
    uniforms.lgPixel.value=port.w&&pitch?1.4/(port.w*pitch):0
    return chosen.length
  }
  return {uniforms,view,prefetch,chosen:chosen as readonly {i:number,j:number,block:Block}[],
    clear(){for(const b of blocks.values())free.push(b.slot);blocks.clear();empty.clear()},
    block:find,
    stats:()=>({blocks:blocks.size,empty:empty.size,planted,uploads,bytes:records.image.data.byteLength+views.image.data.byteLength}),
    dispose(){blocks.clear();empty.clear();records.dispose();views.dispose()}}
}
