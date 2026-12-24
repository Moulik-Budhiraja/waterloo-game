import {random} from '../../geo.ts'
import {throwNames,type Throw} from './feel.ts'
import type {Feel} from './resolve.ts'
import type {Kind} from './kinds.ts'
import type {Step} from './steps.ts'
import type {Launch,Support,Vec} from './pool.ts'

// What one footstep throws off the ground, and how. Sizes, lives and counts
// are in design/specs/ground-material-behaviour.md.
type Pair=readonly [number,number]
type Row=Readonly<{size:Pair,life:number,step:number,shape:number,puff?:boolean}>
// Cells of the shape texture in dust.ts.
export const shapes=Object.freeze({chip:0,blade:1,drop:2,puff:3})
const {chip,blade,drop,puff}=shapes
export const rows:Readonly<Record<Throw,Row>>=Object.freeze({
  dust:{size:[.15,.8],life:1.2,step:1,shape:puff,puff:true},
  grit:{size:[.008,.02],life:.7,step:4,shape:chip},
  sand:{size:[.004,.01],life:.5,step:6,shape:chip},
  clods:{size:[.01,.03],life:.7,step:5,shape:chip},
  blades:{size:[.01,.025],life:.6,step:1,shape:blade},
  drops:{size:[.006,.015],life:.27,step:6,shape:drop},
  // No foot raises mist. Its rate belongs to tyres.
  mist:{size:[.2,.9],life:.8,step:0,shape:puff,puff:true},
  slush:{size:[.01,.035],life:.6,step:6,shape:chip},
  powder:{size:[.006,.02],life:.6,step:5,shape:chip}
})
// Snow comes up on the toe as the foot leaves. The rest leaves on contact.
export const lifted:ReadonlySet<Throw>=new Set<Throw>(['powder'])
const hazy=.25,watery=.35,wind=.6
// A fleck of exactly the ground's colour cannot be seen against it. Loose
// stones show a clean face or a shaded one, fine dust is paler than the
// ground, and snow in the air catches a low sun that level snow does not. So
// each keeps the hue of the ground and moves in brightness.
const dark:Pair=[.4,.6],bright:Pair=[1.6,2.2],airy:Pair=[1.4,1.9],pale=2.4
const shades:Partial<Record<Throw,readonly Pair[]>>={clods:[dark],slush:[[.6,1.1]],powder:[airy]}
const walk:Pair=[.6,1.6],run:Pair=[1.2,3],up:Pair=[25*Math.PI/180,55*Math.PI/180]
// Half the angle behind the foot that specks spread over.
const fan=.6
// The drawn heel strikes this far ahead of the middle of the body, measured on
// the character walking and running. A landing has both feet under it.
const ahead=.28
// No stride is longer than this, in metres.
const reach=3

const linear=(hex:number):Vec=>[16,8,0].map(s=>{
  const c=(hex>>s&255)/255
  return c<=.04045?c/12.92:((c+.055)/1.055)**2.4
}) as unknown as Vec
// The mean colour the ground is painted with, from the ground shader's own
// textures and tints. The material library has no soil, lawn, sand or snow.
const paint={road:linear(0x736f6a),lawn:linear(0x607939),walk:linear(0xa6a398),pavers:linear(0xb5aca2),soil:linear(0x695d3e),
  pitch:linear(0x598d46),
  sand:linear(0xe2caa0),stones:linear(0x8b867c),planks:linear(0x957964),steel:linear(0x868b8c)}
const snow:Vec=[.89,.92,.96]
const byCode:Readonly<Record<number,Vec>>={1:paint.lawn,2:paint.soil,3:paint.walk,4:paint.pavers,5:paint.road,6:paint.stones,7:paint.pitch}
const byKind:Readonly<Record<Kind,Vec>>={asphalt:paint.road,concrete:paint.walk,pavers:paint.pavers,gravel:paint.road,stoneDust:paint.soil,
  dirt:paint.soil,mud:paint.soil,grass:paint.lawn,sand:paint.sand,wood:paint.planks,steel:paint.steel,ice:snow,snow,turf:paint.pitch,
  litter:paint.soil,tile:paint.walk,carpet:paint.walk,bed:paint.stones}
// What the ground is drawn as wins over what it is called: the gravel lots
// are painted as grey road. A kind that an item or a test names has no paint.
export function groundColour({kind,source,code}:Pick<Feel,'kind'|'source'|'code'>):Vec{
  return kind==='sand'||source==='forced'||source==='refined'||code===null?byKind[kind]:byCode[code]??byKind[kind]
}

export type Foot=Readonly<{feel:Feel,seed:number,run:number,landing:boolean,point:Step['point']
  // The way the player faces, as Walker.heading, and the height of the
  // support under the middle of the body.
  heading:number,support:Support,wind?:Pair}>

// Each kind of throw draws from its own seed, so one that fades out with the
// weather never changes the others.
export function toss(foot:Foot,names:readonly Throw[]):Launch[]{
  const {feel,seed,run:pace,landing,point,heading,support}=foot,out:Launch[]=[]
  const ground=groundColour(feel),damp=1-.4*feel.wetness
  const mix=([a,b]:Pair,t:number)=>a+(b-a)*t
  const lead=landing?[0,0]:[-ahead*Math.sin(heading),-ahead*Math.cos(heading)]
  for(const from of names){
    const amount=feel.throws[from]*rows[from].step
    if(!(amount>0))continue
    const row=rows[from],rng=random(seed^Math.imul(throwNames.indexOf(from)+1,0x5bd1e995))
    const wet=from==='drops'||from==='mist',colour=from==='powder'||from==='slush'?snow:ground
    const add=(cloud:boolean,size:Pair)=>{
      // A landing presses material out on every side, a step only behind.
      const angle=heading+(2*rng()-1)*(landing?Math.PI:fan),pitch=mix(up,rng())
      const speed=mix([mix([walk[0],run[0]],pace),mix([walk[1],run[1]],pace)],rng())*(cloud?.5:1)
      const back:Pair=[Math.sin(angle),Math.cos(angle)],flat=speed*Math.cos(pitch),side=(rng()-.5)*.08
      const x=point.x+lead[0]+.03*back[0]+side*back[1],z=point.z+lead[1]+.03*back[1]-side*back[0]
      const across=mix(size,rng()),tones=shades[from]??[dark,bright]
      const light=cloud?from==='powder'?airy[0]:pale:mix(tones[Math.floor(rng()*tones.length)],rng())
      // Nothing but snow in the sun is lighter than white.
      const shade=damp*(from==='powder'?light:Math.min(light,1/Math.max(...colour)))
      const y=support.at[1]+support.east*(x-support.at[0])+support.south*(z-support.at[2])
      out.push({from,lane:'feet',puff:cloud,at:[x,y+(cloud?0:across/2+.005),z],support,
        velocity:[flat*back[0],cloud?0:speed*Math.sin(pitch),flat*back[1]],
        size:cloud?size:[across,across],life:row.life,sky:wet,
        colour:colour.map(c=>c*shade) as unknown as Vec,opacity:wet?watery:cloud?hazy:1,
        shape:cloud?puff:row.shape,turn:2*Math.PI*rng(),wind:cloud&&foot.wind?[wind*foot.wind[0],wind*foot.wind[1]]:undefined})
    }
    for(let n=Math.floor(amount+rng());n>0;n--)add(!!row.puff,row.size)
    // Dry snow also hangs for a moment as one small cloud.
    if(from==='powder'&&rng()<feel.throws.powder)add(true,rows.dust.size)
  }
  return out
}

type World={
  launch(list:readonly Launch[]):void,held():boolean
  // How the player stands now, and the air at a point.
  stance():Readonly<{x:number,y:number,z:number,heading:number,grounded:boolean}>
  air(point:Step['point']):Pair|undefined
}
type Trail=Readonly<{step:Step,support:Support,heading:number}>
export function createFootThrows({launch,held,stance,air}:World){
  let snowy:Trail|undefined
  const onContact=throwNames.filter(n=>!lifted.has(n)),onLift=throwNames.filter(n=>lifted.has(n))
  function send({step:{feel,seed,run,landing,point},support,heading}:Trail,names:readonly Throw[]){
    if(!names.some(n=>feel.throws[n]>0))return
    const cloudy=names.some(n=>(rows[n].puff||n==='powder')&&feel.throws[n]>0)
    launch(toss({feel,seed,run,landing,point,heading,support,wind:cloudy?air(point):undefined},names))
  }
  function lift(){
    const old=snowy
    snowy=undefined
    if(old&&!held())send(old,onLift)
  }
  return {
    step(step:Step){
      const {x,y,z,heading}=stance(),n=step.feel.normal
      // The next step of a walk. Anything further off was a ride or a flight.
      if(snowy&&Math.hypot(snowy.support.at[0]-x,snowy.support.at[1]-y,snowy.support.at[2]-z)<reach)lift()
      snowy=undefined
      if(held())return
      const now={step,heading,support:{at:[x,y,z],east:n?-n.x/n.y:0,south:n?-n.z/n.y:0}} as const
      send(now,onContact)
      if(onLift.some(n=>step.feel.throws[n]>0))snowy=now
    },
    // A jump or a fall lifts the foot without a next step.
    update(){if(snowy&&!stance().grounded)lift()},
    // A place left without walking keeps its snow.
    forget(){snowy=undefined}
  }
}
