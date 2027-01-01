import {BoxGeometry,Group,Matrix4 as M,Mesh,MeshBasicMaterial,Quaternion as Q,Vector3 as V,type Object3D} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {itemId,type Inventory,type View,type Change} from '../inventory-and-ownership/index.ts'
import type {Place as Custody} from '../inventory-and-ownership/graph.ts'
import {base,both,bounds,defaults,frame,point,rotation,transport,type Patch,type Point,type Profile,type Solid} from '../held-props-and-grips/profiles.ts'
import {space} from '../held-props-and-grips/impact.ts'
import type {Pickup,Source} from '../pick-up-and-hold/index.ts'
import {landing,obstructed} from '../pick-up-and-hold/carry.ts'
import {clearGround} from '../pick-up-and-hold/ground.ts'
import {choice,type Choice} from '../localized-text-system/city.ts'
import {ref} from '../localized-text-system/index.ts'
import {reflectedProps} from '../../vehicle-reflections.ts'
import {stocked} from './market.ts'

const part=(name:string,centre:Point,size:Point):Solid=>({part:name,centre,size})
// Over the top of a level tube or rail, with the fingers curling in from the front.
const over=(s:number,name:string,point:Point):Patch=>({part:name,point,shape:'bar',normal:[0,1,0],tangent:[1,0,0],inferred:true,
  pad:[-s*.036,-.084,-.012],rotation:new Q().setFromRotationMatrix(new M().makeBasis(new V(0,s,0),new V(0,0,1),new V(s,0,0))).toArray()})
/** Measured from goods.py, standing on y=0. */
export const profiles:Record<string,Profile>={
  'folding stool':{...base,kind:'folding stool',mode:'hockey',centre:[.34,-.50,.08],
    parts:[part('rail',[0,.289,0],[.15,.022,.018]),part('frame',[0,.127,0],[.45,.254,.1]),
      ...[-1,1].map(s=>part(s<0?'left':'right',[s*.149,.277,0],[.148,.046,.018]))],
    patches:both(s=>({...defaults[2].patches[s<0?'L':'R'],part:'rail',point:[0,.3,0]}))},
  'folded bike':{...base,kind:'folded bike',mode:'tray',minimum:2,centre:[0,-.34,.42],
    parts:[part('tube',[0,.585,0],[.568,.03,.03]),part('saddle',[.341,.58,0],[.218,.14,.14]),part('body',[0,.25,0],[.9,.5,.4])],
    patches:both(s=>over(s,'tube',[s*.16,.6,0]))},
  // Against the outer cover, with the arm hanging and the fingers pointing down.
  book:{...base,kind:'book',mode:'hockey',centre:[.30,-.50,.06],parts:[part('covers',[0,.12,0],[.18,.24,.035])],
    patches:both(s=>({part:'covers',point:[0,.19,-.0175],normal:[0,0,-1],tangent:[0,1,0],shape:'pinch',inferred:true,
      pad:[-s*.040,-.088,-.012],rotation:[0,s*Math.SQRT1_2,0,Math.SQRT1_2]}))}
}
const names:Record<string,'stool'|'bike'|'book'>={'folding stool':'stool','folded bike':'bike',book:'book'}
export const say=(verb:'pick-up'|'put-down'|'stow'|'take-out'|'in-hand'|'on-ground',u:Pick<View,'def'>)=>
  ref(`classifieds-and-marketplace.goods.${verb}`,{item:names[u.def.kind]})
export const pack={parent:itemId('city-property','pack'),slot:'main'}
type Spot=Extract<Custody,{xyz:unknown}>
type Row={item:Source,remove:()=>void,model?:Object3D}
const owner='classifieds-goods',actor='player',near=3,far=80
const unseen=new MeshBasicMaterial({visible:false})

/** The player's own goods from Classifieds, drawn in their hands or where they were put down. */
export function goods(ctx:Context,inv:Inventory,pickup:Pickup,minute:()=>number){
  const {scene,player:p,physics:phys,avatar,city,controls}=ctx,rows=new Map<string,Row>()
  let models:Map<string,Object3D>|undefined,loading=false,retry=0,serial=0
  const ground=(x:number,z:number,y:number,r:number)=>clearGround(ctx,x,z,y,r)
  const mine=(u:View|undefined)=>!!u&&stocked(JSON.parse(u.id)[0])&&u.def.kind in profiles&&(u.owner===actor||u.holder===actor)
  function load(){
    loading=true
    fetch('/assets/things/classifieds-and-marketplace/goods.glb',{signal:ctx.signal}).then(r=>r.arrayBuffer())
      .then(bytes=>new GLTFLoader().parseAsync(bytes,'')).then(({scene})=>{
        scene.traverse(o=>{o.castShadow=o.receiveShadow=true})
        models=new Map(scene.children.map(o=>[o.name,o]))
      }).catch(error=>{
        if(!ctx.signal.aborted)console.warn('Classifieds goods unavailable',error)
        retry=p.elapsed+2
      }).finally(()=>{loading=false})
  }
  function add(u:View){
    const profile=profiles[u.def.kind],root=new Group()
    root.name=owner+'/'+names[u.def.kind]
    // The crosshair finds the whole item, not only its thin tubes and spokes.
    for(const {centre,size} of profile.parts){
      const solid=new Mesh(new BoxGeometry(...size),unseen)
      solid.position.set(...centre);root.add(solid)
    }
    if('xyz' in u.place){root.position.set(...u.place.xyz);root.quaternion.fromArray(u.place.q)}
    root.visible=false
    scene.add(root);root.updateMatrixWorld(true);reflectedProps.add(root)
    const item:Source={id:u.id,generation:1,root,profile,promptText:say('pick-up',u),support:{top:bounds(profile,root.matrixWorld).min.y,kind:'ground'},
      revision:()=>1,available:()=>!!row.model,blocked:()=>false,arm:()=>false,ground,kept:true,beside:true}
    const row:Row={item,remove:pickup.register(owner,++serial,[item])}
    rows.set(u.id,row)
  }
  function drop(id:string,{item:{root},remove,model}:Row){
    remove();root.removeFromParent();rows.delete(id)
    for(const o of root.children)if(o!==model)(o as Mesh).geometry.dispose()
  }
  function sync(ids:Iterable<string>){
    for(const id of ids){
      const u=inv.get(id),row=rows.get(id)
      if(mine(u)?!row:row)row?drop(id,row):add(u!)
    }
  }
  sync([...inv.owned(actor),...inv.held(actor)].map(u=>u.id))
  ctx.onCleanup(inv.subscribe({},e=>sync(e.ids)))
  ctx.onCleanup(()=>{
    for(const [id,row] of rows)drop(id,row)
    for(const o of models?.values()??[])o.traverse(m=>{if(m instanceof Mesh){m.geometry.dispose();m.material.dispose()}})
  })
  // The ground under an item can be surveyed again between two visits.
  function seat({item}:Row){
    const {root,profile,support}=item,{x,z}=root.position
    if(Math.hypot(x-p.x,z-p.z)>near||!!phys.plan.at(x,z)!==!!phys.current||
      Math.abs(bounds(profile,root.matrixWorld).min.y-support.top)>.015)return
    const rise=phys.height(x,z)-support.top
    if(!(Math.abs(rise)>.015&&Math.abs(rise)<1.5))return
    root.position.y+=rise;root.updateMatrixWorld(true)
    item.support={...support,top:support.top+rise}
  }
  function move(u:View,change:Pick<Change,'kind'|'place'>){
    const request={actor,producer:owner,serial:inv.serial(owner),minute:minute(),expected:{},changes:[{id:u.id,holder:actor,...change}]}
    const plan=inv.preview(request),to=plan.status==='valid'&&plan.after[u.id]
    if(plan.status!=='valid'||!to||'actor' in to&&to.slot!=='right')return
    return ()=>inv.commit({...request,expected:plan.expected}).status==='committed'
  }
  function update(){
    if(!rows.size)return
    if(!models&&!loading&&p.elapsed>=retry)load()
    const here=space(ctx)
    for(const [id,row] of rows){
      const {place,grip}=inv.get(id)!,{root}=row.item
      if(!row.model&&models)root.add(row.model=models.get(names[inv.get(id)!.def.kind])!.clone())
      if('xyz' in place){
        root.visible=place.room==='exterior'&&!place.level?Math.hypot(place.xyz[0]-p.x,place.xyz[2]-p.z)<far:
          place.city===here.city&&place.room===here.room&&place.level===here.level
        if(root.visible)seat(row)
      }else root.visible=!!grip&&pickup.attach(id)
    }
  }
  /** What the phone offers, so an item can be put down without a keyboard. */
  function choices():Choice[]{
    const {support,hands}=controls.activity?.read()??{},list:Choice[]=[]
    if(support||city.life.seat||!p.grounded)return list
    const offer=(verb:'put-down'|'stow'|'take-out',u:View,run:()=>unknown)=>
      list.push(choice(say(verb,u),()=>{city.close();run()},{physical:true}))
    for(const u of inv.held(actor))if(rows.has(u.id)){
      const change=u.grip?move(u,{kind:'stow',place:pack}):hands?undefined:move(u,{kind:'hold'})
      if(u.grip&&pickup.held(actor)?.id===u.id)offer('put-down',u,()=>pickup.release())
      if(change)offer(u.grip?'stow':'take-out',u,change)
    }
    return list
  }
  city.goodsChoices=choices
  ctx.onCleanup(()=>{if(city.goodsChoices===choices)delete city.goodsChoices})
  const kind=(id:string)=>profiles[inv.get(id)?.def.kind??'']
  return {update,offer:pickup.offer.bind(pickup),
    /** Clear ground beside the player for something they are about to buy. */
    spot(id:string):Spot|undefined{
      const profile=kind(id),body=avatar.body
      const end=profile&&body&&p.grounded?landing(ctx,profile,transport(body,profile,'R'),()=>false,ground)?.end:undefined
      return end&&{...space(ctx),anchor:id,xyz:point(end).toArray(),q:rotation(end).toArray()}
    },
    /** Whether that ground is still clear and beside them. */
    clear(id:string,{xyz:[x,y,z],q}:Spot){
      const profile=kind(id),box=bounds(profile,frame(new V(x,y,z),new Q().fromArray(q))),size=bounds(profile,new M()).getSize(new V())
      return Math.hypot(x-p.x,z-p.z)<1.5&&!obstructed(ctx,box.expandByScalar(.004))&&ground(x,z,phys.height(x,z),Math.hypot(size.x,size.z)/2)
    },
    rows,sync}
}
