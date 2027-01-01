import {picnicPlaces} from './things/sit-anywhere/site.ts'
import {action,caption} from './things/localized-text-system/controls.ts'
import type {LawnView} from './west-lawn-camera.ts'
import {Grid,local} from './geo.ts'
import type {Walker} from './physics.ts'
import type {ChickenBox} from './lazeez-food.ts'
export type PlayNote=(f:number,vol:number,duration:number,delay:number)=>void
export type Motion='deliver'|'drive'|'piano'|'curl'|'kick'|'throw'|'toss'|'swing'|'wave'|'rub'|'push'|'press'|'pool'|'foosball'|'slapshot'|'shuffle'
export type Product='coffee'|'meal'|'drink'|'snack'|'pizza'|'tea'|'burger'|'bowl'|'cone'|ChickenBox
export type Slide={
  duration:number,view:number,follow?:boolean,
  sample:(t:number)=>{x:number,y:number,z:number,heading:number,slope:number,stand:number}
}
// Centre and size of the object in metres. The positive Z axis of
// yaw points out of its face, toward the person looking at it. Positive
// pitch tilts the camera down onto e.g. a table exhibit.
export type Inspection={
  x:number,y:number,z:number,yaw:number,width:number,height:number,seconds?:number,pitch?:number,dismiss?:string,
  // An exposed point to interact with when the centre of the close-up is inside the object.
  aim?:{x:number,y:number,z:number}
}
export type ActionPoint={text?:import('./things/localized-text-system/index.ts').Reference,fetch?:boolean,racket?:boolean,route13?:boolean,clinic?:{contact?:(next:number)=>number|false,display:(n:number)=>void},till?:'biryani',book?:number,motion?:Motion,yaw?:number,x:number,y:number,z:number,radius:number,label:string,run?:(note:PlayNote,heading?:number)=>void,repeat?:boolean,seat?:number,product?:Product,
  available?:()=>boolean,
  validator?:import("./tap.ts").Validator,
  renisonLunch?:boolean,
  folding?:ReturnType<typeof import('./fold.ts').counter>,
  refill?:true,
  slide?:Slide,
  inspect?:Inspection,
  hotSauce?:boolean,
  lawn?:{view:LawnView,ready:()=>boolean,target:(yaw:number,pitch:number)=>import('./things/localized-text-system/index.ts').Reference},
  volley?:{table:{x:number,y:number,z:number},text?:()=>import('./things/localized-text-system/index.ts').Reference|undefined,hint:()=>string|undefined,offset:()=>number},
  left?:ActionPoint,right?:ActionPoint,
  aisle?:()=>{x:number,y:number,z:number,heading:number}}
export class Activity {
  points=new Grid<ActionPoint>(12)
  updates:((dt:number,p:Walker)=>void)[]=[]
  seat(x:number,y:number,z:number,yaw:number){
    const point:ActionPoint={x,y,z,radius:1.77,...action('interaction.action.sit'),seat:yaw}
    this.points.add(point,x,z,2.35)
    return point
  }
  serve(x:number,y:number,z:number,label:string|import('./things/localized-text-system/index.ts').Reference,product:Product|'refill'){
    const point:ActionPoint={x,y,z,...typeof label==='string'?{label}:caption(label),radius:2.47}
    if(product==='refill')point.refill=true
    else point.product=product
    this.points.add(point,x,z,2.47)
    return point
  }
  sauce(x:number,y:number,z:number){
    this.points.add({x,y,z,...action('interaction.action.sauce'),radius:1.456,hotSauce:true},x,z,1.456)
  }
  picnic(x:number,y:number,z:number,yaw:number){
    for(const s of [-1,1])for(const u of [-.45,.45]){
      const [X,Z]=local(x,z,yaw,u,s*.686)
      picnicPlaces.add(this.seat(X,y,Z,s>0?yaw+Math.PI:yaw))
    }
  }
  interact(x:number,y:number,z:number,label:string|import('./things/localized-text-system/index.ts').Reference,run:(note:PlayNote,heading?:number)=>void,radius=2.3,motion?:Motion,yaw?:number){
    const point:ActionPoint={x,y,z,...typeof label==='string'?{label}:caption(label),run,radius,motion,yaw}
    this.points.add(point,x,z,radius)
    return point
  }
  animate(fn:(dt:number,p:Walker)=>void){this.updates.push(fn)}
  tick(dt:number,p:Walker){for(const fn of this.updates)fn(dt,p)}
}
