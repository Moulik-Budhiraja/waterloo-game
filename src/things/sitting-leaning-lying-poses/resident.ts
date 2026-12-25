import {createActions,keyOf} from '../smart-object-actions/index.ts'
import {createResidents} from '../resident-model/index.ts'
import {acceptPhysics,requestPhysics} from '../character-animation/transfer.ts'
import type {Body} from '../character-animation/rig.ts'

export function resident(body:Body,mode:string,sample:(ms:number,phase:string)=>boolean){
  const origin={x:17.65,y:5.6905,z:66.70,yaw:2.45}
  const query={actor:'a',level:0,radius:1,origin,access:true,route:()=>.36}
  const row={id:1,revision:1,part:'seat',level:0,tags:[],verbs:['court/use'],
    slots:[{id:'seat',frame:origin,approaches:{front:origin},exits:[origin],clearance:.3,resources:[]}]}
  const key=keyOf('court',row)
  const town={people:[{id:'a',name:'a',age:25,household:'home',languages:['en'],role:'visitor',duty:'visitor',work:null,shift:null,appearance:{numeric:38}}],
    households:[{id:'home',members:['a'],incomeBand:0,vehicles:[],offMap:true}],edges:[],fleet:[]}
  const residents=createResidents(720,town)
  const events:[string,number][]=[]
  function setup(revision:number){
    const s=createActions(id=>!!residents.get(id),residents)
    s.place('court',[row])
    if(revision!==1)s.replace(key,1,{...row,revision})
    s.define('court',[{id:'court/use',stay:[2000,2000],permit:()=>true,
      entry:{ms:450,markers:{contact:250}},loop:{ms:4000,markers:{}},exit:{ms:350,markers:{unload:150}}}])
    s.bind(key,revision,{ready:()=>true,clear:()=>true})
    s.subscribe({},e=>events.push([e.phase,e.ms]))
    return s
  }
  let s=setup(1)
  const attach=()=>s.attach!('a',{sample:p=>sample(p.ms,p.phase),stop(){},controlled:()=>!!body.controlled})
  let detach=attach()
  const decision={producer:'court',serial:1,tick:0,query,choice:s.offers(query)[0]}
  const token=s.request(decision)
  let tick=0,competes=false,taken=false
  return {events,detach:()=>detach(),attach(){detach=attach()},
    reload(revision:number){
      const record=s.save()
      s.stop();s=setup(revision);detach=attach()
      s.restore(record)
      const run=s.save().runs[0]
      return {free:s.free(key,['seat']),remaining:run&&run.since+run.offer.stay-record.time}
    },step(t:number){
    if(t===50&&s.request(decision)!==token)throw Error('repeat grant')
    if(t===Number(mode)&&t>0)s.cancel(token,'cancel',t)
    s.dispatch(++tick,t)
    if(mode==='physics'&&t===400){
      const handle={id:'handoff'},frame=requestPhysics(body,handle,.4)
      if(!frame||!acceptPhysics(handle,frame))throw Error('handoff')
      taken=true;s.cancel(token,'physics',t)
    }
    if(mode==='reserve'+t){
      const release=s.occupy(key,['seat'],'other','competitor')
      competes=!!release;release?.()
    }
    return {events,competes,taken}
  },dispose(){s.stop();residents.stop()}}
}
