import * as T from 'three'
import type {Thing} from '../feature-modules/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import {prepareReflection} from '../ambient-light-and-occlusion/view.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {hosts} from '../exposure-and-tonemapping/binding.ts'
import {graphics} from '../material-library/bridge.ts'
import {linkFlight} from '../sky-and-atmosphere/thing.ts'
import {partsFor,shapesFor,socketsFor,costFor} from '../asset-pipeline/index.ts'
import {forests} from '../surface-weather-layer/render.ts'
import {spread,trunkRadius} from '../../canopy.ts'
import {distSq} from '../../geo.ts'
import type {Instance} from '../../trees.ts'
import {catalogue,habits,validateGraph,type Profile,type Site} from './growth.ts'
import {grow,loadTemplate,surfaces,warm,type Template} from './render.ts'

// The survey trees that can grow from a species record so far. They wait for a
// crown that holds up beside the trees around them, so for now they only grow on
// a local page that asks for ?trees. Every tree in play keeps its shared specimen
// of src/trees.ts.
const sites=[{row:3784,x:-728.98,z:-692.6,name:'upright-a'},{row:11742,x:1074,z:-643.57,name:'upright-b'}]
type Options={kind?:number,variant?:number,dbh?:number|readonly number[],profile?:string}
type Live={tree:Instance,profile:Profile,template:Template,grown:ReturnType<typeof grow>}
const local=()=>['localhost','127.0.0.1'].includes(location.hostname)?new URLSearchParams(location.search):undefined
const labs=new WeakMap<object,unknown>()
export const treeQA=(city:object)=>labs.get(city)
const model=(kind:number,variant:number)=>habits[kind].key+'-'+'ab'[variant]

export default {
  id:'tree-framework',requires:['world-streaming','asset-pipeline','material-library'],
  setup(ctx){
    const woods=forests.get(ctx.city),stream=ctx.get<WorldStreaming|undefined>('world-streaming')
    if(!woods||!stream)return {}
    const {plan,ground,physics}=ctx,species=catalogue()
    if(!local()?.has('trees'))return {service:{registerSpecies:species.registerSpecies,tree:()=>undefined}}
    const surface=surfaces(woods)
    const templates=new Map<string,Template>(),live=new Map<number,Live>(),ready=new Map<number,[Template,T.Material]>()
    const loading=new Map<number,Promise<void>>()
    // A download belongs to the page that asked for it. If the page leaves before
    // the answer comes, the next one asks again.
    async function template(name:string,signal:AbortSignal){
      const t=templates.get(name)??await loadTemplate(name,signal)
      templates.set(name,t)
      return t
    }
    const standing=(row:number)=>{const s=sites.find(s=>s.row===row)!;return woods.grid.at(s.x,s.z)?.find(t=>t.row===row)}
    const bound=(row:number)=>{const t=live.get(row);return t&&t.tree.near?.own===t.grown.own?t:undefined}
    // Where the roots may run and how the soil lies around one tree.
    function place(e:Instance):Site{
      const c=Math.cos(e.turn),s=Math.sin(e.turn),world=(x:number,z:number)=>[e.x+c*x+s*z,e.z-s*x+c*z] as const
      const paths=plan.data.streets.filter(l=>l&&!l.sky&&!l.bridge&&l.p.some((b,i)=>i&&distSq(e.x,e.z,l.p[i-1],b)<(l.w/2+3)**2))
      return {
        grade(x,z){const [u,v]=world(x,z);return ground.finished(u,v)-e.y},
        soil(x,z){const [u,v]=world(x,z);return !paths.some(l=>l.p.some((b,i)=>i&&distSq(u,v,l.p[i-1],b)<(l.w/2)**2))}
      }
    }
    function make(e:Instance,profile:Profile,t:Template,leaves:T.Material,dbh?:Options['dbh']){
      const wide=spread(e.type),site=place(e)
      const fitted={...site,x:e.sx*wide,z:e.sz*wide,foot:trunkRadius([e.x,e.z,e.h,e.type,e.sx,e.sz]),s:Math.min(e.sx,e.sz)}
      const grown=dbh===undefined?grow(t,profile,surface.bark(),leaves,{height:e.h},fitted):grow(t,profile,surface.bark(),leaves,{dbh},site)
      live.set(e.row,{tree:e,profile,template:t,grown})
      return grown.own
    }
    function adopt(e:Instance){
      const entry=ready.get(e.row)
      if(!entry)return
      const [t,leaves]=entry
      try{
        if(model(e.type,e.variant)!==t.name)throw Error('Survey tree '+e.row+' is not '+t.name)
        return make(e,species.resolve(e.type),t,leaves)
      }catch(error){console.error(error)}
    }
    woods.adopt=adopt
    const renderer=graphics.get(ctx.gfx)?.renderer
    // The same light and air as a frame of the street.
    function link(sheet:T.Scene){
      const host=hosts.get(ctx.city)
      if(host)prepareReflection(ctx.city,sheet,host.lens)
      return !!linkFlight(ctx.gfx)?.(sheet,ctx.camera,ctx.scene)
    }
    async function prepare(name:string,profile:Profile,signal:AbortSignal){
      const [t,leaves]=await Promise.all([template(name,signal),surface.leaves(profile)])
      signal.throwIfAborted()
      if(renderer)await warm(renderer,t,profile,surface.bark(),leaves,ctx.camera,ctx.scene,link,signal)
      return [t,leaves] as [Template,T.Material]
    }
    const revert=(row:number)=>{
      const t=bound(row)
      live.delete(row)
      if(t)woods.bind(t.tree)
    }
    ctx.onCleanup(()=>{
      if(woods.adopt===adopt)woods.adopt=undefined
      ready.clear()
      for(const {row} of sites)revert(row)
      surface.dispose()
    })
    ctx.onCleanup(stream.register({id:'tree-framework',layer:'props',stage(page){
      const own=page.namespace?[]:sites.filter(s=>stream.key(s.x,s.z)===page.key)
      const grown=new Map<number,[Template,T.Material]>(),left=new AbortController(),{signal}=left
      let shown=false
      function show(){
        if(!shown)return
        for(const [row,entry] of grown){
          ready.set(row,entry)
          const e=standing(row),mesh=e&&!bound(row)&&adopt(e)
          if(mesh)woods!.bind(e!,mesh)
        }
      }
      // A page never waits for its trees. The earlier mesh stands until the new
      // one can be drawn, and stays if the download fails.
      for(const {row,name} of own)loading.set(row,
        prepare(name,species.resolve(habits.findIndex(h=>name.startsWith(h.key))),signal).then(entry=>{
          if(signal.aborted)return
          grown.set(row,entry);show()
        }).catch(error=>{if(!signal.aborted)console.error(error)}))
      // Another load of this page may have shown its trees since. Leave those alone.
      function drop(){
        left.abort()
        if(!shown)return
        shown=false
        for(const {row} of own){ready.delete(row);revert(row)}
      }
      return {publish(){shown=true;show()},rollback:drop,dispose:drop,snapshot:()=>own.filter(s=>bound(s.row)).map(s=>s.row)}
    }}))
    function measured(row:number){
      const t=bound(row)
      if(!t)return
      const {tree:{x,y,z,turn},profile,grown:{size,skeleton:s}}=t
      return Object.freeze({id:'survey-'+row,row,species:profile.key,revision:profile.revision,position:[x,y,z] as const,yaw:turn,
        height:size.h,dbh:size.dbh,inferred:size.inferred,lookup:size.lookup,ring:size.ring,foot:s.foot,crown:[s.X,s.Z] as const,base:size.base})
    }
    const service={registerSpecies:species.registerSpecies,tree:measured}
    if(local()?.has('qa')){
      // Replace one tree at the same root, without touching any other.
      async function replace(row:number,{kind,variant,dbh,profile:key}:Options){
        const e=standing(row)
        if(!e)throw Error('Inactive tree '+row)
        const profile=species.resolve(kind??e.type,key),[t,leaves]=await prepare(model(profile.kind,variant??e.variant),profile,ctx.signal)
        if(standing(row)!==e)throw new DOMException('Retired','AbortError')
        woods!.bind(e,make(e,profile,t,leaves,dbh))
      }
      const restore=()=>{
        for(const {row} of sites){
          const e=standing(row),own=e&&adopt(e)
          if(own)woods!.bind(e!,own)
        }
      }
      const rings=({template:{stem},grown:{own}}:Live)=>{
        const measure=(p:T.BufferAttribute,sx=1,sy=1,sz=1)=>{
          const at=(u:number)=>{for(let i=0;;i++)if(stem.axis[i]===0&&stem.arc[i]===1&&stem.ring[i]===u)return new T.Vector3(p.getX(i)*sx,p.getY(i)*sy,p.getZ(i)*sz)}
          return at(0).distanceTo(at(.5))
        }
        return {exported:measure(stem.position),posed:measure(own.wood.getAttribute('position') as T.BufferAttribute,...own.scale.toArray())}
      }
      const observe=()=>sites.flatMap(({row})=>{
        const t=bound(row)
        if(!t)return []
        const {tree:e,template:{name,manifest},grown:{sprigs,own},profile}=t,state={instance:'survey-'+row}
        const walls=(physics.outdoor.grid.at(e.x,e.z)??[]).filter(w=>w.a[0]===e.x&&w.a[1]===e.z&&w.b[0]===e.x&&w.b[1]===e.z)
        return [{...measured(row)!,name,rings:rings(t),sprigs,blade:profile.blade,colliders:walls.map(w=>w.r),
          parts:partsFor(manifest,state).map(p=>p.id),shapes:shapesFor(manifest,state).length,sockets:socketsFor(manifest,state).map(s=>s.id),
          cost:costFor(manifest,name,0,state,1),texture:surface.textureBytes(),
          shown:[e.near!.bark,e.near!.crown].map(m=>m.visible&&m.layers.mask!==0),vertices:[own.wood,own.leaf].map(g=>g.getAttribute('position').count)}]
      })
      let fixture:{row:number}&Options|undefined
      const qa={...service,replace,restore,observe,validateGraph,
        // The mesh this tree had before, for a comparison at the same pose.
        revert,
        mask(row:number,wood:boolean,leaves:boolean){
          const {bark,crown}=bound(row)!.tree.near!
          bark.layers.mask=+wood;crown.layers.mask=+leaves
        },
        // Every vertex in metres from the root, before the yaw of the tree.
        inspect(row:number){
          const {grown:{own}}=bound(row)!
          return [own.wood,own.leaf].map(g=>Array.from(g.getAttribute('position').array,(v,i)=>v*own.scale.getComponent(i%3)))
        },
        // Trees arrive after the place they stand in.
        settled:()=>Promise.all(loading.values()),
        prepare(params:unknown,seed:number){fixture=params as typeof fixture;return {params,seed}},
        async ready(name:string){
          if(name!=='ready')throw Error('Unknown tree readiness '+name)
          if(!fixture)return
          await loading.get(fixture.row)
          if(!bound(fixture.row))throw Error('Tree '+fixture.row+' has not grown')
          if(fixture.dbh!==undefined||fixture.kind!==undefined||fixture.profile)await replace(fixture.row,fixture)
        },
        target(name:string):[number,number,number]{
          const e=standing(Number(name))
          if(!e)throw Error('Inactive tree '+name)
          return [e.x,e.y,e.z]
        },
        dispose(){fixture=undefined;restore()}}
      labs.set(ctx.city,qa)
      ctx.onCleanup(()=>labs.delete(ctx.city))
      if('__take' in window)ctx.onCleanup(registerCapture('tree-framework',{prepare:qa.prepare,ready:qa.ready,target:qa.target,observe:qa.observe,dispose:qa.dispose}))
    }
    return {service}
  }
} satisfies Thing
