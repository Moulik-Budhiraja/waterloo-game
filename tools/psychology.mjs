import {pasGrade,pasPoint,pasLocal,pasPlate,pasLower,pasUpper,pasBridge} from '../src/psychology-plan.ts'
import {smooth,clamp} from '../src/geo.ts'

export function psychologyMap(blocks,streets,areas){
  const b=blocks.find(b=>b.ref==='PAS')
  b.survey=b.p
  b.p=pasPlate(1).map(p=>pasPoint(...p))
  const xy=(u,v)=>pasPoint(u,v).map(c=>Math.round(c*100)/100)
  b.entries=[...pasLower,...pasUpper,pasBridge].map(([u,v])=>xy(u,v))
  const measured=[
    [-9.91,10.95,-10.03,11.56],[-9.89,13.84,-8.38,14.296],
    [22.62,32.76,21.994,32.902],[22.64,35.48,22.184,35.571],
    [47.92,20.21,47.906,20.216],[45.01,23.07,44.82,23.302],
    [-9.91,-33.7,...pasUpper[0]],[-58.76,-3.81,...pasBridge],[41.27,-23.62,39.356,-20.891]
  ]
  for(const w of streets)if(w.type==='steps'||w.type==='foot')w.p=w.p.map(p=>{
    const [u,v]=pasLocal(...p)
    const s=measured.find(([a,c])=>Math.abs(u-a)<.43&&Math.abs(v-c)<.43)
    return s?xy(s[2],s[3]):p
  })
  areas.push({type:'paved',surface:'concrete',surveyed:true,p:[[37.85,-20.9],[37.85,-26.4],[34.3,-30.1],[46.9,-39.4],[57.7,-39.4],[57.7,-20.9]].map(p=>xy(...p))})
  streets.push({type:'foot',surface:'concrete',w:1.448,p:[xy(-57.09,9.726),xy(-57.09,13.928)]})
}
// The raised courtyard is a roof terrace over the northeast wing. Carry
// the level paving up to the doorway, keeping the west path at street grade.
export function psychologyGrade(field,ix){
  for(let i=-54;i<=16;i++)for(let j=113;j<=192;j++){
    const [u,v]=pasLocal(2*i,2*j),k=ix(i,j)
    const approach=smooth(33,37.2,u)*smooth(62,56,u)*smooth(-45,-39,v)*smooth(-15,-18.95,v)
    const bay=smooth(10,16,v)*smooth(37,41,u)*smooth(55,50,u)*smooth(31,25,v)*smooth(72.2,69.6,u+v)
    const entry=smooth(19,22,u)*smooth(28,24,u)*smooth(40,36,v)*smooth(28,31,v)
    const y=field[k]
    const lower=Math.max(bay,entry)*clamp(.5+Math.abs(y-pasGrade),0,1)
    field[k]=y+approach*(6.134-y)+lower*(pasGrade-.054-y)
  }
}
