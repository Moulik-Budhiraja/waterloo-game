import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {createHost} from '../../../src/things/feature-modules/index.ts'
import {createResidents} from '../../../src/things/resident-model/index.ts'
import {createActions,keyOf} from '../../../src/things/smart-object-actions/index.ts'
import {benchAction} from '../../../src/things/smart-object-actions/work.ts'
import {site} from '../../../tests/world.mjs'
import {local} from '../../../src/geo.ts'

const hash=()=>['src/things/smart-object-actions/index.ts','src/things/feature-modules/index.ts','src/main.ts','src/crowd.ts']
  .map(p=>createHash('sha256').update(readFileSync(p)).digest('hex'))
async function run(reverse,n){
  const root=mkdtempSync(join(process.argv[2],'providers-')),dir=join(root,'src/things'),base=join(dir,'feature-modules')
  mkdirSync(base,{recursive:true})
  const ids=Array.from({length:n},(_,i)=>'test-'+i)
  const f=site.furniture.items[31],slots=f.seats.map((q,i)=>{
    const frame={x:q.x+1,y:q.y,z:q.z,yaw:q.seat+Math.PI}
    const [x,z]=local(frame.x,q.z,q.seat,0,.8),front={...frame,x,z}
    return {id:String(i),frame,approaches:{front},exits:[front],clearance:.247,resources:[]}
  })
  const row={id:'copy',level:0,part:'seat',revision:1,slots,tags:[],verbs:ids.map(id=>id+'/inspect')}
  const key=keyOf('copy',row),before=hash()
  for(const id of [...ids,'test-place'].sort().reverse()){
    mkdirSync(join(dir,id))
    const setup=id==='test-place'?
      "ctx.onCleanup(s.place('copy',[s.row]));ctx.onCleanup(s.bind(s.key,1,{ready:()=>true,clear:()=>true}))":
      "ctx.onCleanup(s.define(ctx.id,[{...s.action,id:ctx.id+'/inspect'}]))"
    writeFileSync(join(dir,id,'thing.ts'),"export default {id:'"+id+"',requires:['smart-object-actions'],setup(ctx){const s=ctx.get('smart-object-actions');"+setup+";return {}}}")
  }
  writeFileSync(join(base,'catalog.mjs'),catalogSource(root))
  const entries=(await import(pathToFileURL(join(base,'catalog.mjs')))).catalogue()
  assert.deepEqual(hash(),before)
  const actors=['a','b','c','d']
  const residents=createResidents(720,{people:actors.map(id=>({id,name:id,age:25,household:'home-'+id,languages:['en'],role:'visitor',duty:'visitor',work:null,shift:null,appearance:{numeric:37}})),
    households:actors.map(id=>({id:'home-'+id,members:[id],incomeBand:0,vehicles:[],offMap:true})),edges:[],fleet:[]})
  const s=createActions(id=>!!residents.get(id),residents)
  const service={...s,row,key,action:benchAction('inspect',2000,()=>true)}
  const host=createHost([{id:'smart-object-actions',setup:()=>({service})},...reverse?entries.reverse():entries],{})
  await host.start()
  const q={actor:'a',origin:slots[1].approaches.front,level:0,radius:3,access:true,route:()=>.36}
  const trace=[],off=s.subscribe({},e=>trace.push([e.phase,e.ms]))
  assert.equal(s.offers(q).length,n*3)
  const send=(actor,i)=>s.request({query:{...q,actor},choice:s.offers(q)[i*n],producer:'visitor',serial:1,tick:1})
  send('a',1)
  if(n>1){send('b',0);send('c',2);send('d',0)}
  s.dispatch(1,10)
  assert.equal(s.inspect(key).excluded.length,n===1?1:3)
  s.dispatch(2,3110)
  assert.equal(s.inspect(key).excluded.length,0)
  assert.equal(trace.filter(([p])=>p==='completed').length,n===1?1:3)
  assert.equal(trace.at(-1)[1],3110)
  off();host.stop()
  assert(!s.inspect(key)&&!s.offers(q).length&&!s.save().runs.length)
  s.stop();residents.stop()
  return trace
}
assert.deepEqual(await run(true,1),await run(false,1))
await run(false,200)
console.log('Independent inspection 3110 ms, reverse order matched, 600 choices, three holders, clean disposal')
