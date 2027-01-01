import type {Rect} from '../../geo.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import {checked,exposed,grown,seasonalLawns,stand,type Control,type Season,type Turf} from './profiles.ts'

export {id,profiles,grown,exposed,volume,coverage,fallback} from './profiles.ts'
export type {Profile,Control,Turf} from './profiles.ts'
export type LawnGrass=ReturnType<typeof service>['api']
type Failure={key:string,stage:string,reason:string}
type Notice={ids:string[],bounds:number[],revision:number,ready:boolean}
type Host={
  ground:Pick<Surfaces,'groundAt'|'groundRegion'|'tiles'|'revision'>
  run:string,bounds:readonly number[],season():Season
  cover(x:number,y:number,z:number):{snowDepthM:number,wetness:number}
}
const rect=(b:Rect)=>{
  if(b.length!==4||!b.every(Number.isFinite)||b[2]<b[0]||b[3]<b[1])throw RangeError('Invalid turf bounds')
}
// One bound run for now, a campus lawn. Its owners stage a stand, a cut or
// bare ground against the run. The last stand wins, the lowest cut and the
// barest share hold.
export function service({ground,run,bounds,season,cover}:Host){
  const layers=new Map<string,{revision:number,serial:number,control:Partial<Control>}>()
  const spent=new Map<string,number>()
  const changes=new Set<(n:Notice)=>void>(),failures=new Set<(f:Failure)=>void>()
  const waiting=new Set<{keys:readonly string[],revision:number,resolve:()=>void,reject:(e:unknown)=>void}>()
  let revision=1,serial=0,ready=false,failure:Failure|undefined,stopped=false
  const live=()=>{if(stopped)throw new DOMException('Turf stopped','AbortError')}
  const notice=():Notice=>({ids:[run],bounds:[...bounds],revision,ready})
  function announce(){for(const fn of [...changes])try{fn(notice())}catch(e){console.error(e)}}
  function control():Control{
    const c=stand()
    for(const {control:{cut,bare,...rest}} of [...layers.values()].sort((a,b)=>a.serial-b.serial)){
      if(rest.profile){delete c.height;delete c.density;delete c.colour}
      Object.assign(c,rest)
      if(cut!==undefined)c.cut=Math.min(c.cut??300,cut)
      if(bare!==undefined)c.bare=Math.max(c.bare??0,bare)
    }
    return c
  }
  const turf=():Turf=>grown(control(),season())
  function settle(){
    for(const w of waiting){
      if(w.revision!==revision)w.reject(Error('Stale turf revision'))
      else if(failure)w.reject(Object.assign(Error(failure.stage+': '+failure.reason),failure))
      else if(ready&&w.keys.every(k=>ground.tiles.has(k)))w.resolve()
      else continue
      waiting.delete(w)
    }
  }
  const api=Object.freeze({
    run,turf,
    at(x:number,z:number,level='ground'){
      live()
      if(![x,z].every(Number.isFinite))throw RangeError('Invalid turf position')
      if(level!=='ground')return {available:false as const,reason:'No turf on level '+level}
      const hit=ground.groundAt(x,z)
      if(!hit)return {available:false as const,reason:ground.tiles.has(Math.floor(x/256)+'_'+Math.floor(z/256))?'No support':'Ground page pending'}
      if(hit.part!==run)return {available:true as const,excluded:hit.part,hit}
      const t=turf(),{snowDepthM,wetness}=cover(x,hit.y,z),share=exposed(snowDepthM/.05)
      return {available:true as const,hit,run,patch:run+'/'+Math.floor(x)+'/'+Math.floor(z),revision,profile:t.profile,
        rest:t.height/1000,present:t.height/1000*share,density:t.density,bare:t.bare,colour:t.colour,moisture:wetness,snow:snowDepthM,
        vigour:t.vigour,stress:t.stress,compression:0,direction:[0,0],confidence:'inferred' as const,
        provenance:{profile:layers.size?[...layers.keys()]:['unclassified turf'],outline:'ground-surfaces',season:seasonalLawns?'seasonal-phenology':'July all year'}}
    },
    region(box:Rect,level='ground'){
      live();rect(box)
      if(level!=='ground')throw RangeError('No turf on level '+level)
      const empty=box[0]===box[2]||box[1]===box[3]
      const rows=empty?[]:ground.groundRegion(box).polygons.filter(p=>p.part===run)
      let area=0,low=Infinity,high=-Infinity
      for(const {points} of rows){
        let twice=0
        points.forEach((p,i)=>{
          const q=points[(i+1)%points.length]
          twice+=p[0]*q[2]-q[0]*p[2];low=Math.min(low,p[1]);high=Math.max(high,p[1])
        })
        area+=Math.abs(twice)/2
      }
      let open=true
      return Object.freeze({revision,bounds:Object.freeze([...box]),rings:rows.map(r=>r.points.map(p=>[...p])),area,
        heights:rows.length?[low,high]:[],
        sample(x:number,z:number){
          if(!open)throw Error('Turf region released')
          return x>=box[0]&&x<box[2]&&z>=box[1]&&z<box[3]?api.at(x,z):null
        },
        release(){open=false}})
    },
    stageTurf(owner:string,version:number,patch:Partial<Control>|null){
      live()
      if(!owner.trim()||!Number.isSafeInteger(version)||version<=(spent.get(owner)??-1))throw Error('Stale turf revision from '+owner)
      const next=patch&&(({profile='lawn',...rest})=>{checked({profile,...rest});return {...patch}})(patch)
      let open=true
      return {
        commit(){
          live()
          if(!open||version<=(spent.get(owner)??-1))throw Error('Stale turf commit from '+owner)
          open=false;spent.set(owner,version)
          if(next)layers.set(owner,{revision:version,serial:++serial,control:next})
          else layers.delete(owner)
          revision++
          settle();announce()
        },
        cancel(){open=false}
      }
    },
    grassReady(keys:readonly string[]=[],wanted=revision){
      live()
      return new Promise<void>((resolve,reject)=>{waiting.add({keys,revision:wanted,resolve,reject});settle()})
    },
    grassChanged(fn:(n:Notice)=>void){
      live();changes.add(fn)
      if(ready)fn(notice())
      return ()=>{changes.delete(fn)}
    },
    grassFailed(fn:(f:Failure)=>void){
      live();failures.add(fn)
      if(failure)fn(failure)
      return ()=>{failures.delete(fn)}
    }
  })
  return {api,turf,settle,
    get revision(){return revision},
    published(){ready=true;failure=undefined;revision++;for(const w of waiting)w.revision=revision;settle();announce()},
    failed(f:Failure){
      failure=f;settle()
      for(const fn of [...failures])try{fn(f)}catch(e){console.error(e)}
    },
    withdrawn(){ready=false;failure=undefined},
    reset(){layers.clear();spent.clear();revision++},
    stats:()=>({revision,ready,layers:layers.size,waiting:waiting.size,subscribers:changes.size+failures.size}),
    stop(){
      stopped=true;ready=false
      for(const w of waiting)w.reject(new DOMException('Turf stopped','AbortError'))
      waiting.clear();changes.clear();failures.clear();layers.clear()
    }}
}
