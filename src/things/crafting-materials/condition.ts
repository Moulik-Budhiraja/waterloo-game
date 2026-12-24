import {check,integer,valid} from '../inventory-and-ownership/graph.ts'
import type {Condition} from './allocate.ts'

// The part of a unit's condition that travels with it. The inventory keeps one line of
// text per unit, so the edition it was issued under and its state are written there.
export type State=Pick<Condition,'state'|'contaminated'|'spoiled'|'charge'|'grade'>
const line=/^materials (\d+): (intact|broken|spent|retired), (clean|contaminated)(?:, (fresh|spoiled))?(?:, charge (\d+))?(?:, grade (.+))?$/

export function write(catalogue:number,{state,contaminated,spoiled,charge,grade}:State){
  integer(catalogue,1)
  if(charge!==undefined)check(integer(charge)<=100,'charge')
  if(grade!==undefined)check(valid(grade),'grade')
  const text='materials '+catalogue+': '+[state,contaminated?'contaminated':'clean',...(spoiled===undefined?[]:[spoiled?'spoiled':'fresh']),
    ...(charge===undefined?[]:['charge '+charge]),...(grade===undefined?[]:['grade '+grade])].join(', ')
  check(line.test(text),'state')
  return text
}
export function read(text?:string):{catalogue:number,state:State}|undefined{
  const m=text?.match(line)
  if(!m)return
  const [,catalogue,state,dirt,age,charge,grade]=m
  return {catalogue:Number(catalogue),state:{state:state as State['state'],contaminated:dirt==='contaminated',...(age?{spoiled:age==='spoiled'}:{}),
    ...(charge?{charge:Number(charge)}:{}),...(grade?{grade}:{})}}
}
