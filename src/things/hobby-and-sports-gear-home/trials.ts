import {walkingBike} from './walk.ts'
import {DamageModel} from '../damage-model/model.ts'
import {furniture,type Definition,type Placement} from '../furniture-asset-contract/index.ts'
import {createInventory,itemId,type Batch,type Data} from '../inventory-and-ownership/index.ts'
import {activities,consumers,type Intent,type Saved,accepts} from './activity.ts'
import {room} from './index.ts'
import type {Pose} from './render.ts'

export function exercise(defs:Definition[],d:Definition,actor:string,input:Intent['input'],trial:string,
  frame:(ms:number,pose:Pose,pairHeld:boolean,z:number)=>void){
  const k=d.data.family,provider='gear-fixture',key=d.asset.model,id=itemId(provider,key)
  const p:Placement={provider,key,owner:'H',revision:1,permitted:trial==='theft'?[]:['P','R'],
    grants:[{actor,uses:['use'],lender:'H'}],
    place:{city:'Waterloo',room:'fixture',level:0,anchor:'station',xyz:[0,0,0],q:[0,0,0,1],support:d.data.supports[0]}}
  let inv=createInventory(),controller=new AbortController(),f=furniture(controller.signal,{inventory:inv,damage:new DamageModel()})
  const row=f.registration(d,p),units:Batch['units']=[row]
  if(k==='bag'){
    const pair=f.registration(defs.find(a=>a.data.family==='skates')!,{...p,key:'pair'})
    units.push({...pair,place:{parent:id,slot:'bay',position:'left'}})
  }
  if(k==='skates')row.def=Object.assign(row.def,{socket:'feet'})
  if(['rod','skates','guitar'].includes(k)&&trial!=='theft')units[0]={...row,place:{actor,slot:'right'}}
  inv.register(provider,1,{units})
  let clear=true,intact=true,power=true,feet=true,carrier=450,exits=0,claims=0,serial=1,z=0,rolling=false
  const bike=walkingBike(inv,id,actor,()=>720,()=>clear,()=>intact)
  let pose:Pose={},fail=false,writes=0
  const cues:{effect:string,pitches:number[],duration:number}[]=[],events:object[]=[]
  const check=(ok:unknown,msg:string)=>{if(!ok)throw Error([key,trial,actor,input,msg,JSON.stringify(events.slice(-2))].join(' '))}
  function setup(saved?:Saved){
    const a=activities(f,inv,saved,()=>{if(fail)throw Error('disk');writes++})
    a.on(e=>events.push(e))
    a.bind(d,p,{room:()=>room(d),visible:()=>true,dismount:()=>exits++,
      proof:()=>({profile:'adult',minute:720,clear,stance:true,level:true,reach:true,intact,feet,seated:true,carrier,
        error:0,angle:0,vertical:0,distance:0,power:{dry:true,watts:power?100:0,cable:1000,bend:25}}),
      paint:s=>pose=structuredClone(s),claim:()=>{claims++;return ()=>{claims--}},
      control:q=>{if(k!=='bike')return true;rolling=q.point==='roll';return rolling?bike.take():bike.park()},
      cue:(effect,pitches,duration)=>cues.push({effect,pitches,duration})})
    return a
  }
  let a=setup()
  function snapshot(){return a.read(id,actor)!}
  function at(t:number){
    a.advance(t)
    frame(t,pose,!!inv.get(itemId(provider,'pair'))?.holder,z)
    return snapshot()
  }
  function press(point:string,ok=true,extra:Partial<Intent>={}){
    const mode=input==='touch'||input==='routine'?input:['strum','wear','wind','pack','swing'].includes(point)?'primary':'E'
    const q:Intent={actor,id,point,producer:actor,serial,input:mode,...extra}
    check(a.request(q)===ok,'request '+point+' expected '+ok)
    if(ok)serial++
    return q
  }
  function reload(){
    const s=JSON.parse(JSON.stringify(a.save())) as Saved,ledger=JSON.parse(JSON.stringify(inv.save())) as Data
    check(accepts(s),'invalid save')
    a.stop();controller.abort()
    inv=createInventory(ledger);controller=new AbortController();f=furniture(controller.signal,{inventory:inv,damage:new DamageModel()})
    a=setup(s)
  }
  function deploy(point:string){
    press(point);at(550);check(cues[0]?.effect==='catch','catch')
    check(at(750).fraction===.5,'half')
    check(at(950).fraction===1,'open')
    at(1250)
  }
  at(0);at(100)
  if(trial==='routine'){
    check(a.routine(actor,'fixture',k,12000),'routine')
    at(11000)
    if(k==='game')check(snapshot().positions[1]===2&&snapshot().stop===0,'routine move')
    else if(k==='trainer'||k==='mat')check(snapshot().cycles===4,'routine cycles')
    else check(cues.length===4,'routine practice')
    check(!a.stats().claims,'routine exit')
  }else if(trial==='handoff'){
    const point=({guitar:'strum',rod:'wind',skates:'wear',game:'open',easel:'draw',machine:'feed'} as Record<string,string>)[k]
    for(const [consumer,families] of Object.entries(consumers)){
      if(!families.includes(k))continue
      let accepted=false,replies=0
      a.attach(consumer,1,(intent,state,def)=>{
        check(intent.id===id&&state.model===def.asset.model,'consumer identity')
        replies++
        if(accepted)return {cancel(){},done:Promise.resolve('complete')}
      })
      press(point,false,{consumer});accepted=true
      const q=press(point,true,{consumer});check(a.request(q)&&replies===2,'handoff')
      a.cancel(actor)
    }
    check(!cues.length,'specialist leaked practice')
  }else if(k==='bag'){
    if(trial==='pane'){
      clear=false;press('pull',false);at(300);clear=true;at(400);press('pull');check(at(1250).fraction===1,'pane')
    }else if(trial==='block'){
      press('pull');at(750);clear=false;check(at(751).fraction===.5,'stop')
      at(1300);clear=true;at(1400);press('retrieve',false);press('pull')
      check(at(2050).fraction===0&&snapshot().grams===4200,'return')
    }else{
      press('pull');at(200);press('pull',false,{repeat:true})
      at(550);check(cues.length===1,'one catch');check(at(750).fraction===.5,'45 degrees')
      check(at(950).fraction===1&&inv.contents(id).length===1,'open')
      at(1250);at(1350);press('retrieve')
      check(at(1800).grams===2300&&inv.held(actor).some(u=>u.gross===1900),'retrieve')
      at(1950);at(2050);press('pack');check(at(2500).grams===4200,'pack');at(2650)
    }
  }else if(trial==='theft'){
    press('carry',false);fail=true
    const q=press('carry',true,{theft:{case:'fixture-case',location:'fixture'}})
    at(700);check(a.request(q)&&writes===0,'replay')
    fail=false;a.retry();check(writes===1,'retry');reload()
    check(inv.get(id)?.holder===actor&&inv.get(id)?.owner==='H'&&inv.history(id).length===1&&a.request(q),'theft')
  }else if(k==='guitar'||k==='rod'||k==='skates'){
    feet=trial!=='socket'
    press(k==='guitar'?'strum':k==='rod'?'wind':'wear',feet)
    if(trial==='loss'){at(249);intact=false}
    at(250)
    check(cues.length===Number(feet&&intact),'held contact')
    if(k==='skates')check((inv.held(actor).some(v=>'slot' in v.place&&v.place.slot==='feet'))===feet,'feet')
    if(k==='rod')check(snapshot().turn===(intact?.5:0),'reel')
    at(400)
  }else if(k==='keyboard'){
    press('key-69');at(550);check(pose.fraction===1&&cues[0]?.pitches[0]===440,'A4');at(700)
  }else if(k==='machine'||k==='easel'){
    press(k==='machine'?'feed':'draw');at(550);at(1049);check(!cues.length,'early')
    if(trial==='cut')power=false
    at(1050);check(snapshot().lines+snapshot().feed===Number(power),'stroke')
    at(1550);at(1600);power=true;at(1650);check(cues.length===Number(trial!=='cut'),'restart')
  }else if(k==='trainer'){
    press('saddle');at(200);press('saddle-far',false,{actor:actor==='P'?'R':'P'})
    at(650);at(850)
    if(trial==='break'){at(899);intact=false;at(900);intact=true;at(1850);check(!snapshot().cycles,'partial')}
    else{at(1350);check(pose.turn===.5,'opposite');check(at(1850).cycles===1,'turn');at(1900);a.cancel(actor);at(2250)}
    check(exits===1,'exit')
  }else if(k==='mat'){
    deploy('unroll');check(!snapshot().cycles,'no exercise')
    if(trial!=='roll'){
      reload();at(100);press('exercise');at(1377);check(pose.exercise===0,'footing')
      at(1877);check(pose.exercise===1,'high');check(at(2377).cycles===1,'return');a.cancel(actor)
    }
  }else if(k==='game'){
    deploy('open');reload();at(100);press('piece-1');at(550);check(pose.selected===1,'tilt')
    at(600);press('piece-1',false,{actor:actor==='P'?'R':'P'})
    at(800);press('spot-2');at(1249);if(trial==='cancel')a.cancel(actor)
    at(1250);at(1400)
    const other={...p,key:'other',place:{...p.place,room:'other'}}
    inv.register(provider,2,{units:[f.registration(d,other)]})
    const elsewhere=itemId(provider,other.key)
    const unbind=a.bind(d,other,{room:()=>room(d),visible:()=>true,dismount(){},proof:()=>{throw Error('no request')},
      claim:()=>undefined,paint(){},cue(){}})
    check(a.read(elsewhere,actor)?.positions[1]===1,'unit isolation')
    unbind();reload();check(snapshot().positions[1]===(trial==='cancel'?1:2),'position')
  }else if(k==='stick'){
    carrier=449;press('shaft',false);carrier=450;press('swing');at(550);check(cues.length===1,'swish');at(900)
  }else if(k==='bike'){
    if(trial==='walk'){
      press('roll');at(700);at(800);check(rolling,'control');bike.step(1,1.28)
      const moved=inv.get(id)!.place
      check('xyz' in moved&&Math.abs(moved.xyz[2]+1.28)<.00001&&bike.state().grounded,'wheel route')
      if('xyz' in moved)z=moved.xyz[2]
      pose.turn=bike.state().turn;at(1800)
      bike.step(.5,0);check(!bike.state().speed,'brake')
      const rest=inv.get(id)!.place
      if('xyz' in rest)z=rest.xyz[2]
      at(2300);at(2400);press('park');at(2600)
      intact=false;press('roll',false);check(!rolling&&!bike.state().controlled&&inv.byProvider(provider).length===1,'park')
    }else{press('bell-tab');at(550);check(cues.length===1,'bell');at(700)}
  }
  a.stop();controller.abort();check(!claims,'claim leak')
  return {events,cues,writes}
}
