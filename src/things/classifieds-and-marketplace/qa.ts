import type {Pt} from '../../geo.ts'
import type {Barrier} from '../../physics.ts'
import type {Context} from '../feature-modules/index.ts'
import {walletId,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Change} from '../inventory-and-ownership/rights.ts'
import type {Economy} from '../economy/thing.ts'
import type {arrange} from './arrange.ts'
import type {exchange} from './exchange.ts'
import {minute} from './market.ts'
import {place,street} from './place.ts'
import type {Classifieds} from './service.ts'
import type {Trips} from './trip.ts'

type Parts={service:Classifieds,trips:Trips,hands:ReturnType<typeof exchange>,town:ReturnType<typeof arrange>,
  inv:Inventory,money:Economy,now:()=>number}
/** Fixed scenes and faults for the proof driver. */
export function controls(ctx:Context,{service,trips,hands,town,inv,money,now}:Parts){
  const phys=ctx.physics
  let glass:Barrier|undefined
  function change(id:string,c:Omit<Change,'id'>,actor:string){
    const producer=JSON.parse(id)[0] as string
    const q={producer,serial:inv.serial(producer),actor,minute:Math.floor(now()/minute),expected:{},changes:[{...c,id}]}
    const plan=inv.preview(q)
    if(plan.status!=='valid')throw Error(plan.status==='refused'?plan.reason:plan.status)
    return inv.commit({...q,expected:plan.expected}).status
  }
  return {trips,
    /** The player stands on the first spot and the resident on the second. */
    meetAt(spots:[Pt,Pt],lot:number){trips.fix(place(phys,{lot,name:street(phys,...spots[0]),spots}))},
    from:trips.force,hold:trips.hold,buyer:town.force,
    purse(a:string,cents:number){
      if(a==='player')return ctx.city.state.money?.adjust?.(cents)
      return money.open({producer:'classifieds/wallet/'+a,serial:1,actor:'world',reason:'opening',place:'offsite',instant:now(),
        id:JSON.stringify([a,'cash',walletId(a)]),cents})
    },
    take:(id:string,actor='player',slot='right')=>change(id,{kind:'move',place:{actor,slot}},actor),
    seize:(id:string)=>change(id,{kind:'seize',case:'qa',place:{anchor:'police',offsite:true}},'police'),
    /** Fill the player's hand with something else. */
    occupy:(slot='right')=>inv.register('classifieds/qa/'+slot,1,{units:[{key:'mug',def:{kind:'mug',mass:300,size:[90,90,100],hands:1},
      owner:'player',place:{actor:'player',slot}}]}),
    /** A pane that can be seen through, across the middle of the handover. */
    glass(on:boolean,[a,b]:[Pt,Pt]){
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,d=Math.hypot(b[0]-a[0],b[1]-a[1]),u=-(b[1]-a[1])/d,v=(b[0]-a[0])/d,y=phys.plan.floor(x,z)
      // Reaching tests collide with every listed barrier, so an opened pane has to leave the grid.
      if(glass)for(const cell of phys.outdoor.grid.cells.values()){
        const i=cell.indexOf(glass)
        if(i>=0)cell.splice(i,1)
      }
      glass=on?phys.outdoor.line([x-u,z-v],[x+u,z+v],.01,y,y+2.2,false):undefined
    },
    sale(){
      const d=service.save(),x=d.deals?.at(-1),u=x&&inv.get(x.subject)
      const purse=(a:string)=>{const rows=money.wallet(a);return rows==='missing'?null:rows[0].cents/100}
      return {deal:x,posts:d.posts.map(p=>[p.id,p.state,p.revision]),bids:d.chats.flatMap(c=>c.lines.filter(l=>l.bid).map(l=>[c.id,l.from,l.bid!.price,l.bid!.state])),
        cash:ctx.city.state.data.cash,purses:x&&{[x.seller]:purse(x.seller),[x.buyer]:purse(x.buyer)},
        unit:u&&{id:u.id,owner:u.owner,holder:u.holder,place:u.place},view:hands.state(),gap:hands.gap(),trips:trips.states()}
    }}
}
