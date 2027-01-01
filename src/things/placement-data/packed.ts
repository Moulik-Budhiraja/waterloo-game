// A survey row repeats itself: its attributes, outline and sources appear in the
// placement, in the evidence and in the source properties, and a neighbour often
// cites the same rule. A packed file writes each repeated value once and points
// to it. Unpacking gives back exactly the same JSON.
//
//   scalar          itself. A string starting with ~ gains another ~, and one
//                   starting with the layer name drops it: "~" + the rest
//   [n]             entry n of the table
//   [s,...values]   an object whose keys are shape s
//   [-1,...items]   any other list
//   [-2,...deltas]  a path of integer points, as first point then steps
//   [-3,v]          the path v at a hundredth of its scale
//   [-4]            an empty object
type Json=null|boolean|number|string|Json[]|{[key:string]:Json}
type Code=null|boolean|number|string|Code[]
export type Packed={packed:1,layer:string,shapes:string[][],table:Code[],value:Code}

const pathOf=(v:Json[],whole:(n:number)=>boolean)=>v.length>1&&v.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>typeof n==='number'&&whole(n)&&!Object.is(n,-0)))
// Canonical order, as in the unpacked files. Undefined members are left out.
const keysOf=(v:{[key:string]:Json})=>Object.keys(v).filter(k=>v[k]!==undefined).sort()
const cents=(n:number)=>Number.isSafeInteger(Math.round(n*100))&&Math.round(n*100)/100===n
const scaled=(v:Json[])=>v.map(p=>(p as number[]).map(n=>Math.round(n*100)))

export function pack(value:Json,layer:string):Packed{
  const prefix=layer+'/',shapes:string[][]=[],shapeIds=new Map<string,number>()
  const ids=new Map<string,number>(),counts:number[]=[],slots:number[]=[],table:Code[]=[]
  // Number every distinct value once, so equality is an integer comparison.
  const seen=new Map<object,number>()
  function intern(key:string){
    let id=ids.get(key)
    if(id===undefined)ids.set(key,id=ids.size)
    return id
  }
  function identify(v:Json):number{
    if(typeof v==='number'&&!Number.isFinite(v))throw Error('nonfinite number')
    if(!v||typeof v!=='object')return intern(typeof v==='string'?JSON.stringify(v):String(v))
    const known=seen.get(v)
    if(known!==undefined)return known
    const id=intern(Array.isArray(v)?'['+v.map(identify)+']':'{'+keysOf(v).map(k=>JSON.stringify(k)+':'+identify(v[k])))
    seen.set(v,id)
    return id
  }
  const worth=(v:Json)=>typeof v==='string'?v.length>7:!!v&&typeof v==='object'&&(Array.isArray(v)?v.length>0:keysOf(v).length>0)
  // Count references on the shared graph: a repeated parent is opened only once.
  function count(v:Json){
    if(!worth(v))return
    const id=identify(v)
    counts[id]=(counts[id]??0)+1
    if(counts[id]>1||typeof v!=='object')return
    if(!Array.isArray(v)){for(const k of keysOf(v!))count((v as {[key:string]:Json})[k]);return}
    if(pathOf(v,Number.isSafeInteger))return
    if(pathOf(v,cents))count(scaled(v))
    else v.forEach(count)
  }
  function body(v:Json):Code{
    if(typeof v==='string')return v.startsWith(prefix)?'~'+v.slice(prefix.length):v.startsWith('~')?'~'+v:v
    if(!v||typeof v!=='object')return v
    if(Array.isArray(v)){
      if(pathOf(v,Number.isSafeInteger)){
        const out:Code[]=[-2]
        let x=0,y=0
        for(const [a,b] of v as number[][]){out.push(a-x,b-y);x=a;y=b}
        return out
      }
      return pathOf(v,cents)?[-3,encode(scaled(v))]:[-1,...v.map(encode)]
    }
    const keys=keysOf(v)
    if(!keys.length)return [-4]
    const name=JSON.stringify(keys)
    let shape=shapeIds.get(name)
    if(shape===undefined){shapeIds.set(name,shape=shapes.length);shapes.push(keys)}
    return [shape,...keys.map(k=>encode(v[k]))]
  }
  function encode(v:Json):Code{
    if(!worth(v))return body(v)
    const id=identify(v)
    if(!(counts[id]>1))return body(v)
    if(slots[id]===undefined){
      slots[id]=table.length
      table.push(null)
      table[slots[id]]=body(v)
    }
    return [slots[id]]
  }
  count(value)
  return {packed:1,layer,value:encode(value),shapes,table}
}

export function unpack(file:Packed):Json{
  const {layer,shapes,table}=file,done:Json[]=new Array(table.length),open=new Set<number>(),prefix=layer+'/'
  const bad=():never=>{throw Error('Invalid packed file')}
  if(file.packed!==1||typeof layer!=='string'||!Array.isArray(shapes)||!Array.isArray(table))bad()
  function decode(c:Code):Json{
    if(typeof c==='string')return c[0]!=='~'?c:c[1]==='~'?c.slice(1):prefix+c.slice(1)
    if(!Array.isArray(c))return c
    const [head]=c
    if(typeof head!=='number')return bad()
    if(c.length===1&&head>=0){
      if(done[head]!==undefined)return done[head]
      if(!(head<table.length)||open.has(head))return bad()
      open.add(head)
      done[head]=decode(table[head])
      open.delete(head)
      return done[head]
    }
    if(head>=0){
      const keys=shapes[head]
      if(!keys||keys.length!==c.length-1)return bad()
      const out:{[key:string]:Json}={}
      for(let i=0;i<keys.length;i++){
        if(keys[i]==='__proto__')return bad()
        out[keys[i]]=decode(c[i+1])
      }
      return out
    }
    if(head===-1)return c.slice(1).map(decode)
    if(head===-2){
      const out:Json[]=[]
      let x=0,y=0
      if(c.length%2!==1)return bad()
      for(let i=1;i<c.length;i+=2)out.push([x+=c[i] as number,y+=c[i+1] as number])
      return out
    }
    if(head===-3)return (decode(c[1]) as number[][]).map(p=>p.map(n=>n/100))
    return head===-4&&c.length===1?{}:bad()
  }
  return decode(file.value)
}
