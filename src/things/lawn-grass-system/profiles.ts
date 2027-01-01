export const id='lawn-grass-system'
// Healthy, uncut July turf. Heights are in millimetres and densities count
// blades per horizontal square metre.
export const profiles={
  fine:{height:8,density:192,colour:'567841'},
  sport:{height:35,density:192,colour:'50763e'},
  lawn:{height:80,density:160,colour:'597541'},
  boulevard:{height:110,density:144,colour:'657941'},
  rough:{height:180,density:128,colour:'7a803e'}
} as const
export type Profile=keyof typeof profiles
export type Control={profile:Profile,height?:number,density?:number,colour?:string,cut?:number,bare?:number}
export type Season={vigour:number,stress:number}
export type Turf={profile:Profile,height:number,density:number,colour:number[],cut:number,bare:number,
  vigour:number,stress:number,shares:number[]}

// The one switch for dormant and dry turf in play. It is off because only one
// lawn is bound so far: brown among green neighbours and around a green pitch,
// it looks like a broken patch and not like winter. Milestone 3 turns it on,
// when every lawn changes together. Snow and wind never depend on it, and the
// trials check both settings.
export const seasonalLawns=false
const july:Season={vigour:1,stress:0}
export const inPlay=(season:Season,on:boolean=seasonalLawns):Season=>on?season:july
// Until then the bound lawn also wears the average colour of the painted
// lawns beside it, lawn.webp under its own broad mottling.
export const neighbour='5f7939'
export const stand=(on:boolean=seasonalLawns):Control=>on?{profile:'lawn'}:{profile:'lawn',colour:neighbour}

export const smooth=(u:number)=>{const t=Math.min(1,Math.max(0,u));return t*t*(3-2*t)}
export function linear(hex:string){
  if(!/^[0-9a-f]{6}$/i.test(hex))throw RangeError('Invalid turf colour '+hex)
  return [0,2,4].map(i=>{
    const c=parseInt(hex.slice(i,i+2),16)/255
    return c<=.04045?c/12.92:((c+.055)/1.055)**2.4
  })
}
export const dry=linear('aa945a'),dormant=linear('8c805f')
function within(value:number,limit:number,name:string){
  if(!Number.isFinite(value)||value<0||value>limit)throw RangeError('Invalid turf '+name+' '+value)
  return value
}
export function checked(c:Control):Control{
  if(!Object.hasOwn(profiles,c.profile))throw RangeError('Unknown turf profile '+c.profile)
  const {height=0,density=0,cut=0,bare=0,colour}=c
  within(height,300,'height');within(density,192,'density');within(cut,300,'cut');within(bare,1,'bare fraction')
  if(colour!==undefined)linear(colour)
  return {...c}
}
// Biology scales the owner's stand. A fresh cut then caps it, so a low
// sports field keeps its own height under a taller mower.
export function grown(control:Control,{vigour,stress}:Season):Turf{
  const base=profiles[control.profile],V=within(vigour,1,'vigour'),D=within(stress,1,'dry stress')
  const {height=base.height,density=base.density,colour=base.colour,cut=300,bare=0}=control
  const shares=[V*(1-D),V*D,1-V],green=linear(colour)
  return {profile:control.profile,cut,bare,vigour:V,stress:D,shares,
    height:Math.min(cut,height*(.6+.4*V-.2*V*D)),
    density:density*(.75+.25*V*(1-D))*(1-bare),
    colour:green.map((c,i)=>c*shares[0]+dry[i]*shares[1]+dormant[i]*shares[2])}
}
// The coating owner gives the cover. Nothing is left standing above .56.
export const exposed=(cover:number)=>1-smooth((cover-.08)/.48)
// Full relief to eight metres from the eye and none from twelve.
export const near=8,far=12
export const volume=(d:number)=>1-smooth((d-near)/(far-near))
// A slot is whole, absent or filtered to the remaining fraction.
export const coverage=(density:number,rank:number)=>Math.min(1,Math.max(0,density/16-rank))
export const tall=(turf:Pick<Turf,'height'|'cut'>,factor:number)=>Math.min(300,turf.cut,turf.height*factor)

// Until the calendar is installed, use its unshifted noon ramps and an
// ordinary fortnight of rain.
export function fallback(year:number,instant:number,water=20):Season{
  const noon=(month:number,day:number,utc=16)=>Date.UTC(year,month-1,day,utc)
  const ramp=(a:number,b:number)=>Math.min(1,Math.max(0,(instant-a)/(b-a)))
  const vigour=Math.min(ramp(noon(3,25),noon(5,1)),1-ramp(noon(10,20),noon(11,10,17)))
  const summer=Math.min(ramp(noon(6,1),noon(6,15)),1-ramp(noon(9,1),noon(9,15)))
  return {vigour,stress:summer*Math.min(1,Math.max(0,(20-water)/15))}
}
