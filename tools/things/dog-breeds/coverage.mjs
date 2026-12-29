import assert from 'node:assert/strict'
import {resolve} from '../../../src/things/dog-breeds/profile.ts'

export function coverage(){
  const tickets=Array(43).fill(0),ages={puppy:0,adult:0,senior:0}
  const draw=draws=>resolve('proof',138,{draws})
  for(let type=0;type<1000;type++){
    const d=draw({type})
    tickets[d.row?d.row-1:d.known?39+d.parents[0].row:42]++
  }
  assert.deepEqual(tickets,[100,85,65,50,45,40,35,30,25,25,...Array(30).fill(7),45,45,200])
  for(let age=0;age<100;age++)ages[draw({age}).band]++
  assert.deepEqual(ages,{puppy:10,adult:75,senior:15})
  let pairs=0,shares=0
  for(let a=1;a<40;a++)for(let b=a+1;b<=40;b++){
    const ratios=new Set()
    for(let parts=1;parts<=9;parts++){
      const parents=[{row:a,parts:1},{row:b,parts}]
      const d=resolve('proof',138,{parents,months:48})
      assert.deepEqual(d.parents,parents)
      ratios.add(d.shapes[0].weight)
    }
    assert.equal(ratios.size,9)
    pairs++
    shares+=ratios.size
  }
  return {tickets,ages,pairs,shares}
}
