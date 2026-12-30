import type {seatDriver} from './seat.ts'
import {requestPhysics,acceptPhysics} from '../character-animation/transfer.ts'
import type {Receipt,Save} from './run.ts'
import {intersects,clear} from '../interaction-arbitration/geometry.ts'
import {Walker} from '../../physics.ts'
import {Chase} from '../../camera.ts'
import {Life} from '../../life.ts'
import {local} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import {createResidents} from '../resident-model/index.ts'
import {benchAction,connect,owner} from './benches.ts'
import {keyOf,type Decision} from './index.ts'

export function court(ctx:Context){
  const ids=['a','b','c','d'],site=ctx.physics.streetActivity!,life=ctx.city.life
  const saved=life.occupancy
  let link:ReturnType<typeof connect>,residents:ReturnType<typeof createResidents>,ms=0
  let events:unknown[]=[]
  const isolated=new Life(),p=new Walker(),cam=new Chase()
  let detach=()=>{},proof:ReturnType<typeof seatDriver>|undefined
  let gate='',answer:Receipt='pending',resultCount=0
  let body:ReturnType<typeof ctx.people.createBody>|undefined
  const town={people:ids.map(id=>({id,name:id,age:25,household:'home-'+id,languages:['en'],role:'visitor',duty:'visitor',work:null,shift:null,appearance:{numeric:37}})),
      households:ids.map(id=>({id:'home-'+id,members:[id],incomeBand:0,vehicles:[],offMap:true})),edges:[],fleet:[]}
  function bind(){
    const former=detach
    former()
    const person=body=ctx.people.createBody(0,ctx.people.appearance(0,37).palette)
    person.identify('resident','a',37)
    const free=residents.bind('a','visitor',person)
    const rig=proof=link.service.attachSeat('a',fixture().key,person)
    detach=()=>{free();rig.dispose();person.releaseRig();person.group.removeFromParent();body=undefined;proof=undefined}
    return free
  }
  function start(saved?:Save,people?:ReturnType<typeof residents.save>,missing=false){
    stop()
    if(!saved){ms=0;events=[];gate='';answer='pending';resultCount=0}
    residents=createResidents(720,town,people)
    link=connect(ctx,residents,[benchAction('trial',2000,()=>true),
      {...benchAction('meal',2000,()=>true),result:(_,mode)=>{if(mode==='commit')resultCount++;return answer}}],()=>{},p=>gate!==p)
    link.service.subscribe({},e=>events.push(e))
    if(saved){
      if(missing)link.service.withdraw(fixture().key,1,'missing')
      link.service.restore(saved)
    }else bind()
  }
  function stop(){
    detach();detach=()=>{}
    isolated.reset();link?.dispose();residents?.stop();life.occupancy=saved
  }
  function reset(disabled=false){
    stop();life.reset();ctx.controls.clear()
    ms=0;events=[]
    residents=createResidents(720,town)
    link=connect(ctx,residents,[{...benchAction('pair',2000,()=>true),sets:[['0','2']]}],null)
    if(disabled)life.occupancy=undefined
    isolated.occupancy=link.bridge
    link.service.subscribe({},event=>events.push(event))
    const f=site.furniture.items[31],q=f.seats[1],[x,z]=local(f.x,f.z,f.yaw,0,.87)
    const yaw=Math.atan2(x-q.x,z-q.z)
    p.teleport(x,ctx.physics.height(x,z),z,yaw);cam.place(yaw,.2)
  }
  function fixture(){
    const row=[...link.rows.values()].find(p=>p.id===31)!
    return {row:structuredClone(row),key:keyOf(owner+'/furniture',row),action:benchAction('pair',2000,()=>true)}
  }
  function act(){
    isolated.act(p,cam,ctx.rooms,site,{selected:[]} as unknown as Context['people'],{} as Context['sound'])
    return {seat:site.furniture.items[31].seats.indexOf(isolated.seat?.point!),x:p.x,z:p.z}
  }
  function advanceTo(end:number){
    if(end<ms)throw Error('Reversed court clock')
    while(ms<end){ms=Math.min(end,ms+10);link.service.dispatch(Math.ceil(ms/10),ms)}
  }
  return {reset,stop,start,fixture,act,advanceTo,
    showActor(visible:boolean){if(body)body.group.visible=visible},
    sight(){
      const f=site.furniture.items[31],q=f.seats[1],aim={x:q.x,y:q.y+.616,z:q.z}
      const eye={x:ctx.player.x,y:ctx.player.y+1.374,z:ctx.player.z}
      return [ctx.camera.position,eye].map(origin=>({clear:clear(ctx.physics,origin,aim),pieceHits:f.barriers.filter(b=>intersects(origin,aim,b)).length}))
    },
    detach:()=>detach(),block:(p:string)=>gate=p,answer:(v:Receipt)=>answer=v,
    reload:(saved:Save,missing=false)=>start(saved,residents.save(),missing),
    replace(){
      const old=bind()
      bind();old()
      return residents.forBody(body!)==='a'&&residents.snapshot().bindings===1
    },
    stale:()=>residents.commit('court',1,{a:residents.get('a')!.revision},[{kind:'mood',id:'a',key:'quiet',value:1}]),
    takeover(){
      const h=body!.body!,token={id:'fall'}
      const frame=requestPhysics(h,token,h.history.at(-1)!.time)
      return !!frame&&acceptPhysics(token,frame)
    },
    read:()=>({soles:proof?.soles(),errors:proof?.errors(),layer:proof?.active(),at:body?.group.position.toArray(),
      hunger:residents.needs('a')?.hunger,fact:residents.fact('a',owner,'attempt'),resultCount,serial:residents.serial(owner)}),trace:()=>structuredClone(events),get service(){return link.service},
    send:(d:Decision)=>link.service.request(d),pin:()=>ctx.controls.clear(),camera:ctx.camera}
}
