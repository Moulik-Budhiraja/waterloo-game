import {materials,type Product} from '../crafting-system/catalogue.ts'
import {smoothWeight as ease} from '../character-animation/layers.ts'
import {base,both,type Profile} from '../held-props-and-grips/profiles.ts'
import {calendarBook,officesClosed,day,type Civil} from '../game-clock/calendar.ts'

export const id='waterloo/pse/1/1401c/press',owner='metalworking-station',kind='hanger-plate'
export const tools=[{id:id+'/quill',capability:'drilling',level:2,powered:true,maxLength:1000,materials:['steel','spring-steel']}]
export const plate:Product={id:kind,name:'hanger plate',def:{kind,mass:90,size:[120,25,4],hands:1},
  use:'mount',effect:{on:'rack',field:'hooks',by:2},
  routes:['flat-bar','spring-steel'].map((key,i)=>{
    const m=materials.find(row=>row.id===key)!,[length_mm,width_mm,thickness_mm]=m.def.size
    return {id:i?'b':'a',name:m.name,verb:'Drill',discipline:'metal',difficulty:1,families:['steel-press'],loss:'s0',
      needs:[{capability:'drilling',level:2,covers:'s0',works:'s0'}],
      slots:[{id:'s0',name:m.name,source:m.sources.join(' or ').replace(/^./,c=>c.toUpperCase()),require:{...m.properties,mass_g:m.def.mass,length_mm,width_mm,thickness_mm}}]}
  })}
// The plate lies along the open hand, palm up. The pad is where the cupped palm
// meets the plate's underside, 1.72 radians being level with the heel and fingers.
export const profile:Profile={...base,kind,mode:'bag',centre:[.25,-.27,.36],
  parts:[{part:'plate',centre:[0,0,0],size:[.12,.004,.025]}],
  patches:both(s=>({part:'plate',point:[0,-.002,0],normal:[0,-1,0],tangent:[1,0,0],rotation:[0,0,-s*Math.sin(.86),Math.cos(.86)],
    shape:'flat',pad:[-s*.0285,-.095,-.0075],inferred:false}))}
export function motion(seconds:number){
  const pair=seconds%1.2,beat=seconds%.6
  return {lift:.08*(ease(beat/.35)-ease((beat-.35)/.15)),
    feed:.024*(ease((pair-1/6)*3)-ease((pair-1.1)/.1)),
    offset:.04-.08*ease((seconds-1.2)/.16),
    spray:ease((pair-.5)/.25)-ease((pair-.75)/.5)}
}
// The live clock has no holidays, so the calendar is asked about its day.
const campus=calendarBook()
export function session(t:Pick<Civil,'dayOfWeek'|'year'|'month'|'day'|'minute'>){
  return (t.dayOfWeek===2||t.dayOfWeek===4)&&t.minute>=660&&t.minute<840&&
    !officesClosed(campus.record(Date.UTC(t.year,t.month-1,t.day)/day))?t.year*10000+t.month*100+t.day:0
}
export function fit(product:{kind:string,quality:number,uses:number},socket:{key:string,precision?:boolean,clear:boolean}){
  if(product.kind!==kind||socket.key!=='rack')return 'profile'
  if(!product.uses)return 'worn'
  if(socket.precision&&product.quality<50)return 'grade'
  return socket.clear?'fit':'blocked'
}
// One recording of a running press. Its time zero is the first peak, and each
// cutting pass lands just after its own contact. Peaks at 0.18 beside the press.
export const drill={asset:'pse-drill-press',revision:1,gain:.18/.324}
