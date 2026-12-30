import {check,integer,key} from '../inventory-and-ownership/graph.ts'

export const disciplines=['wood','metal','digital','printing','electronics','textiles','cooking'] as const
export type Discipline=typeof disciplines[number]
export type Tool={id:string,capability:string,level:number,powered?:boolean,maxLength?:number,exclusive?:boolean,materials?:string[]}
// covers names a slot the tool must be long enough for, works one whose material it must handle.
export type Need={capability:string,level:number,covers?:string,works?:string}
export const strokes=[4,8,16,32,64],period=.6,peak=.35,contact=.5,tolerance=1e-9
// A machine takes one setup stroke, then runs alone for this many seconds.
export const setup={contact,end:period},runs=[15,30,60,120,240]
const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n))

export const level=(points:number)=>Math.floor(clamp(points,0,100)/10)
export const award=(points:number,success:boolean)=>Math.min(100,points+(success?2:1))
export const risk=(difficulty:number,skill:number,surplus:number)=>Math.max(0,10*difficulty-4*skill-5*surplus)
export const quality=(difficulty:number,skill:number,surplus:number)=>Math.min(100,50+5*skill+5*surplus-5*difficulty)
export const grade=(q:number)=>q<50?'rough':q<80?'standard':'fine'

// Rejecting the last 96 values leaves the same number of samples per remainder.
export function draw(seed:number,actor:string,discipline:string,ordinal:number){
  integer(ordinal,1)
  let state=0
  for(const byte of new TextEncoder().encode(key(seed,actor,discipline,ordinal)))state=(Math.imul(state,31)+byte)>>>0
  do state=(Math.imul(state,1664525)+1013904223)>>>0; while(state>=4294967200)
  return state%100
}

export type Marker={time:number,kind:'peak'|'stroke'|'end',index:number}
export function markers(difficulty:number,machine=false):Marker[]{
  const n=machine?1:strokes[difficulty-1],list:Marker[]=[]
  for(let i=0;i<n;i++)list.push({time:i*period+peak,kind:'peak',index:i},{time:i*period+contact,kind:'stroke',index:i})
  return [...list,{time:n*period,kind:'end',index:n}]
}

// The highest usable level counts. Several weak tools never add up to a better one.
export function equip(needs:readonly Need[],tools:readonly Tool[],usable:(t:Tool)=>boolean,
  length:(slot:string)=>number|undefined,material:(slot:string)=>string|undefined=()=>undefined){
  const chosen:Tool[]=[],missing:Need[]=[]
  let surplus=2
  for(const need of needs){
    const span=need.covers===undefined?0:length(need.covers)
    const stuff=need.works===undefined?undefined:material(need.works)
    const best=tools.filter(t=>t.capability===need.capability&&t.level>0&&usable(t)&&
      (need.covers===undefined||span===undefined||t.maxLength!==undefined&&t.maxLength>=span)&&(stuff===undefined||t.materials?.includes(stuff)))
      .sort((a,b)=>b.level-a.level||(a.id<b.id?-1:1))[0]
    if(!best||best.level<need.level)missing.push(need)
    else{chosen.push(best);surplus=Math.min(surplus,best.level-need.level)}
  }
  return {chosen,missing,surplus}
}

// Candidates arrive in preference order. Take the first for each slot that keeps
// the largest possible matching. With a shortage this also names the empty slots.
export function match(options:readonly (readonly string[])[],pins:readonly (string|undefined)[]=[]):(string|undefined)[]{
  const lists=options.map((list,i)=>pins[i]===undefined?list:list.filter(id=>id===pins[i]))
  function size(from:number,used:Set<string>){
    const taken=new Map<string,number>()
    function place(i:number,seen:Set<string>):boolean{
      for(const id of lists[i]){
        if(used.has(id)||seen.has(id))continue
        seen.add(id)
        const other=taken.get(id)
        if(other===undefined||place(other,seen)){taken.set(id,i);return true}
      }
      return false
    }
    let n=0
    for(let i=from;i<lists.length;i++)n+=Number(place(i,new Set()))
    return n
  }
  const used=new Set<string>(),result:(string|undefined)[]=[]
  let left=size(0,used)
  for(let i=0;i<lists.length;i++){
    const pick=lists[i].find(id=>!used.has(id)&&1+size(i+1,new Set([...used,id]))===left)
    if(pick!==undefined){used.add(pick);left--}
    result.push(pick)
  }
  return result
}

export function validLevel(n:number,min:number){check(Number.isInteger(n)&&n>=min&&n<=3,'level')}
