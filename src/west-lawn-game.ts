import {label as words} from './things/localized-text-system/city.ts'
import {ref} from './things/localized-text-system/index.ts'
import {LawnView} from './west-lawn-camera.ts'
import {CylinderGeometry,Group,Mesh,MeshStandardMaterial,RingGeometry,SphereGeometry,type Object3D} from 'three'
import type {PlayNote} from './actions.ts'
import {Gestures} from './gestures.ts'
import {smooth,wrap} from './geo.ts'
import {Person} from './people.ts'
import type {CampusProps} from './site.ts'
import {cueGrip,cueReach,cueStroke} from './west-lawn-cue.ts'
import {lanes,ballRelease,cueRelease,type LawnLane} from './west-lawn-plan.ts'
import {ballRadius,discRadius,jackRadius,LawnEnd,type Piece,type Target} from './west-lawn-rules.ts'

let source:Object3D|undefined
export function lawnPartner(model:Object3D){source=model}

const cueHeight=.021
const halfTurn=Math.PI
const delivery=(t:number)=>.42+.153*smooth(0,.41,t)
export function stance(game:LawnEnd,team:number){
  const [x,z]=game.bocce?[.238,delivery(ballRelease)]:[cueGrip,cueReach]
  return {u:(team?1:-1)*(game.bocce?.489:.393)+x,v:game.release-z}
}

function pieceSet(l:LawnLane){
  const group=new Group()
  group.name=(l.kind==='bocce'?'Bocce ':'Shuffleboard ')+l.id
  group.position.set(l.x,l.y,l.z)
  const ball=l.kind==='bocce'
  const geo=ball?new SphereGeometry(ballRadius,18,12):new CylinderGeometry(discRadius*.967,discRadius,cueHeight*2,24)
  const small=new SphereGeometry(jackRadius,14,10)
  const materials=[ball?0xce2528:0xf8c92f,0x292830,0xfffcf1].map(color=>new MeshStandardMaterial({color,roughness:.428}))
  const pieces=Array.from({length:9},(_,i)=>{
    const m=new Mesh(i===8?small:geo,materials[i===8?2:i%2])
    m.name=i===8?'Pallino':(ball?'Bocce ball ':'Disc ')+(i+1)
    m.castShadow=true;m.receiveShadow=true
    group.add(m)
    return m
  })
  const sight=new Mesh(new RingGeometry(.088,.122,28),new MeshStandardMaterial({color:0xffdc4a,emissive:0xc77a00}))
  sight.name='Aim'
  sight.rotation.x=-halfTurn*.5
  group.add(sight)
  function show(i:number,q:Piece){
    const m=pieces[i]
    m.visible=!q.out
    m.position.set(q.x,ball?q.r:cueHeight,q.z-l.d/2)
    if(ball)m.rotation.set(q.rollingX,0,q.rollingZ)
  }
  return {group,pieces,sight,show}
}

type Pending={time:number,team:number,target:Target}
export function lawnGames(site:CampusProps){
  let partner:Person|undefined
  const hands=new Gestures()
  let active:LawnLane|undefined
  for(const lane of lanes){
    const game=new LawnEnd(lane),view=new LawnView(lane),ball=game.bocce,hold=ball?ballRelease:cueRelease
    const motion=ball?'curl':'shuffle'
    const player=stance(game,0),rival=stance(game,1)
    let side=0,preview=0,turn=0
    let shot:Pending|undefined,model:ReturnType<typeof pieceSet>|undefined
    let note:PlayNote|undefined,aim=game.target
    function reset(){
      if(active===lane){active=undefined;if(partner)partner.group.visible=false}
      game.reset();side=0;turn=0;preview=0;shot=undefined;note=undefined
      if(model)model.group.visible=false
    }
    for(const end of [1,-1]){
      const [x,z]=lane.point(player.u,player.v,end)
      const a=lane.a+(end>0?0:halfTurn)
      const start=words(ball?'west-lawn-game.action.roll-a-bocce-ball':'west-lawn-game.action.play-shuffleboard')
      const q=site.interact(x,lane.y,z,start,sound=>{
        const first=game.complete||!side
        if(first){game.reset();side=end}
        view.start(x,z,side,first)
        active=lane;note=sound;preview=0
        shot={time:0,team:0,target:aim}
      },1.838,motion,a)
      q.repeat=true
      q.lawn={view,
        ready:()=>!shot&&!game.rolling&&(!side||end===side||game.complete),
        target:(yaw,pitch)=>{
          turn=end
          aim=game.aim(wrap(yaw-a-halfTurn),pitch)
          preview=.122
          const [a0,b0]=game.score()
          if(game.complete)return ref('west-lawn-game.action.replay',{result:a0===b0?'draw':a0>b0?'won':'lost',own:a0,rival:b0})
          return game.shots?ref('west-lawn-game.action.turn',{game:ball?'bocce':'shuffleboard',turn:Math.floor(game.shots/2)+1,own:a0,rival:b0}):start
        }
      }
    }
    site.animate((dt,p)=>{
      if(!side&&preview<=0)return
      preview-=dt
      const visible=active===lane&&!!side
      if(side&&!visible||Math.hypot(p.x-lane.x,p.z-lane.z)>lane.d*.5+8.4){reset();return}
      if(!model){
        model=pieceSet(lane)
        site.group.add(model.group)
      }
      const {group,pieces,sight,show}=model
      group.visible=visible||preview>0
      if(!group.visible)return
      const dir=side||turn,a=lane.a+(dir>0?0:halfTurn)
      group.rotation.y=a
      sight.visible=preview>0&&!game.rolling&&!shot
      sight.position.set(aim.x,.017,aim.z-lane.d*.5)
      for(const m of pieces)m.visible=false
      let step=dt
      if(shot)shot.time+=dt
      if(shot&&shot.team===game.team&&shot.time>=hold){
        step=Math.min(dt,shot.time-hold)
        game.send(shot.target)
        note?.(ball?154:478,.055,.087,0)
      }
      if(game.rolling){
        const impact=game.advance(step)
        if(impact>.104)note?.(ball?433:698,.041+Math.min(.059,impact*.009),.066,0)
        if(!game.rolling){
          const [red,black]=game.score()
          if(game.team)shot={time:-.612,team:1,target:game.opponent()}
          else{
            shot=undefined
            if(game.complete){
              note?.(red>=black?523:349,.093,.274,0)
              note?.(red>black?784:294,.087,.337,.166)
            }
          }
        }
      }
      view.track(game,step,sight.visible?aim:undefined)
      for(const [i,item] of game.pieces.entries())show(item.side<0?8:ball?i-1:i,item)
      if(ball&&game.rolling&&shot){
        const air=shot.time-hold
        pieces[game.shots-1].position.y+=Math.max(0,.04-4.905*air*air)
      }
      if(!game.complete&&!game.rolling&&(shot||preview>0)){
        const m=pieces[game.shots]
        const t=Math.max(0,shot?.time||0)
        m.visible=true
        if(ball){
          const z=game.release-delivery(hold)+delivery(t)
          m.position.set(game.offset,ballRadius+.04*smooth(.089,.212,t),z-lane.d*.5)
        }else m.position.set(game.offset,cueHeight,player.v+cueStroke(Math.max(.32,t)).disc-lane.d*.5)
      }
      if(!source||!visible)return
      if(!partner){
        partner=new Person(source,6)
        partner.group.name='Lawn player'
        site.group.add(partner.group)
      }
      partner.resident(['lawn',lane.id])
      const time=shot?.team?shot.time:-1
      const stride=smooth(-.592,-.018,time)*(1-smooth(.969,1.53,time))
      const [x,z]=lane.point(rival.u+.059*(1-stride),rival.v-.373*(1-stride),dir)
      partner.group.visible=Math.hypot(p.x-x,p.z-z)>.534
      partner.pose({x,y:lane.y,z,heading:a+halfTurn,grounded:true,moving:Math.sin(stride*Math.PI)*.437,running:0,
        land:0,vy:0,elapsed:p.elapsed,phase:stride*halfTurn*2},()=>lane.y)
      hands.pose(partner,time>0?motion:undefined,Math.max(time,0))
    })
  }
}
