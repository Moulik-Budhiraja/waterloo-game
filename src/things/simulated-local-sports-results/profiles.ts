import type {Ruleset,State,SportsRules} from '../sports-rules/index.ts'
import {pace,type Step} from '../sports-rules/model.ts'

export const owner='simulated-local-sports-results'
export const modelVersion=1
export const rating=(share=.5)=>50+40*(share-.5)
export function profiles(sports:SportsRules){
  const hockey=sports.rules('hockey-varsity')!,baseball=sports.rules('baseball-varsity')!
  const regular:Ruleset={...hockey,id:'ohl-varsity',periods:{...hockey.periods!,breaks:[1020000,1020000]},
    overtime:{ms:300000,skaters:3,target:1,once:true,rest:120000},shootoutGoal:true}
  const rows:Ruleset[]=[regular,{...regular,id:'ohl-playoff-varsity',overtime:{ms:1200000,target:1,rest:900000}},
    {...baseball,id:'cbl-varsity',innings:{count:9,runner:false}}]
  return rows.map(r=>sports.define(owner,r))
}

// A stopped clock already includes ordinary whistles in its 1.9 allowance.
// The match keeps its native milliseconds. Only the due times are stretched.
export function hockeyTimeline(base:State,steps:readonly Step[]){
  let prior=base,total=0
  return steps.map(({state})=>{
    const factor=prior.phase==='live'?pace:prior.phase==='break'||prior.shootout?1:0
    total+=(state.at-prior.at)*factor
    prior=state
    return Math.round(total)
  })
}
