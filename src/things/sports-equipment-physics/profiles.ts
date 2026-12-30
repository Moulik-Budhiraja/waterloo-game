import type {Part,Vec} from '../physics-and-ragdoll/service.ts'

const rows={
  soccer:[.43,.11,.32,.72],basketball:[.62,.12,.52,.84],volleyball:[.27,.105,.44,.73],
  tennis:[.057,.0335,.55,.77],pickleball:[.024,.037,.65,.66],golf:[.0459,.021335,.25,.79],
  baseball:[.145,.0366,.35,.55],football:[.41,.085,.2,.62],puck:[.165,.0381,.5,.42],
  stone:[19.5,.145,.5,.12],disc:[.175,.137,.12,.34],shuttle:[.005,.033,.8,.28]
}
export type Kind=keyof typeof rows
export const kinds=Object.keys(rows) as Kind[]
export function profile(kind:Kind){
  const [mass,radius,drag,restitution]=rows[kind]
  return Object.freeze({kind,mass,radius,drag,restitution})
}
export type Profile=ReturnType<typeof profile>
const ring=(r:number,y:number,count=32)=>Array.from({length:count},(_,i):Vec=>{
  const a=i*2*Math.PI/count
  return [r*Math.cos(a),y,r*Math.sin(a)]
})
function hull(id:string,vertices:Vec[],share=1):Part{return {id,shape:{kind:'hull',vertices},share}}
export function parts({kind,radius:r}:Profile):Part[]{
  const cylinder=(h:number,share=1)=>hull('body',[...ring(r,h/2),...ring(r,-h/2)],share)
  switch(kind){
    case 'puck':return [cylinder(.0254)]
    case 'stone':return [cylinder(.115,.99),
      {id:'handle',shape:{kind:'box',half:[.06,.0125,.0125]},offset:[0,.1,0],share:.008},
      {id:'stem',shape:{kind:'box',half:[.0125,.015,.0125]},offset:[.0475,.0725,0],share:.002}]
    case 'disc':return [cylinder(.004,.4),...Array.from({length:32},(_,i)=>
      hull('rim'+i,[-.002,-.03].flatMap(y=>[r,r-.01].flatMap(rad=>{
        const v=ring(rad,y)
        return [v[i],v[(i+1)%32]]
      })),.6/32))]
    case 'football':{
      const vertices:Vec[]=[[0,0,-.14],[0,0,.14]]
      for(let i=1;i<16;i++){
        const a=Math.PI*i/16
        for(const [x,z,y] of ring(r*Math.sin(a),.14*Math.cos(a)))vertices.push([x,y,z])
      }
      return [hull('body',vertices)]
    }
    case 'shuttle':return [{id:'cork',shape:{kind:'sphere',radius:.013},share:.7},
      hull('skirt',[...ring(.013,0,16),...ring(r,.073,16)].map(([x,z,y])=>[x,y,z]),.3)]
    default:return [{id:'ball',shape:{kind:'sphere',radius:r}}]
  }
}
export const surfaces=['hard','wall','glass','wood','metal','concrete','synthetic','road','turf','clay','soil','sand','snow','ice','face','rim','shaft','boot','palm']
export const unit=(x:number)=>Number.isFinite(x)?Math.min(1,Math.max(0,x)):0
export function pair(p:Profile,s:string,wet=0,brush=0){
  const tool:Record<string,number>={face:.55,rim:.25,shaft:.25,boot:.5,palm:.35}
  if(Object.hasOwn(tool,s))return {friction:.45,restitution:tool[s]}
  if(s==='ice'){
    if(p.kind==='stone')return {friction:.01*(1-.25*unit(brush)),restitution:.02}
    if(p.kind==='puck')return {friction:.025,restitution:.31}
    return {friction:.06,restitution:.8*p.restitution}
  }
  const [scale,mu]=s==='turf'?[.63,.8]:s==='clay'||s==='soil'?[.8,.65]:
    s==='sand'||s==='snow'?[.1,1]:[1,.5]
  return {friction:mu*(1-.4*unit(wet)),restitution:p.restitution*scale*(1-.1*unit(wet))}
}
export function between(a:Profile,b:Profile){
  if(a.kind===b.kind){
    if(a.kind==='stone')return {friction:.06,restitution:.9}
    if(a.kind==='puck')return {friction:.12,restitution:.62}
  }
  return {friction:.35,restitution:Math.min(a.restitution,b.restitution)}
}
