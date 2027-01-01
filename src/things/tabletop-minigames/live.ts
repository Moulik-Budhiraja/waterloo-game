import {Matrix4,PerspectiveCamera,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import type {ActionPoint} from '../../actions.ts'
import type {PlayerActivity,Request} from '../player-activity-state/index.ts'
import type {Handle,InteractionArbitration,View as Shown} from '../interaction-arbitration/index.ts'
import {action,space,type Action} from '../interaction-arbitration/live.ts'
import type {Point} from '../interaction-arbitration/geometry.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import type {setup as furnish} from '../furniture-interactions/thing.ts'
import type {Eye,Pose} from '../third-person-camera/views.ts'
import type {HudReadouts} from '../hud-core-readouts/index.ts'
import type {TouchLayout} from '../touch-hud-layout/thing.ts'
import type {MaterialImpacts} from '../material-impact-sounds/index.ts'
import {ref} from '../localized-text-system/index.ts'
import {createShell,type Command,type Notice,type Phase} from './index.ts'
import {lastKnock,square} from './rules.ts'
import {sample} from './draws.ts'
import {hit,steer,type Cursor,type Patch} from './patch.ts'
import {around,clearOf,field,frame,misses,room as headroom,type Sight,type View} from './frame.ts'
import {createHand,type Wish} from './hand.ts'
import {seatPartner,type Partner} from './partner.ts'
import * as grebel from './grebel.ts'

type Follow={
  readFollow(observer?:string):{generation:number,mode:string}|undefined
  requestView(name:string,mode:string,pose:Pose,generation:number,eye?:Eye):{release:()=>void}|undefined
}
type Indoor={sweepView(from:Vector3,to:Vector3,projection:PerspectiveCamera):{fraction:number}}
type Bound={room:Room,generation:number,hours:boolean,patches:readonly Patch[],seats:readonly (ActionPoint|undefined)[],place:number,partner?:Partner,release:()=>void}
type Play={
  match:string,game:string,places:Readonly<Record<string,number>>,seat:ActionPoint,own:Patch,whole:Patch
  arrived:boolean,token?:string,lens?:{release:()=>void},view?:View,settled:boolean,desk?:()=>void
  blocked?:number,checked:number,stale:boolean,hinted:boolean
  cursor?:Cursor,pointer?:{x:number,y:number},stick:number
}
const id='tabletop-minigames',counter='grebel-counter',usual=1,open=600,close=1380,patience=1
const message=<K extends Parameters<typeof ref>[0]>(key:K)=>key
export function setup(ctx:Context){
  const {city,physics,camera,controls,player,avatar,signal}=ctx,{life}=city
  const furniture=ctx.get<ReturnType<typeof furnish>>('furniture-interactions'),activity=ctx.get<PlayerActivity>('player-activity-state')
  const arbitration=ctx.get<InteractionArbitration>('interaction-arbitration'),follow=ctx.get<Follow>('third-person-camera')
  const indoor=ctx.get<Indoor>('camera-collision-indoors'),hud=ctx.get<HudReadouts>('hud-core-readouts')
  const touch=ctx.get<TouchLayout>('touch-hud-layout'),sounds=ctx.get<MaterialImpacts>('material-impact-sounds')
  // Only the localhost harness writes these.
  const lab={skill:.5,draw:undefined as number|undefined,sight:true,knock:true,load:undefined as Promise<void>|undefined,stale:0}
  const shell=createShell({skill:()=>lab.skill,draw:q=>lab.draw??sample(q)})
  let bound:Bound|undefined,loading:Room|undefined,generation=0,play:Play|undefined
  let time=0,elapsed=0,away=false,serial=0,revision=0,strikes=0
  const row=hud.attach(id,'turn','balance'),aimed=hud.attach(id,'target','balance')
  ctx.onCleanup(activity.register(id,{use:0}))
  const mine={L:createHand(avatar,'L',counter,reachable),R:createHand(avatar,'R',counter,reachable)}
  let theirs:ReturnType<typeof createHand>|undefined
  let port:ReturnType<MaterialImpacts['register']>

  // The counter's own edge is not in the way of a hand that comes down on top of it.
  function reachable(a:Point,b:Point){
    const top=bound?bound.patches[0].corner.y+.02:-Infinity,lift=({x,y,z}:Point)=>({x,y:Math.max(y,top),z})
    return clear(physics,lift(a),lift(b))
  }

  const inHours=()=>{const {minute}=ctx.clock.current();return minute>=open&&minute<close}
  // The room and the person at its counter.
  function bind(room:Room){
    const seats=Array.from({length:grebel.stools},(_,i)=>grebel.seat(room,i)),q=seats[usual]
    const patches=seats.map((_,i)=>grebel.patch(room,i))
    let booked:string|undefined
    const mark=++generation
    const release=shell.registerStation({id:counter,generation:mark,level:room.level,at:patches[usual].corner,
      games:[lastKnock.id,'target-practice','five-step'],places:patches.map((patch,i)=>({id:'stool-'+i,patch})),pairs:grebel.pairs,
      reserve(match,places){
        if(booked||places.partner!==undefined&&(places.partner!==usual||!bound?.partner?.seated))return
        booked=match
        return ()=>{if(booked===match)booked=undefined}
      },
      lost(match){
        if(ctx.rooms.active!==room)return 'room'
        if(play?.match!==match)return
        if(play.places.partner!==undefined&&!bound?.partner?.seated)return 'partner'
        if(play.arrived&&life.seat?.point!==play.seat)return 'seat'
      }})
    const hours=inHours(),partner=q&&hours&&furniture.offers(q)?seatPartner(ctx,furniture,q,grebel.behind(room,usual)):undefined
    theirs=partner&&createHand(partner.body,'R',counter,reachable)
    bound={room,generation:mark,hours,patches,seats,place:usual,partner,release}
  }
  function unbind(){
    const old=bound
    if(!old)return
    old.release();bound=undefined
    theirs?.drop();theirs=undefined
    old.partner?.leave()
  }
  function load(room:Room){
    loading=room
    const mark=++generation
    void Promise.all([room.ready,lab.load]).then(()=>{
      if(signal.aborted||mark!==generation||ctx.rooms.active!==room){lab.stale++;return}
      bind(room);loading=undefined
    },()=>{if(loading===room)loading=undefined})
  }

  const phase=():Phase|undefined=>play&&shell.read()?.phase
  const yours=()=>{const r=shell.read();return !!r&&r.actor==='player'&&!r.final}
  function invite(game:string,places:Readonly<Record<string,number>>){
    const seat=bound?.seats[places.player]
    if(play||!bound||!seat)return
    const r=shell.invite({station:counter,game,places})
    if(!r.match)return
    const own=bound.patches[places.player],all=[own,...Object.entries(places).flatMap(([who,i])=>who==='player'?[]:[bound!.patches[i]])]
    play={match:r.match,game,places,seat,own,whole:around(all),arrived:false,settled:false,checked:0,stale:false,hinted:false,cursor:{u:.5,v:.5},stick:0}
    return r.match
  }
  // Ask from where they stand. Sitting down beside them accepts.
  function ask(){
    const b=bound
    if(!b)return false
    const near=[b.place-1,b.place+1].filter(i=>b.seats[i]&&furniture.offers(b.seats[i]!))
      .sort((i,j)=>Math.hypot(b.seats[i]!.x-player.x,b.seats[i]!.z-player.z)-Math.hypot(b.seats[j]!.x-player.x,b.seats[j]!.z-player.z))
    if(!near.length){city.notify(ref(message('tabletop-minigames.game.full')));return false}
    if(!invite(lastKnock.id,{player:near[0],partner:b.place}))return false
    city.notify(ref(message('tabletop-minigames.game.rules')))
  }
  function begin(){
    const i=beside()
    if(i===undefined||!bound)return false
    const match=invite(lastKnock.id,{player:i,partner:bound.place})
    if(!match||!shell.enter(match).accepted)return false
    play!.arrived=true
  }
  function beside(){
    const i=bound?.seats.indexOf(life.seat?.point)??-1
    return bound&&life.seat&&Math.abs(i-bound.place)===1?i:undefined
  }
  function leave(){
    if(!play)return false
    const approaching=phase()==='approaching'
    shell.leave(play.match)
    if(approaching)furniture.player.cancel('left')
  }

  // Take the controls and the lens together, and give both back together.
  function take(p:Play){
    p.token=activity.begin('use',{owner:id,target:counter,subtype:p.game,movement:'anchored',hands:1})
    return !!p.token
  }
  function surrender(p:Play){
    p.lens?.release();p.lens=undefined;p.view=undefined;p.settled=false;p.blocked=undefined
    p.desk?.();p.desk=undefined
  }
  function sight(radius:number):Sight{
    const {width,height}=document.getElementById('scene')!.getBoundingClientRect()
    const lens=new PerspectiveCamera(field,camera.aspect,camera.near,camera.far),v=({x,y,z}:Point)=>new Vector3(x,y,z)
    lens.updateProjectionMatrix()
    const people=[avatar,bound?.partner?.body,...ctx.people.selected.map(r=>r.actor?.person)].flatMap(a=>{
      const head=a?.group.visible&&a.bones.Head
      return head?[head.localToWorld(new Vector3(0,.11,0))]:[]
    })
    return {aspect:camera.aspect,near:camera.near,safe:clearOf(panels(),width,height),
      reach:(a,b)=>v(a).distanceTo(v(b))*Math.max(0,indoor.sweepView(v(a),v(b),lens).fraction),
      clear(a,b){
        return lab.sight&&(physics.viewCast?.(a.x,a.y,a.z,b.x,b.y+.012,b.z)??1)>=1&&misses(people,radius,a,b)
      }}
  }
  function panels(){
    const {status,balance}=hud.read(),t=touch.read()
    // A caption finds its own place and nobody presses it.
    const boxes=[status,balance,...t.enabled?Object.entries(t.bounds).map(([k,b])=>k==='caption'?undefined:b):[]]
    for(const key of ['act','primary','map','place']){
      const n=document.getElementById(key)
      if(n&&!n.hidden)boxes.push(n.getBoundingClientRect())
    }
    return boxes.flatMap(b=>b?[b]:[])
  }
  function look(p:Play){
    const view=frame(p.whole,p.own,sight(headroom.choose)),old=p.view
    const now=follow.readFollow('player')
    if(!view||!now)return false
    p.stale=false
    // The same view again is not a new move.
    if(p.lens&&old&&Math.hypot(old.eye.x-view.eye.x,old.eye.y-view.eye.y,old.eye.z-view.eye.z)<1e-6)return true
    p.lens?.release();p.lens=undefined;p.settled=false
    const from=camera.position,to=new Vector3(view.eye.x,view.eye.y,view.eye.z)
    const lens=new PerspectiveCamera(field,camera.aspect,camera.near,camera.far)
    lens.updateProjectionMatrix()
    // Ease along a clear path and cut to the view across anything else.
    const cut=indoor.sweepView(from,to,lens).fraction<1
    p.lens=follow.requestView(id,'seated',{yaw:view.yaw,pitch:view.pitch,distance:view.distance,side:0,field},now.generation,{...view.eye,cut})
    if(!p.lens)return false
    p.view=view
    p.desk??=controls.bindDesk({point,step,axes})
    return true
  }
  function watch(p:Play,dt:number){
    const view=p.view
    if(p.lens&&follow.readFollow('player')?.mode!=='seated'){p.lens=undefined;p.settled=false}
    if(p.lens&&view&&!p.settled){
      const {x,y,z}=camera.position
      p.settled=Math.hypot(x-view.eye.x,y-view.eye.y,z-view.eye.z)<1e-4&&Math.abs(camera.fov-field)<1e-4
      if(p.settled)p.checked=.1
    }
    p.checked+=dt
    if(p.blocked===undefined&&p.lens&&!p.stale){
      if(!p.settled||p.checked<.1-1e-9)return
      p.checked=0
      const s=sight(headroom.keep)
      if([p.own.corner,...frameCorners(p)].every(q=>s.clear(view!.eye,q)))return
      p.blocked=time
    }
    // Someone stepped into the view, or the window changed shape. Look again before giving up.
    if(look(p)){
      p.blocked=undefined;shell.reframe(p.match)
      return
    }
    p.blocked??=time
    if(time-p.blocked>=patience-1e-9)shell.interrupt(p.match,'view')
  }
  const frameCorners=(p:Play)=>{
    const {corner:c,across:a,away:w}=p.own
    return [{x:c.x+a.x,y:c.y,z:c.z+a.z},{x:c.x+a.x+w.x,y:c.y,z:c.z+a.z+w.z},{x:c.x+w.x,y:c.y,z:c.z+w.z}]
  }
  function tick(p:Play,dt:number){
    if(phase()==='approaching'){
      if(!p.arrived)return
      if(!take(p)){shell.interrupt(p.match,'controls');return}
      shell.occupied(p.match)
    }
    const now=phase()
    if(!now||now==='invited')return
    const {focus}=activity.read()
    if(!focus&&!p.token&&!take(p)){shell.interrupt(p.match,'controls');return}
    if(!focus)watch(p,dt)
    if(play!==p)return
    if(p.settled&&p.blocked===undefined)shell.framed(p.match)
    pause(p)
  }
  function pause(p:Play){shell.suspend(p.match,away||!!activity.read().focus||!p.settled||p.blocked!==undefined)}

  // The cursor. Whichever device moved last has it.
  function point(x:number,y:number){
    if(!play)return
    play.pointer={x,y};aim()
  }
  function aim(){
    if(!play?.pointer)return
    const inverse=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).invert().elements
    move(hit(play.own,camera.position,inverse,play.pointer.x,play.pointer.y))
  }
  function move(at:Cursor|undefined){
    if(!play)return
    const before=choice()
    play.cursor=at
    if(shell.hand('player')?.stage==='held')command('aim',{at})
    if(shell.read()?.profile==='aim'||choice()!==before)publish()
  }
  function step(x:number,y:number){
    if(!play)return
    const rules=shell.read()?.profile
    if(rules==='steer'&&x)command('step',{right:x})
    if(rules!=='placement'||!y)return
    play.pointer=undefined
    move({u:play.cursor?.u??.5,v:y>0?.75:.25})
  }
  function axes(x:number,y:number,dt:number){
    if(!play)return
    const {keys,stickX,stickY}=controls,pushed=Math.abs(x)>.5?Math.sign(x):0
    // A stick has no presses of its own. Crossing halfway is one, until it comes back.
    if(!keys.size&&shell.read()?.profile==='steer'&&pushed&&pushed!==play.stick)command('step',{right:pushed})
    play.stick=Math.abs(x)<.25?0:pushed||play.stick
    if(Math.hypot(x,y)<.1&&!stickX&&!stickY)return
    if(!x&&!y)return
    play.pointer=undefined
    move(steer(play.cursor??{u:.5,v:.5},x,y,dt))
  }
  function command(kind:Command['kind'],more:{at?:Cursor,right?:number}={}){
    const r=shell.read()
    if(!play||!r)return {accepted:false}
    return shell.input({kind,match:r.match,generation:r.generation,station:r.stationGeneration,turn:r.turn,actor:'player',serial:++serial,...more} as Command)
  }

  // What a press would do now. The button and the readout use the same words for it.
  function choice(){
    const r=shell.read(),at=play?.cursor
    if(!r||r.profile!=='placement'||r.actor!=='player'||!at||r.phase!=='ready'&&shell.hand('player')?.stage!=='held')return
    return lastKnock.pick(at)===1?message('tabletop-minigames.game.one'):
      shell.legal(r.match,'player').includes(2)?message('tabletop-minigames.game.two'):message('tabletop-minigames.game.over')
  }
  const extra=(context:Request,intent:'cancel'|'use')=>({context,intent,generation:bound!.generation,continuation:true})
  function* query(v:Shown):Generator<Action>{
    if(!bound)return
    const target=counter
    if(!play){
      const {partner}=bound
      if(!partner?.seated)return
      if(beside()!==undefined)yield action('start','play',ref(message('tabletop-minigames.game.start')),200,begin,
        {slot:'primary',item:v.item,generation:bound.generation,intent:'use',context:{owner:id,target,hands:1}})
      else if(!life.seat)yield action('partner','ask',ref(message('tabletop-minigames.game.ask')),100,ask,
        {generation:bound.generation,intent:'use',context:{owner:id,target},space:space(partner.walker,2.95,.79,.95)})
      return
    }
    const r=shell.read(),sitting=activity.read().action
    if(!r)return
    const own=play.token?{owner:id,target,token:play.token}:r.phase==='approaching'&&sitting?.owner==='life'?
      {owner:'life',target:sitting.target,token:sitting.token}:undefined
    if(!own)return
    yield action('match','leave',ref(message('tabletop-minigames.game.leave')),240,leave,extra(own,'cancel'))
    const held=shell.hand('player')?.stage==='held'
    if(!play.token||r.suspended||r.actor!=='player'||r.profile==='steer'||!held&&(r.phase!=='ready'||!play.cursor))return
    const label=ref(r.profile==='aim'?message('tabletop-minigames.game.throw'):choice()??message('tabletop-minigames.game.one'))
    yield action('hand','play',label,240,()=>command('begin',{at:play?.cursor}).accepted?'pending':false,
      {...extra(own,'use'),slot:'primary',item:v.item,revision:r.match+'/'+r.turn,policy:{duration:1,on:'release',tap:true}})
  }
  ctx.onCleanup(arbitration.register({id,query,
    begin(h,o){
      try{
        const result=(o as Action).run(h)
        return result==='pending'?'pending':result!==false
      }finally{controls.afterAction?.()}
    },
    release(h:Handle){h.report(command('release',{at:play?.cursor}).accepted?'commit':'miss')},
    cancel(h:Handle){if(h.winner.verb==='play')command('cancel')}
  }))

  function publish(){
    const r=shell.read()
    if(!r||!play||!play.token&&!play.arrived){blank();return}
    const {shown}=r,effort=r.effort===undefined?{}:{fraction:r.effort},always={urgency:'ordinary',lifetime:'active'} as const
    if(r.profile==='aim'){
      const {low,high,least}=square,{u,v}=play.cursor??{u:0,v:0}
      aimed.publish(++revision,{name:ref('tabletop-minigames.game.target',{low,high}),value:ref('tabletop-minigames.game.least',{least}),...always})
      row.publish(++revision,{name:play.cursor?ref('tabletop-minigames.game.spot',{u,v}):ref(message('tabletop-minigames.game.yours')),
        value:ref('tabletop-minigames.game.score',{score:shown.score}),...always,...effort})
      return
    }
    const name=r.profile==='steer'?message('tabletop-minigames.game.row'):
      yours()?choice()??message('tabletop-minigames.game.yours'):message('tabletop-minigames.game.theirs')
    const [count,target]=r.profile==='steer'?[shown.place,shown.places]:[shown.count,shown.target]
    row.publish(++revision,{name:ref(name),value:ref('tabletop-minigames.game.count',{count,target}),...always,...effort})
  }
  function blank(){row.clear(++revision);aimed.clear(++revision)}
  function heard(n:Notice){
    if(!play||n.match!==play.match)return
    if(n.event==='commit'&&n.actor==='player'&&play.token&&activity.read().action?.phase==='preparing')activity.commit(play.token,{})
    if(n.event==='ready'&&n.actor==='player'){
      if(!play.hinted&&shell.read()?.profile==='placement')city.notify(ref(touch.read().enabled?message('tabletop-minigames.game.hint-touch'):message('tabletop-minigames.game.hint')))
      play.hinted=true
      // Keys keep their last half while it can still be played.
      if(!play.pointer&&play.cursor&&shell.read()?.profile==='placement'&&!shell.legal(n.match,'player').includes(lastKnock.pick(play.cursor)))
        play.cursor={...play.cursor,v:.25}
    }
    if(n.event==='result')city.notify(ref(n.actor==='player'?message('tabletop-minigames.game.won'):message('tabletop-minigames.game.lost')))
    if(n.event==='interrupted'){
      if(n.reason==='quit')city.notify(ref('tabletop-minigames.game.quit',{count:n.shown?.count??0}))
      else if(n.reason==='view')city.notify(ref(message('tabletop-minigames.game.view')))
      else if(play.token&&n.reason!=='left'&&n.reason!=='unload')city.notify(ref(message('tabletop-minigames.game.stopped')))
    }
    if(n.event==='released')finish(play,shell.receipt(n.match)?.contacts?'finish':'cancel',n.reason??'left')
  }
  function finish(p:Play,how:'finish'|'cancel',cause:string){
    play=undefined
    surrender(p)
    const {token}=p
    p.token=undefined
    if(token)how==='finish'?activity.finish(token):activity.cancel(token,cause)
    blank()
  }
  ctx.onCleanup(shell.registerGame(lastKnock))
  ctx.onCleanup(shell.subscribe(heard))
  ctx.onCleanup(shell.subscribe(publish))
  ctx.onCleanup(furniture.subscribe(e=>{
    if(e.actor!=='player')return
    if(!play){
      // Only a finger has a button on screen for this.
      if(e.event==='finish'&&beside()!==undefined&&bound?.partner?.seated&&!touch.read().enabled)city.notify(ref(message('tabletop-minigames.game.beside')))
      return
    }
    const p=play,now=phase()
    if(now==='invited'){
      // Any other seat, and any other use of the body, is a no.
      const wanted=furniture.binding({kind:'chair',centre:p.seat,target:'left'}).id
      if(e.event!=='begin'||furniture.player.read()?.id!==wanted)shell.decline(p.match,'elsewhere')
      else shell.enter(p.match)
    }else if(['cancel','handoff','vacated','shift'].includes(e.event))shell.interrupt(p.match,'seat')
    else if(e.event==='finish'&&now==='approaching'&&life.seat?.point===p.seat)p.arrived=true
  }))
  ctx.onCleanup(activity.subscribe(({previous,current})=>{
    const p=play
    if(!p?.token)return
    if(current.action?.token!==p.token){
      p.token=undefined
      shell.interrupt(p.match,current.status.down?'injury':current.restraint!=='free'?'restraint':'displaced')
    }else if(current.focus&&!previous.focus){
      // The map or another screen needs the lens, the cursor and the player's hands.
      const {token}=p
      p.token=undefined
      surrender(p);pause(p);shell.reframe(p.match)
      activity.cancel(token,'focus')
    }
  }))
  const blur=()=>{away=true;if(play)pause(play)},focus=()=>{away=document.hidden;if(play)pause(play)}
  window.addEventListener('blur',blur,{signal})
  window.addEventListener('focus',focus,{signal})
  window.addEventListener('resize',()=>{if(play)play.stale=true},{signal})
  document.addEventListener('visibilitychange',()=>document.hidden?blur():focus(),{signal})

  function update(dt:number){
    time+=dt;elapsed+=dt
    const room=ctx.rooms.active
    // They come and go with the lounge's hours, even in the middle of a game.
    if(bound&&(bound.room!==room||bound.hours!==inHours()))unbind()
    if(loading&&loading!==room)loading=undefined
    if(!bound&&!loading&&grebel.isLounge(room))load(room)
    bound?.partner?.step(dt)
    shell.advance(dt)
    if(play)tick(play,dt)
    if(shell.read()?.effort!==undefined)publish()
  }
  function wish(who:'player'|'partner'):Wish|undefined{
    const r=shell.read()
    if(!play||!r||!bound||play.places[who]===undefined)return
    const patch=bound.patches[play.places[who]],h=shell.hand(who)
    if(!h&&(r.final||r.actor!==who||r.phase!=='ready'||who==='player'&&!play.settled))return
    const striking=h&&['reach','touch','withdraw'].includes(h.stage)
    return {patch,over:who==='player'?play.cursor??{u:.5,v:.5}:{u:.5,v:.5},...striking&&h.at?{strike:{at:h.at,weight:h.weight}}:{}}
  }
  // After both bodies have their pose for this frame.
  function draw(){
    const dt=elapsed
    elapsed=0
    bound?.partner?.draw()
    const side=activity.read().hands?'L':'R'
    mine[side==='L'?'R':'L'].draw(dt)
    for(const who of ['player','partner'] as const){
      const hand=who==='player'?mine[side]:theirs,near=hand?.draw(dt,wish(who)),h=shell.hand(who),r=shell.read()
      if(h?.stage!=='touch'||!r)continue
      const touched=shell.observeContact({match:r.match,generation:r.generation,actor:who,move:h.move,stroke:h.stroke,
        gap:lab.knock&&near?near.gap:Infinity}).accepted
      if(touched&&near?.point)knock(who,near.point)
    }
  }
  function knock(who:string,at:Point){
    port??=sounds.register(id,generation)
    port?.hit({serial:++strikes,actor:who,pair:counter,parts:['knuckle','top'],materials:['wood','wood'],point:{...at},level:grebel.level,
      normal:[0,1,0],time:shell.now(),mass:.45,closing:.8,player:who==='player'})
  }
  ctx.onCleanup(()=>{
    shell.dispose();unbind();row.remove();aimed.remove();port?.dispose()
    mine.L.drop();mine.R.drop()
  })
  const {registerStation,registerGame,subscribe,nearby,read,legal,receipt,interrupt}=shell
  return {update,draw,query,lab,shell,invite,leave,look:()=>play&&look(play),
    get bound(){return bound},get play(){return play},get hands(){return {mine,theirs}},unbind,
    service:{registerStation,registerGame,subscribe,nearby,read,legal,receipt,interrupt,invite,leave}}
}
export type Live=ReturnType<typeof setup>
