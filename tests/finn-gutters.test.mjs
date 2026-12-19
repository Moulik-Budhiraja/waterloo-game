import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {joinGutters} from '../tools/finn-gutters.mjs'
import {plan} from './world.mjs'

test('all mapped sector entrances match, including the lower Needles service door',()=>{
  const ids=[43250620,43250628,370204260,2146362000,2146362001]
  let count=0
  for(const id of ids){
    const l=plan.layouts.find(l=>l.b.id===id)
    const doors=[...l.doors,...l.outlets??[]]
    for(const [x,z] of l.b.entries){
      assert.ok(doors.some(d=>Math.hypot(x-d.x,z-d.z)<.001),[id,x,z].join())
      count++
    }
  }
  assert.equal(count,18)
})

test('Finn and Louis share identical mask borders before and after rebuilding padding',async()=>{
  const tiles=new Map(),n=1536
  for(const key of ['-2_-1','-1_-1','-2_0','-1_0']){
    const g=createCanvas(n+4,n+4).getContext('2d')
    g.drawImage(await loadImage('public/assets/land/'+key+'.png'),0,0)
    tiles.set(key,g)
  }
  const pixels=(ctx,x,y,w,h)=>Buffer.from(ctx.getImageData(x,y,w,h).data)
  const original=new Map()
  for(const [key,g] of tiles){
    const [i,j]=key.split('_').map(Number)
    const east=tiles.get((i+1)+'_'+j),south=tiles.get(i+'_'+(j+1))
    if(east)assert.ok(pixels(g,n,0,4,n+4).equals(pixels(east,0,0,4,n+4)),key+' east')
    if(south)assert.ok(pixels(g,0,n,n+4,4).equals(pixels(south,0,0,n+4,4)),key+' south')
    original.set(key,pixels(g,0,0,n+4,n+4))
  }
  for(const [key,g] of tiles){
    const [i,j]=key.split('_').map(Number)
    g.clearRect(i===-2?n+2:0,0,2,n+4)
    g.clearRect(0,j===-1?n+2:0,n+4,2)
  }
  joinGutters(tiles,n)
  for(const [key,g] of tiles)assert.ok(pixels(g,0,0,n+4,n+4).equals(original.get(key)),key)
})
