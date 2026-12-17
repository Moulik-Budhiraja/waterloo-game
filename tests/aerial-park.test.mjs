import assert from 'node:assert/strict'
import test from 'node:test'
import {createCanvas} from '@napi-rs/canvas'
import {paintPark} from '../src/aerial-park.ts'
import {fountain,lowerPool,upperPool,lakeCrossings} from '../src/park-lake-plan.ts'
import {parasols} from '../src/park-beaches.ts'
import {tennisCourts} from '../src/park-plan.ts'

test('the flight follows the walk on both shores and all six outdoor courts',()=>{
  const g=createCanvas(1800,1800).getContext('2d')
  g.scale(3,3);g.translate(-800,0)
  g.lineJoin=g.lineCap='round';paintPark(g)
  const pixel=([x,z])=>g.getImageData(Math.floor((x-800)*3),Math.floor(z*3),1,1).data
  for(const uv of [lowerPool,upperPool,...parasols]){
    const [r,,b,a]=pixel(fountain(...uv))
    assert.ok(a===255&&b>r,'missing water or parasol at '+uv)
  }
  for(const {p} of lakeCrossings)for(const q of p)assert.equal(pixel(q)[3],255)
  for(const {at} of tennisCourts)assert.equal(pixel(at(2,3))[3],255)
})
