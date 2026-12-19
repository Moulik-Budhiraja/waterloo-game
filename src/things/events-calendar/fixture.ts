import {createResidents,type Residents} from '../resident-model/index.ts'
import type {Controls} from './operations.ts'
export function controlled(t:number,name:string,saved?:ReturnType<Residents['save']>){
  const roster=Array.from({length:12},(_,i)=>'staff-'+String(i+1).padStart(2,'0'))
  const ids=name==='attendance'?[...roster,'p0001','p0002']:roster
  const people=ids.map(id=>({id,name:id,household:'home-'+id,role:'adult',languages:['en'],duty:'between jobs',
    age:30,work:null,shift:null,appearance:{numeric:1}}))
  const households=people.map((p,i)=>({id:p.household,members:[p.id],incomeBand:1,home:i+1,vehicles:[]}))
  const registry=createResidents(Math.floor(t/60000),{people,households,edges:[],fleet:[]},saved)
  const controls:Controls={people:registry,roster,
    fleet:['trip1','trip2','trip3','trip4'],officers:['officer1','officer2','officer3','officer4'],
    graph:[{id:'king-frederick-water',from:'Frederick',to:'Water',minutes:5,stops:['King']},
      {id:'bypass',from:'Frederick',to:'Water',minutes:10}],
    candidates:Object.fromEntries(ids.map(id=>[id,{staff:roster.includes(id),interest:.5,affiliation:true,draw:id==='p0001'?.599:.600}]))}
  return {registry,controls}
}
