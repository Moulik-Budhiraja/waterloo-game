import {Portable,stock,site,upward} from '../../../src/things/tabletop-and-bar-games-equipment/index.ts'
const check=(value,why)=>{if(!value)throw Error(why)}
export function trials(n,hz){
 const result=[],events=[]
 let kit,serial=0,glass=false
 function fresh(kind,state=stock('table',kind)){
  kit?.dispose()
  kit=new Portable(state,()=>!glass,()=>{},()=>0)
  kit.subscribe(e=>events.push(e))
  kit.advance(2)
  return kit.state
 }
 function advance(t){for(let i=0;i<Math.round(120*t);i++)kit.advance(1/120)}
 function act(key,action,options={},source='key',blocked=false){
  const r={actor:source==='resident'?'R':'P',key,source,serial:++serial,revision:kit.state.revision}
  check(kit.reserve(r),'reserve '+key)
  advance(.05);advance(.14);glass=blocked;advance(.01);glass=false
  if(blocked){advance(.2);check(events.at(-3).phase==='cancelled','glass');return}
  advance(.10);check(kit.drive(r.actor),'drive');advance(.25)
  const c={action,...options},receipt=kit.operate(r,c)
  advance(.2)
  return {r,c,receipt}
 }
 function snapshot(label){result.push({label,state:structuredClone(kit.state)})}
 if(n===1){
  let s=fresh('deck')
  check(new Set(s.pieces.map(p=>p.face)).size===52&&kit.read('P').grams===114,'stock')
  snapshot('deck')
  act('pack','euchre')
  act('card-8','deal',{target:[120,0,0]})
  check(s.order.length===23&&s.boxed.length===28&&kit.read('P').pieces[8].face===8&&kit.read('R').pieces[8].back,'privacy')
  snapshot('private')
  const {r,c,receipt}=act('card-8','flip')
  check(kit.read('R').pieces.filter(p=>p.face!==undefined).length===1&&events.filter(e=>e.phase==='flip').length===1,'flip')
  s=fresh('deck',s)
  check(kit.operate(r,c)===receipt&&s.revision===receipt&&s.pieces[8].visible,'replay')
  snapshot('exposed')
  s=fresh('deck');act('pack','shuffle')
  check(s.order[0]===1&&s.order.at(-1)===0&&s.cursor===51,'shuffle')
  s=fresh('deck');act('card-0','deal',{},'key',true)
  check(s.order.every((v,i)=>i===v)&&s.order.length===52,'blocked order')
  for(const source of ['touch','resident']){
   s=fresh('deck');act('card-0','deal',{target:[100,0,0]},source)
   check(s.order.length===51&&s.pieces[0].holder,'alternate input')
  }
 }else{
  for(const [kind,index,count,slot] of [['chess',16,32,41],['go',0,81,41],['trading',0,36,1],['party',0,29,1]]){
   const s=fresh(kind)
   act('lid','open')
   check(s.open,'lid')
   const p=s.pieces[index],target=site(kind,slot-1)
   act(p.key,'place',{target})
   check(p.slot===slot&&s.pieces.length===count,'place '+kind)
   snapshot(kind)
   if(kind==='chess'){
    check(!act('pawn-17','place',{target}).receipt&&p.slot===slot,'occupied')
    for(const dx of [7.5,7.6]){
     const point=site(kind,34);point[0]+=dx
     act(p.key,'place',{target:point})
     check(p.slot===(dx===7.5?35:0),'snap')
    }
   }
  }
  for(const x of [0,.65,'pair']){
   const s=fresh('dice');act('lid','open')
   const hits=[]
   kit.physics.on('impact',e=>{if(e.a.id.startsWith('die')&&e.b?.id.startsWith('die'))hits.push(e)})
   if(x==='pair'){
    // One release of a cupped pair through the shared throw path.
    const r={actor:'P',key:'die-0',source:'key',serial:++serial,revision:s.revision}
    check(kit.reserve(r),'pair');advance(.3);kit.drive('P');advance(.25)
    check(kit.operate(r,{action:'throw',target:[-.05,.9,0],velocity:[.5,0,0],spin:[0,0,6],pair:true}),'launch')
   }else act('die-0','throw',{target:[x,.9,0]})
   for(let i=0;i<30*hz&&s.pieces.some(p=>p.moving);i++)kit.advance(1/hz)
   const [a,b]=s.pieces
   check(!a.moving&&!b.moving,'sleep '+x+' '+JSON.stringify(s.pieces))
   if(x==='pair'){
    check(hits.length>=1&&Math.hypot(...a.position.map((v,i)=>v-b.position[i]))>=15.9,'pair contact')
    const saved=JSON.stringify(s.pieces)
    check(JSON.stringify(fresh('dice',JSON.parse(JSON.stringify(s))).pieces)===saved,'orientations')
   }else check(Math.abs(a.position[1]-(x?-760:0))<1.5&&upward(a.orientation)===1,'height')
   snapshot('dice-'+x)
  }
  const angle=11*Math.PI/360
  const q=[0,0,Math.sin(angle),Math.cos(angle)]
  const wedge=fresh('dice');act('lid','open')
  const pad=kit.physics.registerBody({id:'incline',owner:'fixture',mode:'static',position:[0,.82,0],orientation:q,
   parts:[{id:'top',shape:{kind:'box',half:[.1,.01,.1]}}]})
  check(pad.ok,'wedge support')
  act('die-0','throw',{target:[-.018*Math.sin(angle*2),.82+.018*Math.cos(angle*2),0],orientation:q})
  for(let i=0;i<30*hz&&wedge.pieces[0].moving;i++)kit.advance(1/hz)
  check(!wedge.pieces[0].moving&&upward(wedge.pieces[0].orientation)===null,'wedge')
  snapshot('wedge')
 }
 kit.dispose()
 return {result,events}
}
