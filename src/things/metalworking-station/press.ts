import {materials,type Product} from '../crafting-system/catalogue.ts'
import {smoothWeight as ease} from '../character-animation/layers.ts'
import type {Instrument} from '../audio-system/index.ts'
import {base,both,type Profile} from '../held-props-and-grips/profiles.ts'

export const id='waterloo/pse/1/1401c/press',owner='metalworking-station',kind='hanger-plate'
export const tools=[{id:id+'/quill',capability:'drilling',level:2,powered:true,maxLength:1000,materials:['steel','spring-steel']}]
export const plate:Product={id:kind,name:'hanger plate',def:{kind,mass:90,size:[120,25,4],hands:1},
  use:'mount',effect:{on:'rack',field:'hooks',by:2},
  routes:['flat-bar','spring-steel'].map((key,i)=>{
    const m=materials.find(row=>row.id===key)!,[length_mm,width_mm,thickness_mm]=m.def.size
    return {id:i?'b':'a',name:m.name,verb:'Drill',discipline:'metal',difficulty:1,families:['steel-press'],loss:'s0',
      needs:[{capability:'drilling',level:2,covers:'s0',works:'s0'}],
      slots:[{id:'s0',name:m.name,source:m.sources.join(' or '),require:{...m.properties,mass_g:m.def.mass,length_mm,width_mm,thickness_mm}}]}
  })}
export const profile:Profile={...base,kind,mode:'book',centre:[.21,-.2,.3],
  parts:[{part:'plate',centre:[0,0,0],size:[.12,.004,.025]}],
  patches:both(s=>({part:'plate',point:[s*.051,0,0],normal:[0,1,0],tangent:[1,0,0],rotation:[0,0,0,1],
    shape:'pinch',pad:[.012,.004,.022],inferred:false}))}
export function motion(seconds:number){
  const pair=seconds%1.2,beat=seconds%.6
  return {lift:.08*(ease(beat/.35)-ease((beat-.35)/.15)),
    feed:.024*(ease((pair-1/6)*3)-ease((pair-1.1)/.1)),
    offset:.04-.08*ease((seconds-1.2)/.16),
    spray:ease((pair-.5)/.25)-ease((pair-.75)/.5)}
}
export function session({year,month,day,minute}:{year:number,month:number,day:number,minute:number}){
  const weekday=new Date(Date.UTC(year,month-1,day)).getUTCDay()
  return (weekday===2||weekday===4)&&minute>=660&&minute<840?year*10000+month*100+day:0
}
export function fit(product:{kind:string,quality:number,uses:number},socket:{key:string,precision?:boolean,clear:boolean}){
  if(product.kind!==kind||socket.key!=='rack')return 'profile'
  if(!product.uses)return 'worn'
  if(socket.precision&&product.quality<50)return 'grade'
  return socket.clear?'fit':'blocked'
}
// Motor and accents share one source. Re-entry after virtualization seeks to job time.
export const drill:Instrument=(ctx,dest,time,offset)=>{
  const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2.05),ctx.sampleRate),samples=b.getChannelData(0)
  for(let i=0;i<samples.length;i++){
    const t=i/b.sampleRate,w=2*Math.PI*t,phase=(t+.45)%.6
    samples[i]=Math.min(1,t/.005,(2.05-t)/.015)*(.68*Math.sin(640*w+.25*Math.sin(30*w))+.32*Math.exp(-28*phase)*Math.sin(1280*w))
  }
  const source=ctx.createBufferSource()
  source.buffer=b;source.connect(dest)
  const ended=new Promise<void>(resolve=>source.onended=()=>{source.disconnect();resolve()})
  source.start(time,Math.max(0,offset))
  return {ended,stop:()=>source.stop()}
}
