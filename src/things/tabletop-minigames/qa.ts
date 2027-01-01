import {Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {setup as furnish} from '../furniture-interactions/thing.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {chases} from '../../camera.ts'
import {gWorld} from '../../west-grebel-plan.ts'
import {at} from './patch.ts'
import {fiveStep,square,targetPractice} from './rules.ts'
import type {Live} from './live.ts'
import * as grebel from './grebel.ts'

type Host={update:(dt:number,snap?:boolean)=>void,render:()=>void}
// Localhost only. It stages a place and steps the clock. Real input does the rest.
export function fixture(ctx:Context,live:Live){
  const {player:p,camera,city,physics,controls}=ctx,chase=chases.get(camera)!
  const furniture=ctx.get<ReturnType<typeof furnish>>('furniture-interactions')
  let host:Host|undefined,now=0,base=0,walls:{base:number,top:number}[]=[]
  const trace:{at:number,source:string,event:string,actor?:string,reason?:string,turn?:number,shown?:unknown}[]=[]
  const round=(n:number)=>Math.round(n*1e6)/1e6
  ctx.onCleanup(live.shell.subscribe(n=>trace.push({at:round(n.time-base),source:'game',event:n.event,turn:n.turn,shown:n.shown,
    ...n.actor===undefined?{}:{actor:n.actor},...n.reason===undefined?{}:{reason:n.reason}})))
  ctx.onCleanup(furniture.subscribe(e=>{if(e.actor==='player')trace.push({at:round(now),source:'seat',event:e.event})}))
  // The two exercises have no equipment in the city, so only this page can start them.
  ctx.onCleanup(live.shell.registerGame(targetPractice));ctx.onCleanup(live.shell.registerGame(fiveStep))
  function open(){
    for(const w of walls)w.base=w.top=-1e6
    walls=[]
    Object.assign(live.lab,{sight:true,knock:true,load:undefined})
  }
  function advanceTo(t:number){
    if(!host)throw Error('No host')
    while(t-now>1e-9){const dt=Math.min(.1,t-now);now+=dt;host.update(dt)}
  }
  function placeActor(x:number,z:number,yaw:number,pitch:number){
    p.teleport(x,ctx.rooms.active!.y,z,yaw);chase.place(yaw,pitch);chase.distance=4.85
    host!.update(0,true)
  }
  const api={
    attach(h:Host){host=h;return api},
    // Start of the counter check, with a free invitation already accepted.
    prepare({game='last-knock',skill=1,draw=.1,invite=true,player=0}:{game?:string,skill?:number,draw?:number,invite?:boolean,player?:number}={}){
      live.leave();city.life.reset();furniture.player.cancel('fixture');controls.clear();open()
      const held=controls.activity?.read().action
      if(held)controls.activity?.cancel(held.token,'fixture')
      placeActor(-302.056092,364.634284,2.505421,.48)
      Object.assign(live.lab,{skill,draw})
      host!.update(.1);host!.update(.1)
      now=0;base=live.shell.now();trace.length=0
      const match=invite?live.invite(game,game==='last-knock'?{player,partner:grebel.pairs[0][1]}:{player}):undefined
      return {match:match??null,partner:!!live.bound?.partner?.seated}
    },
    async ready(){if(!live.bound?.partner?.seated)throw Error('No partner at the counter')},
    mark(){now=0;base=live.shell.now();trace.length=0},
    advanceTo,
    forceDraw(){host!.update(0);host!.render();return (document.getElementById('scene') as HTMLCanvasElement).toDataURL('image/png')},
    placeActor,
    // Take the player's stool away, as its owner would.
    setGrant(on:boolean){
      const t=furniture.player.read()
      if(t&&!on)furniture.invalid.add(t.operation)
      else if(t)furniture.invalid.delete(t.operation)
    },
    // A wall where the player would stand up, or a pane between them and the stool.
    setSurface(kind:'exit'|'glass'|'clear'){
      if(kind==='clear'){open();return}
      const room=live.bound!.room,[a,b]=[-50.2,-49.2],z=kind==='exit'?5.57:6.1,y=room.y
      const wall=(kind==='exit'?physics.walls:physics.sight)!
      const grid=wall.line(room.world(a,z),room.world(b,z),.03,y-.2,y+2.4,true) as unknown as {base:number,top:number}
      walls.push(grid)
    },
    setFocus(on:boolean){window.dispatchEvent(new Event(on?'focus':'blur'))},
    setFault(f:{sight?:boolean,knock?:boolean,load?:Promise<void>}){Object.assign(live.lab,f)},
    setCursor(u:number,v:number){if(live.play)live.play.cursor={u,v}},
    reload(){live.unbind()},
    checkpoint:()=>JSON.parse(JSON.stringify(api.observe())),
    // Where a point of the player's part of the counter is on the page.
    target(name:string):[number,number,number]{
      const own=live.bound!.patches[live.play?.places.player??0],[u,v]=({near:[.5,.25],far:[.5,.75],middle:[.5,.5]} as Record<string,number[]>)[name]
      const {x,y,z}=at(own,u,v)
      return [x,y,z]
    },
    screen(u:number,v:number){
      const {x,y,z}=at(live.bound!.patches[live.play?.places.player??0],u,v),q=new Vector3(x,y,z).project(camera)
      const r=document.getElementById('scene')!.getBoundingClientRect()
      return [r.x+(q.x+1)*r.width/2,r.y+(1-q.y)*r.height/2]
    },
    observe(){
      const r=live.shell.read(),play=live.play,seat=city.life.seat?.point,view=play?.view,a=controls.activity?.read()
      const offer=controls.arbitration?.service.current(),cursor=play?.cursor
      return {
        now:round(now),phase:r?.phase??null,turn:r?.actor??null,shown:play?.arrived?r?.shown??null:null,suspended:r?.suspended??false,
        // The public geometry of the exercises, and where the cursor is on it.
        exercise:{bounds:[0,1],square:[square.low,square.high],threshold:square.least,positions:5,effort:r?.effort===undefined?null:round(r.effort),
          cursor:cursor?[+cursor.u.toFixed(3),+cursor.v.toFixed(3)]:null},
        receipt:trace.some(e=>e.event==='released')&&lastMatch?live.shell.receipt(lastMatch)??null:null,
        seat:seat?live.bound?.seats.indexOf(seat)??-1:null,
        player:{x:p.x,y:p.y,z:p.z,heading:p.heading,speed:p.speed},action:a?.action?.owner??null,subtype:a?.action?.subtype??null,
        mode:chase.views.active?.mode??null,settled:play?.settled??false,desk:!!controls.desk,
        view:view?{pitch:view.pitch,distance:view.distance,wide:play.whole!==play.own&&Math.abs(view.eye.x-at(play.whole,.5,.5).x)<Math.abs(view.eye.x-at(play.own,.5,.5).x)}:null,
        camera:{x:camera.position.x,y:camera.position.y,z:camera.position.z,field:camera.fov},
        interact:offer?.interact?.label??null,primary:offer?.primary?.label??null,
        stale:live.lab.stale,partner:live.bound?.partner?{seated:live.bound.partner.seated,x:live.bound.partner.walker.x,z:live.bound.partner.walker.z,heading:live.bound.partner.walker.heading}:null,
        raised:live.hands.mine.R.raised,events:trace.map(e=>({...e}))
      }
    },
    // Milliseconds for a thousand frames of everything this adds to a room with nobody playing.
    cost(){
      const view={item:'fists'} as Parameters<typeof live.query>[0],from=performance.now()
      for(let i=0;i<1000;i++){live.update(0);for(const _ of live.query(view));live.draw()}
      return performance.now()-from
    },
    blocked:(x:number,z:number)=>physics.blocked(x,ctx.rooms.active!.y+.11,z),
    start:()=>gWorld(-54,3),
    dispose(){live.leave();open()}
  }
  let lastMatch:string|undefined
  ctx.onCleanup(live.shell.subscribe(n=>{lastMatch=n.match}))
  if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,{
    prepare:params=>api.prepare(params as Parameters<typeof api.prepare>[0]),ready:api.ready,target:api.target,
    observe:api.observe,dispose:api.dispose
  }))
  return api
}
