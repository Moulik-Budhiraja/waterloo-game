import type {Description,Segment} from './index.ts'

export function timeline({segments,programme,channel}:Description){
  if(segments===undefined&&programme===undefined)return
  if(!Array.isArray(segments)||typeof programme!=='function'||channel==='sound')
    throw TypeError('Invalid spoken programme')
  const ordered:Segment[]=structuredClone(segments)
  const seen=new Set<string>()
  let end=0
  for(const line of ordered.sort((a,b)=>a.onset-b.onset)){
    if(typeof line.id!=='string'||!line.id.trim()||seen.has(line.id)||
      !Number.isFinite(line.onset)||!Number.isFinite(line.end)||line.onset<end||line.end<=line.onset)
      throw RangeError('Invalid or overlapping spoken segment')
    end=line.end
    seen.add(line.id)
  }
  return {ordered,programme}
}

export function at(lines:readonly Segment[],seconds:number){
  let lo=0,hi=lines.length
  while(lo<hi){
    const mid=(lo+hi)>>>1
    if(lines[mid].end<=seconds)lo=mid+1
    else hi=mid
  }
  const line=lines[lo]
  if(line&&seconds>=line.onset)return line
}
