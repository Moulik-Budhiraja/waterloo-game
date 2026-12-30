import type {StorefrontKit} from '../door-handling/providers.ts'
import type {Cut,Member,Options,Vec} from './fit.ts'
import {guide,section,slat} from './tracks.ts'

export type Commercial='sectional'|'rolling'|'service'|'shop'|'sensor'|'lobby'
export type Hardware={
  exitOnly?:boolean,glazed?:boolean,depth?:number,overhead?:number,keySwitch?:boolean,
  storefront?:StorefrontKit,stage?:(signal:AbortSignal)=>Promise<void>,
  legacy?:{sibling?:string,arc?:number,key:string,mask:string,scale:number,current:()=>number,valid:()=>boolean,setFraction:(q:number)=>void,maskParts:(names:Set<string>)=>void,restore:()=>void},
  // Permission and available power are independent host inputs.
  credential?:(actor:string,side:number)=>boolean,paired?:(actor:string)=>boolean
}
export function stockFiles(o:Options,fixture:boolean){
  const names=o.powered?['switches','cord',...o.stock==='sectional'?['section','rails',...o.glazed?['lights-row']:[]]:['curtain','drum']]:
    o.stock==='sensor'?['slider','controls']:[o.stock==='service'?'service':'public','exit',...o.stock==='lobby'?['controls']:[]]
  if(o.stock==='service'&&o.glazed)names.push('screen-wire')
  if(fixture)names.push('bay')
  return Object.fromEntries(['trim',...names].map(k=>[k,'stock']))
}
type MemberFor=(name:string,model:string,x:number,z:number,sign:number,mass:number,arc?:number,track?:number)=>Member
type Add=(m:Member,asset:string,nodes?:string[]|null,at?:Vec,size?:Vec,mirror?:number,prefix?:string)=>void
export function commercial(c:Cut,o:Options,member:MemberFor,add:Add){
  const {stock,width:w,height:h,hand}=o,half=w/2
  const fixed=member('surround',stock,0,0,1,0)
  if(c.legacy){
    const {scale,valid,key}=c.legacy
    if(stock!=='shop'||!valid())throw Error('Stale shop host')
    const m=member('main',stock,0,0,hand,28,c.legacy.arc??-1.531)
    m.key=key;m.pivot=[-hand*half,0,0];m.locked=c.locked??false
    // Keep the existing section and measured hardware instead of fitting a
    // second stock pull, bar, rail, or seal over the host's glass.
    const x=hand*(half-.125)
    m.boxes=[
      {id:'pane',part:'pane',center:[0,1.34*scale,0],size:[w,2.62*scale,.006]},
      {id:'pull/grip',part:'pull',center:[x,1.135*scale,.071],size:[.046,.63*scale,.046]},
      {id:'bar/grip',part:'bar',center:[0,1.03*scale,-.041],size:[w,.062*scale,.021]},
      ...[-1,1].map((s,i)=>({id:'frame/'+i,part:'frame',center:[s*(half-.026),1.345*scale,0] as Vec,
        size:[.057,2.69*scale,.075] as Vec})),
      {id:'frame/foot',part:'frame',center:[0,.136*scale,0],size:[w,.183*scale,.062]},
      {id:'frame/top',part:'frame',center:[0,2.656*scale,0],size:[w,.074*scale,.081]}]
    m.sockets=[{id:'grip-out',part:'pull',center:[x,1.135*scale,.095]},
      {id:'grip-in',part:'bar',center:[0,1.03*scale,-.052]}]
    m.pieces.push(...['pane','bar','frame','pull'].map(name=>({asset:'host',variant:'host',node:name,name,
      slot:name==='pane'?'glass':'nickel',at:[0,0,0] as Vec,size:[1,1,1] as Vec,mirror:1})))
    return
  }
  for(const s of [-1,1]){
    const prefix=s<0?'left-':'right-'
    add(fixed,'trim',['jamb'],[s*(half+.0225),0,0],[1,h/2.044,1],1,prefix)
    if(!o.powered&&stock!=='sensor')add(fixed,'trim',['weather'],[s*half,0,-.0265],[1,h/2.044,1],1,prefix)
  }
  add(fixed,'trim',['head'],[0,h,0],[(w+.09)/1.0104,1,1])
  add(fixed,'trim',['sill'],[0,0,0],[w/.9204,1,1])
  if(o.powered){
    const rolling=stock==='rolling',n=rolling?28:4,pitch=rolling?slat:section
    const points=guide(rolling),scale:Vec=[w/2.7432,1,1]
    const z=rolling?-.148:-.122
    for(let i=0;i<n;i++){
      const m=member(i?'joint-'+i:'main',stock,0,z,1,rolling?3:18)
      m.guide={index:i,points}
      if(rolling)add(m,'curtain',i?['slat','seam']:null,[0,0,0],scale)
      else{
        const window=i===3&&c.glazed
        add(m,'section',[...window?[]:['skin'],'joint','weather',...i===3?['cap']:i===0?['rubber']:[]],[0,0,0],scale)
        if(window)add(m,'lights-row',null,[0,0,0],scale)
      }
      if(i===Math.floor(.75/pitch))add(m,'switches',['grip'],[0,.75-i*pitch,0])
    }
    for(const s of [-1,1]){
      const prefix=s<0?'left-':'right-'
      add(fixed,rolling?'drum':'rails',['guide'],[s*(half+(rolling?.035:.027)),0,z],undefined,1,prefix)
      if(!rolling)add(fixed,'rails',['rocker'],[s*(half+.055),0,z],undefined,1,prefix)
      add(fixed,'switches',['beam'],[s*(half+.091),0,0],undefined,1,prefix)
    }
    if(rolling){
      add(fixed,'drum',['hood','core'],[0,0,z],scale)
      add(fixed,'drum',['drive'],[half-1.3716,0,z])
    }else add(fixed,'rails',['drive','chain','carriage','link'],[0,0,z])
    add(fixed,'switches',['switch','release','receiver',...c.keySwitch?['key']:[]],[half+.35,0,0])
    add(fixed,'cord')
    // Articulated linkage and a soft pull cord are not static barriers.
    fixed.boxes=fixed.boxes.filter(b=>!['carriage','link','string','handle'].includes(b.part))
    return
  }
  if(stock==='sensor'){
    add(fixed,'controls',['motor'])
    add(fixed,'slider',['detector'])
    for(const s of [1,-1]){
      const m=member(s===1?'main':'other',stock,-s*.51,-.14,s,28,0,-s)
      add(m,'slider',['frame','gasket','pane','recess'],undefined,undefined,s)
    }
    return
  }
  const lobby=stock==='lobby',service=stock==='service',pair=lobby&&w>=1.8
  const allocation=pair?half:w,face=allocation-.006
  if(lobby){
    add(fixed,'controls',['motor'],[0,0,0],[w/2,1,1])
    add(fixed,'controls',['plate-in','plate-out','reader-in','reader-out','indicator'],[(pair?1:hand)*(half+.45),0,0])
  }
  for(const s of pair?[1,-1]:[hand]){
    const m=member(s===hand?'main':'other',stock,pair?-s*w/4:0,0,s,service?48:28,lobby?-1.50:-1.531)
    m.locked=c.locked??stock!=='shop'
    m.pivot=[-s*face/2,0,.0255]
    const scale:Vec=[face/.994,1,1]
    if(service){
      add(m,'service',['kick',...c.glazed?['vision','pane']:['skin'],...c.exitOnly?[]:['lever','bolt']],undefined,undefined,s)
      if(c.glazed)add(m,'screen-wire')
      add(fixed,'trim',['strike'],[s*(half+.001),0,0])
    }else{
      add(m,'public',['frame','gasket','pane'],undefined,scale,s)
      add(m,'public',['pull'],[s*(face-.994)/2,0,0],undefined,s)
    }
    add(m,'exit',['bar','hinges','latch','sweep'],undefined,scale,s)
    add(m,'exit',['closer','arm'],[s*(.994-face)/2,h-2.284,0],undefined,s)
    m.boxes=m.boxes.filter(b=>b.part!=='arm')
  }
}
