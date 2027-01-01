import type {Context} from '../feature-modules/index.ts'
import type {Event,Handle,Hit,PhysicsService} from '../physics-and-ragdoll/service.ts'
import {offered} from '../physics-and-ragdoll/falls.ts'
import {shares} from '../physics-and-ragdoll/anatomy.ts'
import type {Resident} from '../../crowd.ts'
import type {ThrownContact} from '../../encounters.ts'
import {player,type Contact,type Vec,type Zone} from './body.ts'
import type {DamageModel} from './model.ts'

export function region(part:string):Zone{
  const left=part.endsWith('L')||/left/i.test(part)
  if(/Head/i.test(part))return 'head'
  if(/Arm|Hand|Fore/i.test(part))return left?'leftArm':'rightArm'
  if(/Leg|Thigh|Shin|Foot|Hind/i.test(part))return left?'leftLeg':'rightLeg'
  return 'torso'
}
// Solver handles for a rig refer to individual bones, even when the event is
// grouped by parent. Recover the mass of the original registerBody/bindRig.
function mass(h:Handle,value:number){
  const share=h.owner.startsWith('rig/')&&shares[h.owner.slice(4)]
  return share?value*100/share:h.owner==='throw-target'?75:value
}
export function contact(e:Event,side:0|1,incoming:number,recipient:number,down:boolean):ThrownContact{
  const samples=e.contacts??[]
  const best=samples.reduce<typeof samples[number]|undefined>((a,c)=>!a||c.impulse>a.impulse||
    c.impulse===a.impulse&&c.parts[side]<a.parts[side]?c:a,undefined)
  const parts=best?.parts??e.parts?.[0],materials=best?.materials??e.materials
  const normal=best?.normal??e.normal!
  // The solver reports dot(v,n). An axis-aligned unit direction can be
  // 0.9999999999999999 long; divide out that scale before the DP floor.
  const closing=(v:number,n:Vec)=>v/(Math.hypot(...n)||1)
  const speed=Math.max(0,closing(e.closing??0,e.normal!),...samples.map(c=>closing(c.closing,c.normal??e.normal!)))
  return {point:best?.point??e.point!,normal:side?normal:normal.map(n=>-n||0) as Vec,
    zone:region(parts?.[side]??''),...(e.time===undefined?{}:{time:e.time*1000}),
    impact:{mass:incoming,otherMass:recipient,speed,down,
      ...(e.episode?{episode:e.episode,step:e.step,substep:e.substep}:{}),
      ...(e.instigator?{instigator:e.instigator}:{}),...(e.impulse===undefined?{}:{impulse:e.impulse}),
      ...(parts?{parts}:{}),...(materials?{materials}:{})}}
}
// A landing has already billed the player for the supporting face. The
// released feet can reach a driven face a solve later, in separate bone
// episodes. Retire the reservation on separation or a new fall token.
const landings=new WeakMap<object,{support:Hit,episodes:Set<string>}>()
export function markLanding(token:object,support:Hit){
  landings.set(token,{support,episodes:new Set()})
}

type Participant={key:string,down:boolean,resident?:Resident}
export function impacts(ctx:Context,solver:PhysicsService,model:DamageModel){
  const {city,people}=ctx,encounters=people.encounters
  const episodes=new Map<string,{handles:Handle[],targets:Set<string>}>()
  const held=new Map<string,string>()
  const binding=(h:Handle):Participant|undefined=>{
    const key=model.boundKey(h)
    if(key)return {key,down:false}
    if(h.owner.startsWith('rig/')&&h.id===player)return {key:player,down:!!solver.falls?.player}
    const resident=solver.falls?.resident(h)??solver.throws?.targets.hit(h)
    if(resident)return {key:encounters.register(resident.id),resident,down:!!solver.falls?.owns(resident.id)}
  }
  // Bones have separate handles and hence separate solver episodes. Keep
  // every touching episode until its own end so changing bones in one
  // continuous sweep cannot bill the parent or the same panel twice.
  function same(a:Handle,b:Handle){
    return a===b||a.owner==='world'&&b.owner==='world'&&a.id===b.id||a.owner.startsWith('rig/')&&b.owner.startsWith('rig/')&&a.id===b.id
  }
  function impact(e:Event){
    if(!e.b||!e.episode||!e.normal||!e.point||episodes.has(e.episode))return
    const handles=[e.a,e.b]
    if(handles.some(h=>h.owner==='throws')&&handles.some(h=>h.owner==='throw-target'||h.owner.startsWith('rig/')))return
    const token=solver.falls?.player?.token
    const landing=token&&landings.get(token)
    if(landing){
      const {body,part}=landing.support
      const side=handles[0]===body?0:1
      const bone=handles[1-side]
      // A foot starts the manifold. As the rig folds, shins, thighs
      // and palms can take its load without any new external strike.
      const settling=landing.episodes.size>0&&!e.instigator
      if(handles[side]===body&&bone.id===player&&bone.owner.startsWith('rig/')&&
          (settling||/^rig\/Foot[LR]$/.test(bone.owner))&&
          (side===0?e.normal[1]:-e.normal[1])>=.5&&e.parts?.every(pair=>pair[side]===part)){
        landing.episodes.add(e.episode)
        return
      }
    }
    const parties=handles.map(binding)
    if(parties[0]&&parties[0].key===parties[1]?.key)return
    const states=handles.map(h=>solver.read(h))
    if(states.some((s,i)=>!s&&handles[i].owner!=='world'))return
    const fixed=states.map(s=>!s||s.mode==='static')
    const weights=handles.map((h,i)=>mass(h,states[i]?.mass??0))
    for(const i of [0,1])if(fixed[i])weights[i]=weights[1-i]
    if(fixed.some(Boolean)&&parties.some(Boolean))return // gait, falls and support
    if((e.closing??0)<.75&&!e.contacts?.some(c=>c.closing>=.75))return
    const overlap=handles.some(h=>h.owner.startsWith('rig/'))?[...episodes.values()].find(({handles:[a,b]})=>
      same(a,handles[0])&&same(b,handles[1])||same(a,handles[1])&&same(b,handles[0])):undefined
    const targets=overlap?.targets??new Set<string>()
    episodes.set(e.episode,{handles,targets})
    const batch:Contact[]=[],producer='physics-and-ragdoll',serial=model.next(producer),incident=producer+'/'+serial
    function add(target:string,actor:string,revision:number,hit:ThrownContact){
      if(targets.has(target))return
      batch.push({producer,serial:serial+batch.length,incident,event:incident+'/'+batch.length,actor,target,
        revision,cause:'impact',time:model.now,...hit})
    }
    let crash:((resolved:import('./model.ts').Resolution)=>void)|undefined,victim=''
    for(const i of [0,1] as const){
      const target=parties[i],other=handles[1-i],actor=parties[1-i]?.key??other.owner+':'+other.id
      const hit=contact(e,i,weights[1-i],weights[i],!!target?.down)
      if(target){
        if(handles[i].owner==='animals')
          hit.impact.down=offered(hit.impact.speed,weights[i],1/weights[1-i],other.owner==='throws'?.05:.1)>=3.2
        if(target.resident&&other.owner==='cars'&&!parties[1-i]){
          const mine=e.instigator===player||city.drive.car&&solver.cars?.handle(city.drive.car)===other&&
            !city.drive.pushed(ctx.player.elapsed)
          const v=hit.impact.speed
          victim=target.key
          crash=resolved=>city.collision(target.resident!,v*hit.normal[0],v*hit.normal[2],hit,actor,!!mine,resolved)
        }
        add(target.key,actor,model.readBody(target.key)!.revision,hit)
        continue
      }
      const hits=new Map<string,ThrownContact>()
      for(const pair of e.parts??[]){
        const samples=e.contacts?.filter(c=>c.parts[i]===pair[i])
        const sample=samples?.length?contact({...e,contacts:samples,closing:0},i,weights[1-i],weights[i],false):{...hit}
        const surface=model.surface(handles[i],pair[i],sample.point)
        if(!surface||(hits.get(surface.key)?.impact.speed??-1)>=sample.impact.speed)continue
        if(surface.local)sample.point=surface.local(sample.point)
        hits.set(surface.key,sample)
      }
      for(const [id,sample] of hits){
        const p=model.readPart(id)
        if(p?.cp)add(id,actor,p.revision,sample)
      }
    }
    if(!batch.length)return
    const result=model.applyBatch(batch)
    if(result.status!=='accepted')return
    for(const q of batch)targets.add(q.target)
    if(crash){
      const resolved=result.results.find(r=>r.target===victim)
      if(resolved)crash(resolved)
    }
  }
  function end(e:Event){
    const token=solver.falls?.player?.token
    if(token&&e.episode){
      const landing=landings.get(token)
      if(landing?.episodes.delete(e.episode)&&!landing.episodes.size)landings.delete(token)
    }
    if(e.episode)episodes.delete(e.episode)
    else for(const [id,{handles}] of episodes)if(handles.includes(e.a))episodes.delete(id)
    if(e.kind==='removed'){
      model.unbindPhysics(e.a)
      const key=held.get(e.a.id)
      if(key&&e.a.owner==='rig/Hips'){
        held.delete(e.a.id)
        model.releasePhysical(key)
      }
    }
  }
  function actor(e:Event){
    if(!e.a.owner?.startsWith('rig/'))return
    const key=e.a.id===player?player:held.get(e.a.id)??encounters.register(Number(e.a.id))
    if(e.kind==='down'){
      if(key!==player)held.set(e.a.id,key)
      model.holdPhysical(key)
    }else{
      held.delete(e.a.id)
      model.returned(key)
    }
  }
  return {impact,end,actor}
}
