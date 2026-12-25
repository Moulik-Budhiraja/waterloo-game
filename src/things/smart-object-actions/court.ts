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
  function stop(){
    isolated.reset();link?.dispose();residents?.stop();life.occupancy=saved
  }
  function reset(disabled=false){
    stop();life.reset();ctx.controls.clear()
    ms=0;events=[]
    residents=createResidents(720)
    residents.register('court',1,{people:ids.map(id=>({id,name:id,age:25,household:'home-'+id,languages:['en'],role:'visitor',duty:'visitor',work:null,shift:null,appearance:{numeric:37}})),
      households:ids.map(id=>({id:'home-'+id,members:[id],incomeBand:0,vehicles:[],offMap:true})),edges:[],fleet:[]})
    link=connect(ctx,residents,[{...benchAction('pair',2000,()=>true),sets:[['0','2']]}])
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
  return {reset,stop,fixture,act,advanceTo,trace:()=>structuredClone(events),get service(){return link.service},
    send:(d:Decision)=>link.service.request(d),pin:()=>ctx.controls.clear(),camera:ctx.camera}
}
