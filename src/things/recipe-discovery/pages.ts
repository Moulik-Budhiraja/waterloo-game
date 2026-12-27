import type {Crafting,Product} from '../crafting-system/index.ts'
import {key,integer,valid,check} from '../inventory-and-ownership/index.ts'
import {publicDesign,pageKey,type Reading} from './projects.ts'

export type Publication=Omit<Reading,'owner'|'actor'|'copy'> & {id:string,kind:'plan'|'manual'}
export type PageRef={owner:string,id:string,revision:number}

// The owner retains the copy, focus and device. A ready file or a detached
// panel never suffices. The session object, not a URL, identifies a response.
export function pages(c:Crafting,write:()=>void,ready:()=>boolean,actor:(id:string)=>boolean,
  publish:(actor:string,p:Product,source:string,revision:number)=>void){
  let currentOwner=''
  let current:{advance:(dt:number)=>boolean,close:()=>void}|undefined
  function open(kind:'plan'|'manual',input:Reading){
    write()
    const {owner,copy,actor:who,product,revision,access,foreground,release,pose}=input
    const p=c.result(product)
    if(!p||!publicDesign(p)||![owner,copy,who].every(valid)||!actor(who)||!ready())return
    integer(revision,1)
    const route=key(p.id,p.routes[0].id)
    const validNow=()=>c.result(product)===p&&c.requirement(who,route)?.revision===revision&&actor(who)&&access()
    if(!validNow())return
    current?.close()
    let time=0,read=false
    function close(){
      if(current!==session)return
      current=undefined
      release?.()
    }
    function advance(dt:number){
      if(current!==session)return false
      write()
      if(!validNow()){close();return false}
      if(read)return false
      if(kind==='manual'&&time<.35){
        if(Number.isFinite(dt)&&dt>0)time=Math.min(.35,time+dt)
        pose?.(time)
        if(time+1e-9<.35)return false
      }
      if(!foreground()||current!==session||!validNow())return false
      read=true
      publish(who,p!,pageKey(kind,owner,copy,product),revision)
      if(kind==='plan')close()
      return true
    }
    const session=Object.freeze({advance,close})
    currentOwner=owner
    current=session
    return session
  }
  const providers=new Map<string,{revision:number,entries:Map<string,Publication>,remove:()=>void}>()
  function bindSources(owner:string,revision:number,rows:readonly Publication[]){
    write()
    const kind=owner==='web-browser-and-sites'?'plan':'manual'
    check(['web-browser-and-sites','hobby-reading-and-libraries','books-media-and-paper','collect-recipes'].includes(owner))
    integer(revision,1)
    const prior=providers.get(owner),entries=new Map<string,Publication>()
    for(const row of rows){
      const p=c.result(row.product)
      check(valid(row.id)&&!entries.has(row.id)&&row.kind===kind&&!!p&&publicDesign(p)&&
        (owner!=='collect-recipes'||p.routes[0].discipline==='cooking')&&
        typeof row.foreground==='function'&&typeof row.access==='function'&&
        row.revision===c.requirement('player',key(p.id,p.routes[0].id))?.revision)
      entries.set(row.id,Object.freeze({...row}))
    }
    check(entries.size>0)
    if(prior?.revision===revision){
      check(prior.entries.size===entries.size&&rows.every(row=>{
        const old=prior.entries.get(row.id)
        return old&&old.product===row.product&&row.revision===old.revision&&row.access===old.access&&
          row.foreground===old.foreground&&row.pose===old.pose&&row.release===old.release
      }))
      return prior.remove
    }
    check(revision===(prior?.revision??0)+1)
    const remove=()=>{
      if(providers.get(owner)?.remove!==remove)return
      providers.delete(owner)
      if(currentOwner===owner)current?.close()
    }
    providers.set(owner,{revision,entries,remove})
    if(currentOwner===owner||kind==='plan'&&currentOwner==='projects.walk')current?.close()
    return remove
  }
  function resolve(kind:'manual'|'plan',{owner,id,revision}:PageRef){
    write()
    const source=providers.get(owner),row=source?.entries.get(id)
    if(!source||source.revision!==revision||row?.kind!==kind)return
    return open(kind,{...row,owner,actor:'player',copy:id,access:()=>providers.get(owner)===source&&row.access()})
  }
  return {bindSources,browser:()=>providers.has('web-browser-and-sites'),
    plan:(ref:PageRef)=>resolve('plan',ref),spread:(ref:PageRef)=>resolve('manual',ref),
    openPlan:(page:Reading)=>open('plan',page),readSpread:(page:Reading)=>open('manual',page),
    cancel:()=>current?.close(),advance:(dt:number)=>current?.advance(dt)}
}
