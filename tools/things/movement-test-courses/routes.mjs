import {existsSync} from 'node:fs'
import {validate} from '../capture-harness/schema.mjs'
import {adapter,catalog,ids,sha} from './cases.mjs'

// A conditional input is a prescription, never a guessed pose. A provider
// that appears must supply a reviewed, resolvable site before it can pass.
const hold=(a,b,key='KeyW')=>[[a,'down',key],[b,'up',key]]
const reverse=(a,b)=>hold(a,b,'KeyS')
const tap=t=>hold(t,t+2,'KeyE')
const hop=[...hold(0,45).slice(0,1),...hold(17,17,'Space'),...hold(20,22,'Space'),[45,'up','KeyW'],
  ...reverse(105,147),...hold(178,190)]
const pad=[...hold(0,60),...reverse(78,102)]
const chair=[...tap(6),...tap(48)]
const aisle=[[-140.108052,-201.946689,2.034950,.18],[-139.4,6.05,-199.9],[-140.75,4.68,-201.8]]
const door=[...hold(0,60),...reverse(96,156)]
const drop=[...hold(0,96),...hold(120,150)]
const swim=[...hold(0,180),...reverse(210,450)]
const field=[[588.2,172.3,0,.18],[595.2,3.8645,177.3],[588.2,-1.1355,170.3]]
const station=[[53.841045,-376.384712,2.186162,.159],[56.22,8.62,-375.64],[53.16,7.05,-375.91]]
const patio=[[-303.5,-198,0,.18],[-307.5,6.57,-201.2],[-303.5,4.1,-199]]
const routes=[
  ['slc-ledge',patio,204,hop,'inferred-bounds'],
  ['slc-miss',patio,204,hop,'world'],
  ['pac-pad',[[-314.791618,-315.740331,2.850396,.18],[-317.3,4.7,-317.9],[-315.18,2.22,-314.25]],120,pad,'world','1'],
  ['mc-chair',aisle,64,chair,'life','2'],
  // When every chair is occupied, E talks to a studying patron. Close that
  // conversation through the UI before the next prescribed seat attempt.
  ['mc-occupied',aisle,90,[...tap(6),...hold(12,14,'Escape'),...tap(48),...tap(72)],'sit-anywhere','2'],
  ['ion-depart',station,1440,hold(0,60),'transit'],
  ['ion-open',station,180,door,'transit'],
  ['ion-shut',station,180,door,'transit'],
  ['dock-lip',[[-670.821518,-200.941513,.47526885,.18],[-675.6,12.8,-200.2],[-671.7,9.56,-202.43]],162,drop,'berth-fixture'],
  ['dock-rail',[[-672.344020,-198.639745,-1.095527,.18],[-669.37,13.05,-204.3],[-671.88,9.86,-199.12]],108,
    [...hold(0,60),...reverse(72,90)],'world'],
  ['field-drop',field,162,drop,'plate-fixture'],
  ['field-step',field,162,drop,'plate-fixture'],
  ['lake-return',[[1075.7175,397.1314,-2.540395,.18],[1070.7,1.2,400.1],[1077,-5,399.6]],390,
    [...hold(0,150),...reverse(180,360)],'walker-water']
]
export const required=[...ids,...routes.map(([id])=>id)]
const pending=[
  ['slc-planter','student-life-centre','surveyed planter rim and normal',204,hop,['slc-miss','slc-ledge']],
  ['pac-swim','surface-swimming','lane four entry, depth and deck exit',480,swim,['pac-pad','lake-return']],
  ['pac-interrupt','surface-swimming','verified buoyant hold and return',480,[[0,'down','KeyW'],[120,'clear'],...reverse(210,450)],['pac-pad','lake-return']],
  ['pac-closed','surface-swimming','registered shut entry barrier',120,pad,['pac-pad','lake-return']],
  ['dock-open','west-dock','surveyed unobstructed lip and apron',162,drop,['dock-rail','dock-lip','field-drop','field-step']]
]
export const inventory=[...required,...pending.map(([id])=>id)]
// Reference both controls and pending integrations. Adding a family
// cannot establish coverage by name alone. All roles need an actual case.
const families=[
  ['player-controller','arts-up','dock-rail','arts-clear'],
  ['jump-and-landing','slc-ledge','slc-miss','slc-miss'],
  ['surface-swimming','pac-swim','pac-closed','pac-interrupt'],
  ['sit-anywhere','mc-chair','mc-occupied','mc-chair'],
  ['transit-rider-body','ion-open','ion-shut','ion-open'],
  ['receiving','dock-open','dock-rail','dock-lip']
]
export function registry(items=families){
  const seen=new Set()
  return items.map(([owner,positive,refusal,recovery])=>{
    if(!owner||seen.has(owner)||positive===refusal||![positive,refusal,recovery].every(id=>inventory.includes(id)))
      throw Error('Missing or duplicate movement family cases: '+owner)
    seen.add(owner)
    return {owner,positive,refusal,recovery}
  })
}
export function coverage(available,previous=required,installed=id=>existsSync('src/things/'+id+'/thing.ts')){
  const lost=previous.filter(id=>!available.includes(id)||
    id==='mc-occupied'&&(!installed('sit-anywhere')||!installed('smart-object-actions')))
  const integrations=pending.map(([id,owner,missing,ticks,inputs,controls])=>({
    id,owner,missing,ticks,inputs,controls,result:lost.includes(id)?'regression':
      installed(owner)?'needs site review':'unavailable'
  }))
  return {families:registry(),lost,integrations,ok:!lost.length&&integrations.every(r=>r.result==='unavailable')}
}
export function courses(){
  const arts=catalog().sort((a,b)=>a.id.localeCompare(b.id))
  const {version,device,viewport,when,seed,wait}=arts[0]
  const other=routes.map(([id,[pose,at,target],ticks,inputs,authority,level])=>{
    const [x,y,z]=at.map((v,i)=>v-target[i])
    const angles=[Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z))]
    const profile=authority+'-jump-v1'
    const config=profile+'-'+sha(JSON.stringify({id,pose,level,inputs,ticks,at,target}))
    const fixtures={'environment-state':{global:{wind:[0,0]}},[adapter]:{case:id,config,profile,pose}}
    return validate(structuredClone({version,id,device,viewport,when,seed,wait,sky:'Clear',pose,...(level?{level}:{}),ticks,inputs,
      cameras:[{id:'player',type:'player'},{id:'wide',type:'fixed',at,angles}],fixtures,stills:[0],video:false}))
  })
  if(required.length!==17||new Set(inventory).size!==22)throw Error('Incomplete movement inventory')
  return [...arts,...other]
}
