export const wearStates=Object.freeze(['clean','used','worn'] as const)
export type Wear=typeof wearStates[number]
export const recipes=[
 ['concrete','b1ada4',.80,1,7],['brick','9d5641',.76,.5,8],
 ['asphalt','484747',.86,1,10],['pavers','978e82',.78,1,6],
 ['glass','c2d8db',.11,.5,.5],['metals','c1c5c8',.33,.25,3],
 ['wood','996d45',.57,.5,5],['fabric','556474',.89,.128,9],
 ['plastics','536477',.41,.25,2],['vegetation','597541',.68,.25,6]
] as const
export const catalogue=Object.freeze(recipes.map(([family,hex,roughness,side,tilt],layer)=>Object.freeze({
 family,layer,hex,roughness,side,tilt,scale:Math.sin(tilt*Math.PI/180)*3,
 opacity:layer===4?.18:1,metalness:layer===5?1:0,wearStates,
 layout:layer===1?'half-bond':layer===3?'interlock':'plain',
 encoding:'sRGB + linear wear, linear XY/roughness/metalness',
 colour:Object.freeze([0,2,4].map(i=>((parseInt(hex.slice(i,i+2),16)/255+.055)/1.055)**2.4))
})))
export function describe(id:string){
 const r=catalogue.find(r=>r.family===id)
 if(!r)throw Error('Unknown finish '+id)
 return r
}
function bytes(h:number,text:string){
 // ASCII coordinates and IDs are already UTF-8 bytes. Let TextEncoder
 // handle the remaining suffix, including split or unpaired surrogates.
 for(let i=0;i<text.length;i++){
  const c=text.charCodeAt(i)
  if(c>127){
   for(const b of new TextEncoder().encode(text.slice(i)))h=Math.imul(h^b,16777619)
   break
  }
  h=Math.imul(h^c,16777619)
 }
 return h>>>0
}
export function hash(...ids:(string|number)[]){
 return bytes(2166136261,ids.join('\0'))
}
// One zero byte separates consecutive fields, including empty ones.
export function appendHash(h:number,id:string|number){
 return bytes(Math.imul(h,16777619),String(id))
}
export function bucket(n:number):Wear{return n<20?'clean':n<85?'used':'worn'}
