import {Walker} from '../../physics.ts'
import {Life} from '../../life.ts'
import {Chase} from '../../camera.ts'
import type {ActionPoint} from '../../actions.ts'
import type {Context} from '../feature-modules/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import type {Point} from '../interaction-arbitration/geometry.ts'

const still={forward:0,right:0,jump:false,run:false}
// Someone already sitting at the counter who likes a quick game. They hold their
// stool through the furniture owner like anybody else, so nobody can sit on them.
export function seatPartner(ctx:Context,furniture:ReturnType<typeof setup>,q:ActionPoint,from:Point){
  const walker=new Walker(),life=new Life(),body=ctx.people.createBody(1,ctx.people.appearance(1,7).palette).identify('tabletop-minigames','partner')
  // A seat admits the player or a resident and nobody else.
  const actor=furniture.actor('resident',walker,life,body,new Chase())
  let gone=false
  function leave(){
    if(gone)return
    gone=true
    actor.cancel('left')
    body.group.removeFromParent();body.releaseRig()
  }
  walker.teleport(from.x,from.y,from.z,q.seat!+Math.PI)
  body.pose(walker,()=>from.y,true,'walk')
  if(!actor.begin(q)){leave();return}
  for(let i=0;i<8&&!gone;i++)actor.step(.1,still)
  if(life.seat?.point!==q){leave();return}
  return {
    walker,body,leave,
    // Their own seat owner says whether they still have it.
    get seated(){return !gone&&life.seat?.point===q&&!!actor.read()},
    step(dt:number){if(!gone)actor.step(dt,still)},
    draw(){
      if(gone)return
      body.pose(walker,()=>walker.y,true,'seated');actor.draw()
    }
  }
}
export type Partner=NonNullable<ReturnType<typeof seatPartner>>
