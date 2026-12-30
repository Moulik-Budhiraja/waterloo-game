import type {Span,surfaces} from './coverage.ts'

type Interval=readonly [number,number]
type Zone={role:'upper-stair'|'pickup'|'public'|'drive-through'|'fuel'|'service'|'dock'|'garden'|'cart'|'heritage'|'pier'|'queue'|'vestibule'|'directory'|'cafe'|'lobby'|'display'|'canopy'|'sweep',bounds:Interval,level:number,room?:string}
export type Input={span:Span,faces:ReturnType<typeof surfaces>,zones:Zone[],paper:string[],
  posts:string[],returns:string[],sockets:string[],occupant?:string}

// Consume host supplied floor limits and exclusions only. An unknown
// floor plan supplies no display volume, even with a visible window.
export function snapshot(input:Input){
  const row=structuredClone(input),{span,zones,faces,paper}=row
  const keys=new Set(faces.map(f=>f.id))
  if(keys.size!==faces.length||paper.some(k=>!keys.has(k))||
    zones.some(z=>!Number.isSafeInteger(z.level)||!z.bounds.every(Number.isFinite)||z.bounds[1]<=z.bounds[0]))
    throw Error('Invalid frontage assignment '+span.key)
  let display=zones.filter(z=>z.role==='display'&&z.level===span.level&&z.room===span.room).map(z=>z.bounds)
  for(const z of zones){
    if(z.level!==span.level||z.role==='display')continue
    const [a,b]=z.bounds
    display=display.flatMap(([u,v])=>{
      const pieces:Interval[]=[[u,Math.min(v,a)],[Math.max(u,b),v]]
      return pieces.filter(([x,y])=>x<y)
    })
  }
  return {...row,display,weather:faces.map(p=>({id:p.id,gravity:p.gravity,shelter:p.shelter,
    outer:p.normal,inner:p.normal.map(v=>-v),thermal:[p.outside,p.inside],coating:p.support})),
    visible:faces.filter(f=>!paper.includes(f.id)).map(f=>f.id)}
}

export function channel(){
  type Listener=(key:string,value?:ReturnType<typeof snapshot>)=>void
  const observers=new Map<string,Set<Listener>>()
  return {
    consumer(name:string,fn:Listener){
      if(!name)throw Error('Missing consumer')
      const set=observers.get(name)??new Set<Listener>()
      observers.set(name,set);set.add(fn)
      return ()=>{set.delete(fn);if(!set.size&&observers.get(name)===set)observers.delete(name)}
    },
    publish(key:string,input?:Input){
      if(input&&key!==input.span.key)throw Error('Wrong support')
      const value=input&&snapshot(input)
      for(const set of [...observers.values()])for(const fn of [...set])if(set.has(fn)){
        try{fn(key,structuredClone(value))}catch(error){console.error(error)}
      }
    },
    dispose(){observers.clear()}
  }
}
