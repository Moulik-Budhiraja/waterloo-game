import {smooth,approach} from '../furniture-interactions/motion.ts'
import type {Design} from './catalogue.ts'

export type Load={id:string,x:number,z:number,w:number,d:number,grams:number,patch?:string,game?:'cards'|'mahjong'|'chess'|'tournament',seats?:string[],confirmed?:boolean}
export function grip(grams:number,size:number[],unstable=false){
 const length=Math.max(...size)
 const hands=grams<=5000&&length<=600?1:grams<=20000&&length<=1200?2:4
 return {hands,throwable:!unstable&&hands<=2&&grams<=8000&&length<=950}
}
export type Joint={progress:number,reverse:boolean,inverted:boolean}
export const fresh=():Joint=>({progress:0,reverse:false,inverted:false})
export function valid(j:Joint){
 return j&&Number.isFinite(j.progress)&&j.progress>=0&&j.progress<=400&&typeof j.reverse==='boolean'&&typeof j.inverted==='boolean'&&
  (j.inverted||j.progress===0)
}
export function use(m:Design,j=fresh()){
 const [w,h,d]=m.size,loads=new Map<string,Load>()
 let active=false,now=0,start=0,initial=0,broken=false,away=false,occupied=false,blocked=false
 const events:{name:string,at:number}[]=[]
 const emit=(name:string,at=now)=>events.push({name,at})
 const angle=()=>90*smooth(j.progress,400)
 const total=(patch?:string)=>[...loads.values()].reduce((a,b)=>a+(!patch||b.patch===patch?b.grams:0),0)
 const surface=()=>!!m.load&&!j.inverted&&!away&&!broken&&!active
 function claim(q:Load){
  if(!surface()||!q.id||loads.has(q.id)||![q.w,q.d,q.grams].every(v=>Number.isSafeInteger(v)&&v>0)||
   ![q.x,q.z].every(Number.isFinite)||!q.game&&!q.confirmed||total()+q.grams>m.load)return false
  const x=Math.abs(q.x)+q.w/2,z=Math.abs(q.z)+q.d/2
  if(m.name.endsWith('round')?Math.hypot(x,z)>w/2-20:x>w/2-20||z>d/2-20)return false
  if(q.game){
   const seats=q.seats??[]
   if(seats.length<2||new Set(seats).size!==seats.length||q.game==='mahjong'&&(w!==d||seats.length!==4))return false
  }else if(m.load===17000||m.load===12000||m.name==='folding'){
   const strip=d===1060?130:0
   if(q.patch==='study'){
    if(z>strip||total(q.patch)+q.grams>5000)return false
   }else{
    const col=Math.floor((q.x+w/2)/600)
    if(q.patch!==(q.z<0?'north':'south')+col||Math.abs(q.z)-q.d/2<strip||
     Math.floor((q.x+w/2-q.w/2)/600)!==col||q.x+w/2+q.w/2>(col+1)*600||total(q.patch)+q.grams>2000)return false
   }
  }
  for(const b of loads.values())if(Math.abs(q.x-b.x)*2<q.w+b.w&&Math.abs(q.z-b.z)*2<q.d+b.d||
    q.seats?.some(s=>b.seats?.includes(s)))return false
  loads.set(q.id,structuredClone(q));emit('grant');return true
 }
 const free=()=>!active&&!broken&&!away&&!occupied&&!loads.size&&!blocked
 function advance(ms:number){
  if(!Number.isFinite(ms)||ms<now)return
  now=ms
  if(!active)return
  const contact=start+approach(0)+150,travel=j.reverse?initial:400-initial
  if(ms<contact)return
  if(events.at(-1)?.name==='begin')emit('contact',contact)
  j.progress=initial+(j.reverse?-1:1)*Math.min(ms-contact,travel)
  if(ms>=contact+travel&&events.at(-1)?.name==='contact')emit('latch',contact+travel)
  if(ms>=contact+travel+150){active=false;emit('release',contact+travel+150)}
 }
 function interrupt(){if(active){active=false;emit('cancel')}}
 function support(ok:boolean){
  if(ok===!broken)return
  broken=!ok
  if(!ok){
   interrupt()
   for(const [k,l] of loads)if(l.game){loads.delete(k);emit('revoke')}else emit('fall')
  }
 }
 return {claim,release:(id:string)=>loads.delete(id),advance,interrupt,support,
  away:(v:boolean)=>away=v,occupied:(v:boolean)=>occupied=v,block:(v:boolean)=>blocked=v,
  invert(v:boolean){if(!free()||m.name!=='folding'||j.progress&&!v)return false;j.inverted=v;return true},
  fold(){if(!free()||!j.inverted||m.name!=='folding')return false
   if(j.progress===400||!j.progress)j.reverse=!!j.progress
   initial=j.progress;start=now;active=true;emit('begin');return true},
  inspect(){
   const packed=j.progress===400,size=packed?[800,57,800]:m.size
   return {joint:{...j},angle:angle(),active,size,grams:m.grams,surface:surface(),left:surface()?m.load-total():0,
    loads:[...loads.values()],events:[...events],lift:free()&&(!j.inverted||packed)?grip(m.grams,size,m.name.startsWith('glass')||m.name==='folding'&&!packed):null}
  }}
}

// The inverted mount mirrors X. Each tube sweeps a quarter disc in its
// hinge plane. Test the closest box corner in that quadrant, in mm.
export type Obstacle={x:number,y:number,z:number,w:number,h:number,d:number}
export function blocksFold(box:Obstacle){
 const {x,y,z,w,h,d}=box
 if(![x,y,z,w,h,d].every(Number.isFinite)||Math.min(w,h,d)<=0)return true
 if(Math.abs(x)<400+w/2&&Math.abs(z)<400+d/2&&y+h/2>0&&y-h/2<30)return true
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const dx=x+a*370,dz=z-b*370
  const side=a===b?Math.abs(dz)-d/2:Math.abs(dx)-w/2
  const u=a===b?dx*b:dz*a,r=a===b?w/2:d/2
  const v=y-45
  if(side>=12||u+r<=-12||v+h/2<=-12)continue
  if(Math.hypot(Math.max(0,u-r),Math.max(0,v-h/2))<717)return true
 }
 return false
}
