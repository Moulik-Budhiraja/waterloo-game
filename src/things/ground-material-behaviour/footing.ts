import type {MotionEvent,PlayerController} from '../player-controller/controller.ts'
import type {Contact,Feel} from './resolve.ts'

// What the ground under the player's feet does to their movement and to how
// far a step carries. Numbers: design/specs/ground-material-behaviour.md.
const owner='ground-material-behaviour'
// Read the ground again on every new part, and after this many metres or
// seconds on the same one, since one part can hold two kinds and weather moves.
// Ground that holds the player back is read more often, so it lets go at once.
const stride=.25,held=.1,wait=.5
// The run of the game's own gait. A cap at or above it caps nothing.
const run=5.8,none=1e3

type Controller=Pick<PlayerController,'session'|'generation'|'coating'|'coated'|'uncoat'|'onMotion'>
type World={at(contact:Contact):Feel,carried():boolean,contact():Pick<Contact,'room'|'body'>&{time:number}}

// Optional local coating boundaries inside one ground part.
export const footingBoundary=new WeakMap<Controller,(x:number,z:number)=>string>()
export function createFooting(controller:Controller,{at,carried,contact}:World){
  let key='',boundary='',response=1,cap=none,x=0,z=0,time=0,serial=0,active=false
  function drop(){
    key=''
    if(!active)return
    active=false
    controller.uncoat(owner)
  }
  function move({kind,after}:Pick<MotionEvent,'kind'|'after'>){
    if(kind!=='motion')return
    const on=after.history,[px,py,pz]=after.feet
    // The controller has already forgotten every coating in the air. A
    // moving floor is the vehicle's, not the ground it passes over.
    if(after.state!=='supported'||!on||after.floor?.transform||carried())return drop()
    const other=controller.coated?.owner
    if(other&&other!==owner)return drop()
    const here=contact(),now=[controller.generation,on.part,on.revision].join('/'),fresh=now!==key
    const next=footingBoundary.get(controller)?.(px,pz)??'',crossed=boundary!==next
    if(!fresh&&!crossed&&(px-x)**2+(pz-z)**2<(active?held:stride)**2&&here.time>=time&&here.time-time<wait)return
    const feel=at({x:px,y:py,z:pz,...here,moving:after.speed>.04})
    // The old part's coating ended with its contact.
    if(fresh){response=1;cap=none;active=false}
    key=now;boundary=next;x=px;z=pz;time=here.time
    const r=feel.response,limit=feel.cap!==null&&feel.cap<run?feel.cap:none
    if(r===1&&limit===none){
      if(active)controller.uncoat(owner)
      active=false;response=1;cap=none
      return
    }
    if(active&&!crossed&&Math.abs(r-response)<=.02&&Math.abs(limit-cap)<=.02*run)return
    const {part,revision}=on
    const sent=controller.coating({owner,token:'ground/'+ ++serial,session:controller.session,generation:controller.generation,step:after.step,
      id:'ground',part,revision,acceleration:r,traction:1,cap:limit})
    // A refusal is asked again at the next reading.
    if(sent.ok){active=true;response=r;cap=limit}
  }
  const off=controller.onMotion(move)
  return {stop(){off();drop()}}
}

// How far the last step carries, as a share of the usual reach. It belongs to
// the ground the player still stands on, so flight, water, a vehicle, a door
// or a new place ends it before the next step.
export function createCarry(place:()=>readonly unknown[],standing:()=>boolean){
  let heard:{share:number,place:readonly unknown[]}|undefined
  return {
    // A landing is heard before the controller commits the player to the
    // ground, so only a later reading asks whether they stand.
    step(feel:Pick<Feel,'loudness'>){heard={share:feel.loudness,place:place()}},
    share(){
      const now=place()
      if(heard&&(!standing()||heard.place.some((v,i)=>v!==now[i])))heard=undefined
      return heard?.share
    },
    stop(){heard=undefined}
  }
}
