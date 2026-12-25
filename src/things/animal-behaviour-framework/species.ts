export type Species={
 id:string,horizontal:number,vertical:number,night:number,hearing:number,smell:number,base:number,
 walk:number,sprint:number,acceleration:number,refuge:readonly string[],active:'day'|'night'|'twilight',
 stands:readonly string[],warning:number,mass:number,harmless:readonly string[],prey:readonly string[],
 food:readonly string[],spacing:number,rush:number,direct:number,passing:number,damage:number,
 factors:Readonly<Record<string,number>>,length:number,height:number
}
function row(id:string,horizontal:number,night:number,hearing:number,smell:number,base:number,
 walk:number,sprint:number,acceleration:number,refuge:string,active:Species['active'],stands:string,
 warning:number,mass:number,length:number,height:number,food:string,spacing=1,rush=0,prey=''):Species{
 const words=(s:string)=>s?s.split(' '):[]
 return {id,horizontal,vertical:80,night,hearing,smell,base,walk,sprint,acceleration,refuge:words(refuge),
  active,stands:words(stands),warning,mass,length,height,food:words(food),spacing,rush,prey:words(prey),
  harmless:[id],direct:id==='goose'?3.6:1.2,passing:id==='goose'?2.5:.6,damage:mass<1?0:mass<10?5:20,factors:{}}
}
function check(r:Species){
 const key=(s:unknown)=>typeof s==='string'&&!!s.trim()
 const positive=(n:number)=>Number.isFinite(n)&&n>0
 const list=(v:readonly string[],choices?:string)=>Array.isArray(v)&&v.every(s=>key(s)&&(!choices||choices.split(' ').includes(s)))
 if(!key(r.id)||![r.mass,r.height,r.length,r.spacing,r.direct,r.passing,r.base,r.walk,r.sprint,r.acceleration].every(positive)||
  ![r.horizontal,r.vertical,r.night,r.hearing,r.smell,r.rush,r.warning,r.damage].every(n=>Number.isFinite(n)&&n>=0)||
  r.horizontal>180||r.vertical>90||r.night>1||r.walk>r.sprint||r.direct<r.passing||
  !['day','night','twilight'].includes(r.active)||!list(r.refuge,'air trunk water cover home burrow hollow')||
  !list(r.stands,'cornered nest young den owner')||!list(r.food)||!list(r.harmless)||!list(r.prey)||
  r.prey.some(s=>['adult','child','person','player','resident'].includes(s))||
  !r.factors||Object.getPrototypeOf(r.factors)!==Object.prototype||
  Object.entries(r.factors).some(([k,v])=>!key(k)||!positive(v)))throw Error('Invalid species '+r.id)
 const copy=structuredClone(r)
 for(const v of Object.values(copy))if(typeof v==='object')Object.freeze(v)
 return Object.freeze(copy)
}
export const starters=Object.freeze([
 row('squirrel',150,0,1.5,5,6,1,6,20,'trunk','day','',0,.55,.25,.2,'nuts fruit'),
 row('chipmunk',150,0,1.5,5,4,.8,5,20,'burrow','day','',0,.1,.16,.12,'nuts seed'),
 row('rabbit',170,.4,2,15,7,.8,9,14,'cover burrow','twilight','',0,1.4,.42,.39,'grass'),
 row('groundhog',140,0,1.2,10,12,.6,4,8,'burrow','day','cornered',2,4,.55,.43,'grass'),
 row('goose',140,.2,1,0,4,.9,4.5,6,'water air','day','nest young',10,5,.95,.9,'grass',1.2),
 row('duck',160,.2,1,0,4,.6,2.5,5,'water air','day','young',4,1.2,.55,.43,'grass seed'),
 row('songbird',160,0,1.2,0,7.8,.5,1,5,'air trunk','day','',0,.03,.16,.12,'seed insects',.3),
 row('pigeon',160,0,1,0,3,.7,2,5,'air','day','',0,.35,.32,.25,'seed',.4),
 row('raccoon',100,.6,1.5,25,6,.9,5,7,'trunk cover','night','cornered young',5,7,.65,.45,'fruit carrion'),
 row('coyote',120,.6,2,80,25,1.6,14,8,'cover','twilight','den cornered',15,15,1.1,.8,'meat carrion',2,18,'rabbit squirrel rat'),
 row('fox',120,.6,2,60,20,1.4,11,9,'cover burrow','twilight','den cornered',8,6,.85,.55,'meat carrion',1,15,'rabbit rat'),
 row('deer',155,.6,2,60,30,1.3,13,7,'cover','twilight','',0,75,1.7,1.6,'grass leaves',2),
 row('cat',100,.6,2,15,5,1.1,10,12,'cover trunk','twilight','cornered',2,4,.5,.36,'meat',1,8,'rat songbird'),
 row('dog',120,.4,1.8,40,.8,1.5,9,8,'home','day','owner',0,20,.95,.72,'meat'),
 row('rat',150,.4,1.8,10,3,.6,3,15,'cover burrow','night','cornered',.5,.25,.24,.15,'seed scraps',.3),
 row('hen',150,0,1,0,2,.5,3,6,'cover home','day','',0,2,.45,.42,'seed insects',.5)
].map(check))

export function catalogue(){
 const records=new Map(starters.map(r=>[r.id,[r]]))
 return {
  species:(id:string)=>records.get(id)?.at(-1),
  registerSpecies(record:Species){
   const r=check(record),stack=records.get(r.id)??[]
   stack.push(r);records.set(r.id,stack)
   return ()=>{
    const i=stack.indexOf(r)
    if(i<0)return
    stack.splice(i,1)
    if(!stack.length)records.delete(r.id)
   }
  }
 }
}
