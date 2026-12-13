import {local,midpoint,smooth} from '../src/geo.ts'
import {sandCourts,sandBeds} from '../src/west-volleyball-plan.ts'

export function sandMap(areas){
  for(const a of areas)if(a.sport==='beachvolleyball'){
    const [x,z]=midpoint(a.p)
    const court=sandCourts.find(c=>Math.hypot(c.centre[0]-x,c.centre[1]-z)<4.25)
    if(!court)continue
    if(court.index<2)a.p=sandBeds[court.index].p
    else{
      const {w,d,centre,yaw}=sandBeds[2]
      const index=court.index-2
      const p=(i,v)=>local(...centre,yaw,w*((i+index)/3-.5),v*d*.5)
      a.p=[p(0,-1),p(0,1),p(1,1),p(1,-1)]
    }
  }
}

export function sandGrade(field,ix){
  for(const {centre:[x,z],w,d,yaw,grade} of sandBeds){
    const r=Math.hypot(w,d)*.5+5.161
    for(let i=Math.floor((x-r)/2);i<=(x+r)/2;i++)for(let j=Math.floor((z-r)/2);j<=(z+r)/2;j++){
      const [u,v]=local(0,0,-yaw,i*2-x,j*2-z),k=ix(i,j)
      const edge=Math.max(Math.abs(u)-w*.5,Math.abs(v)-d*.5)
      field[k]+=(grade-field[k])*smooth(5.161,2.261,edge)
    }
  }
}

export function sandPaving(g,inside,{fill,colors}){
  for(const bed of sandBeds)if(inside(bed))fill(g,bed.p,null,colors.gravel)
}
