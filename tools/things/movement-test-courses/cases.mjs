import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {parse,validate} from '../capture-harness/schema.mjs'

export const adapter='movement-test-courses'
export const ids=['arts-up','arts-down','arts-clear','arts-rain']
export const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
export const inputDigest=c=>sha(JSON.stringify(c.inputs))

export function catalog(data=parse(readFileSync(new URL('arts.json',import.meta.url),'utf8'))){
  const {profile,routes,...common}=data
  if(profile!=='arts-controller-lab-v1'||routes.length!==ids.length||
    ids.some(id=>routes.filter(r=>r.id===id).length!==1))throw Error('Incomplete Arts inventory or unknown profile')
  return routes.map(route=>{
    const config=profile+'-'+inputDigest(route)
    return validate({...common,...route,fixtures:{'environment-state':{global:{wind:[0,0]}},[adapter]:{case:route.id,config}},stills:[0],video:false})
  })
}

// Include both bracketing frames for a decision inside an update. A control
// edge at a boundary is dispatched after that boundary's photo.
export function schedule(c,rows){
  const stills=new Set([0,c.ticks,...c.inputs.map(([t])=>t)])
  const add=step=>{stills.add(Math.floor(step/2));stills.add(Math.ceil(step/2))}
  let stone=null,moving=false,owner
  const arts=ids.includes(c.id)
  if(c.id==='ion-depart'){stills.add(96);stills.add(1320)}
  if(c.id==='mc-occupied'){stills.add(7);stills.add(35);stills.add(36)}
  for(const row of rows){
    const observation=row.observations[adapter]
    if(owner!==undefined&&owner!==observation.owner){
      stills.add(row.tick-1)
      stills.add(row.tick)
    }
    owner=observation.owner
    for(const e of observation.events){
      if(!arts&&e.kind!=='motion'&&e.kind!=='dispatch'){
        add(e.step-1+(e.fraction??1))
        if(e.kind.startsWith('flight/')||e.kind==='launch')add(e.step)
      }
      if(e.kind!=='motion'){
        if(e.kind==='contact'||e.kind==='transfer'||e.kind==='landing')add(e.step-1+(e.fraction??1))
        continue
      }
      if(arts&&e.stone!==stone||moving!==(e.speed>0))add(e.step)
      stone=e.stone
      moving=e.speed>0
    }
  }
  // Preserve deadline evidence even if the character never stops.
  for(const [t,op] of c.inputs)if(op==='up'||op==='clear')stills.add(t+12)
  return [...stills].filter(t=>t>=0&&t<=c.ticks).sort((a,b)=>a-b)
}
