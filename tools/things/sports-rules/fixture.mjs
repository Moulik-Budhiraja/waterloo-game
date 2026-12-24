// Test page only: opens matches on the park court and feeds them events. The shipped catalogue never loads this file.
import {basketball} from '../../../src/park-plan.ts'

const five=k=>Array.from({length:7},(_,i)=>k+(i+1))
let instance,service,hud,text,ground,match,serial=0
const statuses=[],waits=new Set(),seen=[]
const place=()=>({world:'waterloo',x:basketball.x,y:ground.at(basketball.x,basketball.z),z:basketball.z,yaw:basketball.yaw,
  length:basketball.length,width:basketball.width})
const now=()=>match.snapshot().instant
function feed(events){
  return events.map(({kind,actor,data,target,instant=now(),serial:n=serial+1})=>{
    const status=match.event({source:'page',serial:n,instant,kind,actor,...(target?{target}:{}),...(data?{data}:{})})
    if(['committed','late','invalid'].includes(status))serial=n
    statuses.push([kind,status])
    return status
  })
}
function must(...events){
  const answers=feed(events)
  if(answers.some(a=>a!=='committed'))throw Error(JSON.stringify([events,answers,match.snapshot()]))
}
/** Game time without frames: the module's own update, so every clock rule runs. */
function pass(seconds){for(let left=seconds;left>1e-9;left-=.1)instance.update({dt:Math.min(.1,left),elapsed:0,local:undefined,tick:0})}
const restart=side=>({kind:'restart',actor:(match.snapshot().ball??side)+'1'})
const basket=(side,points)=>({kind:'score',actor:side+'1',data:{points}})
function play(rows){for(const [side,points] of rows){must(restart(side));pass(1);must(basket(side,points));pass(2)}}
function open(rules,id,extra={}){
  serial=0
  const n=rules==='basketball-pickup'?3:7
  const {status}=service.open('page',{id,rules,start:Date.parse('2026-06-16T12:00:00-04:00'),place:place(),
    sides:{a:{name:'Warriors',players:five('a').slice(0,n)},b:{name:'Visitors',players:five('b').slice(0,n)}},...extra})
  if(status!=='committed')throw Error('open '+status)
  match=service.match(id)
}
/** A league game live in its second half, after `a` and `b` baskets of two and any other rows. */
function league(id,a,b,clock,rows=[]){
  open('basketball-league',id)
  for(let i=0;i<Math.max(a,b);i++){if(i<a)rows.push(['a',2]);if(i<b)rows.push(['b',2])}
  play(rows)
  must(restart('a'))
  pass(match.snapshot().clock/1000+.1)
  while(match.snapshot().phase==='break')pass(1)
  must(restart('a'))
  pass((match.snapshot().clock-clock)/1000)
}
const scenes={
  'feed-pickup'(id){open('basketball-pickup',id)},
  'feed-league'(id){
    // 22-16, then a three and a two, the second of them at 3:41.
    league(id,11,8,231000)
    must(basket('b',3));pass(2);must(restart('a'))
    pass((match.snapshot().clock-221000)/1000);must(basket('a',2))
  },
  /** Two minutes left with a chosen lead, live. */
  'last-ten'(id){league(id,20,15,120000)},
  'last-eleven'(id){league(id,9,5,120000,[['a',3]])}
}
const api={
  scene(name,seed=0){
    if(!scenes[name])throw Error('No scene '+name)
    seen.length=0
    scenes[name](name+'/'+seed)
    return api.state()
  },
  feed,pass,play,
  adopt(id){match=service.match(id);serial=match?.snapshot().serials.page??0;return !!match},
  until:type=>seen.some(e=>e.type===type)?Promise.resolve(seen.find(e=>e.type===type)):new Promise(done=>waits.add({type,done})),
  state:()=>match&&structuredClone(match.snapshot()),
  notices:()=>structuredClone(seen),
  finals:()=>structuredClone(service.finals()),
  locale:l=>text.configure({locale:l}),
  review:()=>[...hud.review()],
  rows:()=>structuredClone(hud.read().extensions),
  open,service:()=>service,
  timing(n){
    const out=[],started=performance.now()
    for(let i=0;i<n/10;i++){
      const t=performance.now()
      for(let k=0;k<10;k++)instance.update({dt:1/60,elapsed:0,local:undefined,tick:0})
      out.push((performance.now()-t)/10)
    }
    const mean=(performance.now()-started)/n
    out.sort((a,b)=>a-b)
    return {mean,median:out[out.length>>1],p95:out[Math.floor(out.length*.95)]}
  }
}
export function overlay(entries){
  return [...entries.map(item=>item.id!=='sports-rules'?item:{...item,async setup(ctx){return instance=await item.setup(ctx)}}),{
    id:'sports-page',requires:['sports-rules','hud-core-readouts','localized-text-system'],
    setup(ctx){
      service=ctx.get('sports-rules');hud=ctx.get('hud-core-readouts');text=ctx.get('localized-text-system');ground=ctx.ground
      ctx.onCleanup(service.subscribe('sports-page',e=>{
        seen.push(e)
        for(const w of [...waits])if(w.type===e.type){waits.delete(w);w.done(e)}
      }))
      window.sports=api
      return {}
    }
  }]
}
