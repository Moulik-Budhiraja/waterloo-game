import {Matrix4} from 'three'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {TraversalService,type Actor} from './service.ts'
import {rail} from './rail.ts'
import {extract,slab,type Point,type Profile} from './index.ts'

export function railTrial(){
  const p=new PhysicsService(),s=new TraversalService(p)
  const box=(id:string,position:Point,half:Point)=>{
    const b=p.registerBody({owner:'fixture',id,position,mode:'static',parts:[{id,shape:{kind:'box',half}}]})
    if(!b.ok)throw Error(b.reason)
    return b
  }
  try{
    const h=s.bind(rail('inferred',new Matrix4(),1.2,1.023,.044,'fixture',true))
    const read=(x=0)=>s.query({origin:[x,1,x],bounds:[[x-1,0,x-1],[x+1,2,x+1]],level:0,kinds:['vault']}).marks
    const sides=read(),north=sides.find(c=>c.outward[2]>0)!
    const actor:Actor={level:0,feet:[0,0,1],origin:[0,1.3,1],reach:2,path:[]}
    const gap=s.approach(actor,north)
    box('ground',[4,-.1,4],[8,.1,8])
    const clear=s.approach(actor,north)
    const wall=box('wall',[0,1,-.194],[1,1,.05])
    const blocked=s.recheck(clear,actor)
    wall.remove()
    h.update({pose:new Matrix4().makeRotationY(Math.PI/2).setPosition(8,0,8)})
    const moved=read(8).filter(c=>c.key===north.key),old=read().length
    const east:Actor={...actor,feet:[9,0,8],origin:[9,1.3,8]}
    const selected=s.approach(east,moved[0])
    h.release()
    return {fixture:'inferred, not installed',sides:sides.map(c=>c.outward[2]),crown:north.point[1],
      gap:gap.status,clear:clear.status,blocked:blocked.status,exit:blocked.exit??null,
      old,moved:moved.length,east:moved[0].outward[0],selected:selected.status,
      stale:s.recheck(selected,east).status,remaining:s.size}
  }finally{s.stop();p.dispose()}
}

export function locality(){
  const p=new PhysicsService(),s=new TraversalService(p)
  const profile:Profile={version:1,owner:'fixture',model:'square',variant:'plain',part:'top',surface:'front',
    material:'wood',date:'2026-12-25',reason:'locality',source:'square',floor:-1,triangles:slab(-.5,.5,.5,1,0),canCross:false}
  const marks=extract(profile,'square')
  s.visits.decodes++
  const handles=[]
  const read=(level:number)=>{
    const y=level*4,before=s.visits.decodes
    const result=s.query({level,bounds:[[3,y-1,3],[5,y+1,5]],origin:[4,y,4]})
    return {...s.visits,decodes:s.visits.decodes-before,ids:result.marks.map(c=>c.instance)}
  }
  try{
    const add=(level:number,i:number)=>s.bind({owner:'fixture',instance:level+'/'+i,variant:'plain',revision:'square',
      parts:['top'],patches:[{profile,marks}],level,pose:new Matrix4().makeTranslation(4+8*i,4*level,4)})
    handles.push(add(0,0))
    const first=read(0)
    for(let i=1;i<=4096;i++)handles.push(add(0,i))
    handles.push(add(1,0))
    const distant=read(0),upper=read(1)
    handles.forEach(h=>h.release())
    return {first,distant,upper,remaining:s.size}
  }finally{s.stop();p.dispose()}
}

import {graphPatch} from './authored.ts'
import {check} from '../physics-and-ragdoll/shapes.ts'

export async function consumers(){
  const p=new PhysicsService(),s=new TraversalService(p)
  const results:string[][]=[]
  const section:Profile={version:1,owner:'trial',model:'slab',variant:'plain',part:'surface',surface:'front',
    material:'wood',date:'2026-12-25',reason:'isolated consumer',source:'trial',floor:0,triangles:slab(-.6,.6,0,.6,.45)}
  const flat={profile:section,marks:extract(section,'trial')}
  const cases=[
    ['ledge-grab-and-mantle','ledge',flat],
    ['vault-and-hurdle','vault',flat],
    ['sit-anywhere','seat',flat],
    ['ladder-climbing','ladder',graphPatch(section,{kind:'ladder',width:.6,rungs:[.3,.6,.9,1.2],top:1.5,missing:[]})],
    ['tree-climbing','branch',graphPatch(section,{kind:'branch',axes:[[[0,1,0],[1,1,0]],[[1,1,0],[2,1,0]]],radius:.1})],
    ['lean-and-idle','lean',graphPatch(section,{kind:'lean',width:1,height:2})],
    ['hiding-spots','hide',graphPatch(section,{kind:'hide',width:1,depth:1,height:.6,closed:false})],
    ['pick-up-and-hold','ledge',flat]
  ] as const
  try{
    for(const [name,kind,patch] of cases){
      const events:string[]=[]
      const off=s.changed(e=>events.push(e.kind))
      await s.loads.read(0,name,new AbortController().signal,async()=>patch,part=>s.bind({
        instance:name,owner:'trial',level:0,pose:new Matrix4(),parts:['surface'],revision:'trial',variant:'plain',patches:[part]}).release)
      await s.ready(0)
      const marks=s.query({bounds:[[-2,-1,-2],[2,2,2]],level:0,origin:[0,1,0],kinds:[kind]}).marks
      const c=marks[0],actor:Actor={feet:[0,0,1],level:0,origin:[0,1,1],reach:3,path:[],low:kind==='hide'}
      const first=s.approach(actor,c)
      if(kind==='seat')check(c.local.posture==='low wall','posture')
      if(kind==='vault')check(c.landing&&c.exit,'vault')
      if(kind==='ledge')check(c.hands?.length===2&&c.stand,'grip')
      if(kind==='ladder'||kind==='branch')check(marks.length===(kind==='ladder'?4:2)&&c.local.graph,'graph')
      if(name==='pick-up-and-hold')check(s.surface(name,'surface')&&s.supportAt([0,1,-.2],0),'support')
      s.loads.unload(0)
      const second=s.recheck(first,actor)
      check(events.join()==='ready,removed'&&first.status==='clear'&&second.status==='stale',name)
      results.push([name,first.status,second.status])
      off()
    }
    return results
  }finally{s.stop();p.dispose()}
}
