import type {Context} from '../feature-modules/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import type {Bounds} from '../../physics.ts'
import {PhysicsService,type Definition,type JointDef} from './service.ts'
import {check} from './shapes.ts'
import {chassis,wheelSet} from './wheels.ts'
import {products} from './product.ts'
import {names} from './anatomy.ts'
import {dt,idOf} from './body.ts'

// Absent wishlist owners get an isolated, deterministic registration, never
// a permanent world spawn. The runner cross-checks this set against the board.
const mappings={
  impact:['damage-model','fire-ignition-and-spread','vehicle-impacts-with-street-objects','material-impact-sounds','police-response'],
  replace:['breakage-and-debris','building-destruction-layers','vehicle-framework'],
  release:['breakable-street-props','destructible-vegetation','throw-objects'],
  query:['explosions-and-blasts','shooting-and-gunplay','traversal-markup','player-controller'],
  support:['moving-platform-riding','curbs-and-gutters','tabletop-and-bar-games-equipment'],
  force:['water-bodies-system','sports-equipment-physics','push-wheeled-things','kick-objects'],
  surface:['ground-material-behaviour','sleds-and-toboggans'],
  hinge:['door-handling'],rope:['leash-handling'],ball:['grapple-and-holds','animal-rigs-and-locomotion'],
  fixed:['moving-boxes-dollies-and-pallets','crafting-system','stretchers-and-patient-handling'],
  wheel:['vehicle-handling-physics'],
  actor:['player-ragdoll-and-get-up','clothing-layer-system','resident-combat-behaviour']
}
export function consumers(ctx:Context){
  const checked:string[]=[]
  for(const [kind,owners] of Object.entries(mappings))for(const owner of owners){
    const s=new PhysicsService()
    try{
      const shape={kind:'sphere' as const,radius:.2}
      const add=(id:string,x:number,mode:Definition['mode']='awake')=>{
        const r=s.registerBody({owner,id,position:[x,0,0],mode,gravity:false,parts:[{id,shape}]})
        if(!r.ok)throw Error(owner+': '+r.reason)
        return r.handle
      }
      const a=add('a',0,kind==='release'?'held':'awake'),b=add('b',1,'static')
      const state=s.read(a)!
      switch(kind){
        case 'impact':{
          let hit=false
          s.on('impact',e=>{hit=e.a===a&&e.b===b&&!!e.energy&&!!e.impulse&&!!e.materials&&!!e.parts})
          check(s.impulseAt(a,state.position,[10,0,0]).ok,owner)
          s.advance(.08);check(hit,owner);break
        }
        case 'replace':
          check(s.replaceParts(a,[{id:'new',shape}],2).ok&&s.read(a)?.parts[0]==='new',owner);break
        case 'release':
          check(s.release(a,{...state,transaction:'marker',velocity:[1,0,0],spin:[0,1,0]}).ok&&s.read(a)?.mode==='awake',owner);break
        case 'query':
          check(s.overlap(shape,state)[0]?.body===a&&s.ray([-1,0,0],[2,0,0])[0]?.body===a&&
            s.sweep(shape,{position:[.5,0,0]},{position:[2,0,0]})[0]?.body===b,owner);break
        case 'support':{
          const floor=s.registerBody({owner,id:'floor',mode:'static',position:[0,-.4,0],parts:[{id:'slab',shape}]})
          s.advance(dt);check(floor.ok&&s.support(a)?.body===floor.handle,owner);break
        }
        case 'force':
          check(s.forceAt(a,[0,.1,0],[120,0,0]).ok,owner)
          s.advance(dt);check(s.read(a)?.velocity[0]===1,owner);break
        case 'surface':{
          const pair=s.surface('hard','hard',()=>({friction:.3,restitution:.1}))
          check(pair.ok,owner);s.advance(dt);pair.remove();break
        }
        case 'wheel':{
          const c=s.registerBody(chassis('chassis',0,[0,2,5],0))
          check(c.ok&&wheelSet([null,null,null,null],()=>undefined).length===0,owner);break
        }
        case 'actor':{
          const h=s.connectRigs(ctx).bindRig(ctx.avatar)
          check(h&&s.pose(h)?.parts.length===names.length,owner)
          for(const method of ['knockDown','recover','driveJoint','pose'] as const)check(typeof s[method]==='function',owner)
          break
        }
        default:{
          const r=s.joint({id:owner,kind:kind as JointDef['kind'],a,b,length:1,min:-.5,max:.5})
          check(r.ok,owner);s.advance(dt);r.remove()
        }
      }
      for(const h of [a,b])check(s.remove(h).ok&&!s.read(h),owner)
      checked.push(owner)
    }finally{s.dispose()}
  }
  return checked.sort()
}

export function audit(ctx:Context,s:PhysicsService){
  const world=ctx.get<WorldStreaming>('world-streaming')
  const {physics,rooms,city}=ctx,missing:string[]=[],stale:string[]=[],duplicates:string[]=[]
  const known=new Set(world.current()?.ids),seen=new Set<string>()
  const pages=world.current()!.keys.map(key=>{
    const p=world.page(key)
    if(!p||p.key!==key||p.version!==world.version||ctx.ground.surfaces&&!ctx.ground.surfaces.pages.has(key))missing.push('page/'+key)
    let count=0
    for(const layer of ['shells','props','rooms','people']){
      const ids=world.sample(key,layer,layer)
      if(!Array.isArray(ids)){missing.push(key+'/'+layer);continue}
      for(const id of ids){
        if(!known.has(id))stale.push(key+'/'+id)
        seen.add(id);count++
      }
    }
    return {key,count}
  })
  for(const id of known)if(!id.startsWith('ground:')&&!seen.has(id))missing.push(id)
  const grids=new Set<Bounds>()
  for(const name of ['walls','headers','closure','outdoor','furniture','coach','parcels','vehicles'] as const){
    const bounds=physics[name]
    if(bounds)grids.add(bounds)
  }
  const levels:string[]=[]
  for(const stack of rooms.live.values())for(const r of stack.layers??[stack]){
    levels.push(r.l.b.id+'/'+r.level)
    grids.add(r.barriers)
  }
  let memberships=0,barriers=0
  for(const {grid} of grids){
    const lines=new Set<import('../../physics.ts').Barrier>()
    for(const [cell,list] of grid.cells){
      const j=((cell+8192)%16384+16384)%16384-8192,i=(cell-j)/16384
      if(new Set(list).size!==list.length)duplicates.push('grid/'+cell)
      for(const line of list){
        const {a,b,r}=line,pad=r+.65
        lines.add(line);memberships++
        if(![...a,...b,r].every(Number.isFinite)||i<Math.floor((Math.min(a[0],b[0])-pad)/grid.size)||
          i>Math.floor((Math.max(a[0],b[0])+pad)/grid.size)||j<Math.floor((Math.min(a[1],b[1])-pad)/grid.size)||
          j>Math.floor((Math.max(a[1],b[1])+pad)/grid.size))stale.push('grid/'+cell)
      }
    }
    for(const line of lines)if(!grid.at(...line.a)?.includes(line)||!grid.at(...line.b)?.includes(line))missing.push('barrier/'+line.a)
    barriers+=lines.size
  }
  const parked=new Set<string>()
  for(const [cell,row] of city.drive.map.cells)for(const car of row){
    const parking=car.parking
    if(!parking)continue
    if(parked.has(parking.key))duplicates.push(parking.key)
    parked.add(parking.key)
    if(city.drive.map.key(car.x,car.z)!==cell)stale.push(parking.key)
    for(const wall of parking.walls)if(!physics.outdoor.grid.at(...wall.a)?.includes(wall))missing.push(parking.key)
  }
  const bodies=new Set<string>(),rigs=new Map<string,number>()
  for(const state of s.states()){
    const key=idOf(state)
    if(bodies.has(key))duplicates.push(key)
    bodies.add(key)
    if(state.owner.startsWith('rig/'))rigs.set(state.id,(rigs.get(state.id)??0)+1)
  }
  for(const [id,count] of rigs)if(count!==names.length)missing.push('rig/'+id)
  for(const obj of s.throws!.save().objects)if(s.regions?.canRestore(obj.position,obj.room,obj.level)&&
    !bodies.has(idOf({owner:'throws',id:obj.id})))missing.push(obj.id)
  return {pages,levels,descriptors:seen.size,memberships,barriers,parked:parked.size,bodies:bodies.size,
    consumers:consumers(ctx),products:Object.keys(products),missing,stale,duplicates}
}
