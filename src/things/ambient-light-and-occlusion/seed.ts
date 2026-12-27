import {cells,height,width} from './atlas.ts'
import type {Point} from './index.ts'
import type {Saved} from './overlap.ts'

// The first worker retires even when the player is standing still. Take
// only its completed, bounded overlap data back to the main thread.
export type Seed={
  centre:Point,keys:string[],rows:DataView<ArrayBuffer>,
  receivers:Uint32Array<ArrayBuffer>,anchors:Float32Array<ArrayBuffer>
}
export type Previous=Seed&{values:Uint16Array<ArrayBuffer>}

const limit=512*1024,escape=-32768
export function pack({centre,parts,anchors,receivers}:Saved):Seed|undefined{
  if(!parts.size||!receivers)return
  let budget=limit-anchors.byteLength-receivers.byteLength
  const keys:string[]=[],rows=new DataView(new ArrayBuffer(budget))
  let i=0
  // Most revisions are short integers (attribute names, version counters,
  // identity transforms). Preserve every other number as a double.
  function put(n:number){
    const small=n>escape&&n<=32767&&Number.isInteger(n)&&!Object.is(n,-0)
    rows.setInt16(i,small?n:escape);i+=2
    if(!small){rows.setFloat64(i,n);i+=8}
  }
  for(const [key,p] of parts){
    budget-=64+key.length*2
    if(i+10*(7+p.revision.length)>budget)return
    keys.push(key)
    put(p.x0);put(p.x1);put(p.y0);put(p.y1);put(p.z0);put(p.z1)
    put(p.revision.length)
    for(const value of p.revision)put(value)
  }
  return {centre,keys,rows:new DataView(rows.buffer.slice(0,i)),anchors,receivers}
}

// The scene owns the atlas. Its first three layers already contain the
// samples. Copy only those rows when dispatching a nearby successor.
export function recover(seed:Seed,data:Uint16Array,centre:Point):Previous|undefined{
  if(data.length!==width*height*4||Math.abs(centre.x-seed.centre.x)>=cells||
    Math.abs(centre.z-seed.centre.z)>=cells)return
  const size=cells*4,values=new Uint16Array(3*size*cells)
  for(let j=0;j<cells;j++){
    const start=(width+j)*width*4
    for(let h=0;h<3;h++)
      values.set(data.subarray(start+h*size,start+(h+1)*size),(h*cells+j)*size)
  }
  return {...seed,values}
}

export function unpack({centre,keys,rows,anchors,values,receivers}:Previous):Saved{
  const parts:Saved['parts']=new Map()
  let i=0
  function read(){
    const n=rows.getInt16(i);i+=2
    if(n!==escape)return n
    const f=rows.getFloat64(i);i+=8
    return f
  }
  for(const key of keys){
    const x0=read(),x1=read(),y0=read(),y1=read(),z0=read(),z1=read()
    const revision=new Array<number>(read())
    for(let j=0;j<revision.length;j++)revision[j]=read()
    parts.set(key,{x0,x1,y0,y1,z0,z1,revision})
  }
  return {centre,parts,anchors,values,receivers}
}
