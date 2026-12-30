import type {Handle,Policy} from '../../../src/things/audio-system/index.ts'
import type {TextService} from '../../../src/things/localized-text-system/index.ts'
import {fixture} from './fixture.ts'

function check(v:unknown,what:string){if(!v)throw Error('Allocation: '+what)}
const key=(i:number)=>String(i).padStart(3,'0')
const loop={loop:true}
export function pressure(text:TextService,reverse=false){
  const f=fixture(text),{audio:a,mix:m,at,source}=f
  const ids=Array.from({length:256},(_,i)=>i)
  if(reverse)ids.reverse()
  const log=[]
  function expect(b:number,speech=true){
    const counts=m.read().counts
    const expected=[...Array.from({length:b-(speech?2:1)},(_,i)=>key(i)),'254']
    if(speech)expected.push('255')
    check(counts.active.sort().join()===expected.join(),'wrong prefix at '+f.now())
    check(counts.virtual===(speech?256:255)-b&&!counts.waiting&&!counts.releasing,'voice counts')
    return counts
  }
  try{
    a.batchLevels(()=>{
      for(const i of ids)source(key(i),{
        bus:i===255?'speech':i===254?'radio':'ambience',mix:i===255?{address:'player'}:undefined,
        priority:i===255?30:i===254?20:0},'load').start(loop)
    })
    log.push(expect(48))
    const sequence=()=>a.activeCues().find(q=>q.key==='255')!.sequence
    const first=sequence()
    at(.1);m.setLimit(32);check(a.stats().releasing===16,'budget reduction')
    at(.12);log.push(expect(32))
    at(.2);m.configure({speech:{percent:100,muted:true}})
    check(a.stats().waiting===1&&a.stats().sounding===31,'replacement must wait')
    at(.22);log.push(expect(32,false))
    at(.3);m.reset();at(.32);log.push(expect(32));check(sequence()>first,'new sequence')
    at(.4);m.setLimit(48);log.push(expect(48))
    at(.5);m.setLimit(40);at(.52);log.push(expect(40))
    for(const n of [31,32.5,49,NaN,Infinity])check(!m.setLimit(n)&&m.read().budget===40,'invalid limit')
    const control=a as unknown as {selector:Policy},previous=control.selector
    try{
      control.selector=()=>{throw Error('test selector fault')}
      at(.6);m.setLimit(32);at(.62);log.push(expect(32))
    }finally{control.selector=previous}
    return log
  }finally{f.stop()}
}

export function paths(text:TextService){
  const f=fixture(text),{audio:a,mix:m,source,at}=f
  try{
    m.setLimit(32)
    const point=(x:number,z:number)=>({x,y:0,z})
    const line=(x:number)=>({a:point(x,-1),b:point(x,1),radius:.1,base:-1,top:1})
    a.surface('room','glass',line(2),{kind:'glass'})
    a.surface('room','wall',line(-2),{kind:'wall'})
    a.batchLevels(()=>{
      for(let i=0;i<31;i++)source(key(i),{priority:40}).start(loop)
      source('glass',{point:point(4,0)}).start(loop)
      source('wall',{point:point(-4,0)}).start(loop)
      source('open',{point:point(0,4)}).start(loop)
    })
    const winner=()=>a.activeCues().find(q=>!!q.position)!.key
    const result=[winner()]
    a.commit({...a.pose,right:point(-1,0),forward:point(0,1)})
    result.push(winner())
    a.batchLevels(()=>{
      for(const owner of ['b','a'])source('same',{gain:1},owner).start(loop)
    })
    at(.02);result.push(a.activeCues().find(q=>q.key==='same')!.owner)
    check(result.join()==='open,open,a','obstruction, rotation and owner')
    return result
  }finally{f.stop()}
}

export function steals(text:TextService){
  const f=fixture(text),{audio:a,mix:m,source,at}=f
  const starts:string[]=[],occupancy:number[]=[]
  let physical=0
  const instrument=(name:string)=>({instrument:()=>{
    starts.push(name);occupancy.push(++physical)
    return {stop(){physical--},ended:new Promise<void>(()=>{})}
  }})
  try{
    m.setLimit(32)
    const handles:Handle[]=[]
    a.batchLevels(()=>{
      for(let i=0;i<32;i++){
        const h=source(key(i),{asset:instrument(key(i)),priority:i<31?40:0,mix:{role:'background'}})
        handles.push(h);h.start(loop)
      }
    })
    const shot=(id:string,p:number)=>source(id,{asset:instrument(id),priority:p})
    const first=shot('first',30),last=shot('last',40)
    first.start();check(a.stats().waiting===1&&physical===32,'first waiting')
    at(.01);last.start();check(!first.requested&&last.requested,'superseded')
    at(.02);check(starts.slice(32).join()==='last'&&a.stats().dropped===1,'displaced shot')
    const peak=Math.max(...occupancy)
    check(peak===32,'overlap')
    last.stop();last.stop()
    a.batchLevels(()=>{for(const h of [...handles,first,last])h.dispose()})
    at(.04)
    check(!a.stats().handles&&!a.stats().releasing&&!physical&&!f.pending(),'slot teardown')
    return {starts:starts.slice(32),peak,physical}
  }finally{f.stop()}
}

export async function travel(text:TextService,mode:'commit'|'rollback'|'revoked'|'decoder'|'restart'){
  const f=fixture(text),{audio:a,mix:m,source,at}=f
  const offsets:number[]=[],old:Handle[]=[]
  let finish!:(b:AudioBuffer)=>void
  try{
    m.setLimit(32)
    const receiver=source('portable',{bus:'radio',asset:{instrument:(_c,_input,_at,offset)=>{
      offsets.push(offset)
      return {stop(){},ended:new Promise<void>(()=>{})}
    }}})
    a.batchLevels(()=>{
      for(let i=0;i<31;i++){
        const h=source(key(i),{bus:'ambience'})
        old.push(h);h.start(loop)
      }
      receiver.start({loop:true,programme:()=>f.now()%2})
    })
    const attack=source('attack',{priority:40})
    attack.start({delay:.5})
    check(a.stats().sounding===32&&a.stats().pending===1&&!a.stats().releasing,'early reservation')
    const late=source('late',{asset:async()=>new Promise<AudioBuffer>(resolve=>{finish=resolve})})
    if(mode==='decoder'){late.start(loop);await Promise.resolve()}
    at(.1);a.travel(true)
    if(mode!=='rollback')for(const h of old)h.dispose()
    if(mode==='revoked')receiver.dispose()
    if(mode==='decoder'){late.dispose();finish({duration:2} as AudioBuffer);await Promise.resolve()}
    if(mode==='restart'){a.dispose();check(!attack.requested&&!f.pending(),'restart teardown')}
    else{
      at(.5);receiver.setGain(0);at(1);a.travel(false)
      check(a.stats().sounding===(mode==='rollback'?31:0),'old area')
      at(5);receiver.setGain(1)
    }
    check(offsets.join()===(mode==='revoked'||mode==='restart'?'0':'0,1'),'receiver offset')
    check(!f.events.some(q=>q.key==='attack'||q.key==='late')&&a.levels().buses.radio.duck===1,'stale playback')
    return {mode,offsets,active:a.stats().sounding}
  }finally{f.stop()}
}
