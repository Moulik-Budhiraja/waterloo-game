import assert from 'node:assert/strict'
import test from 'node:test'
import {createCanvas} from '@napi-rs/canvas'
import {Color,Matrix4,Vector3} from 'three'
import {Aerial} from '../src/aerial.ts'
import {random} from '../src/geo.ts'
import {data,ground} from './world.mjs'

// Independent of the walking predicate so a lost exclusion fails here too.
const removed=[[148,126],[-250,-1132],[-250,-1140],[-252,-1150],[-254,-1158],
  [-256,-1166],[-258,-1180],[-260,-1190],[-262,-1206],[-268,-1232],
  [-270,-1244],[-262,-1248],[-271.92,-1252.08],
  [875.05,-800.91],[865.41,-797.38]]

test('long flights preserve the surveyed neighbours and omit cleared crowns and painted shadows',t=>{
  globalThis.document={createElement:()=>createCanvas(1,1)}
  t.after(()=>{delete globalThis.document})
  const flight=new Aerial(data,ground,false)
  const trees=flight.scene.children.find(o=>o.isInstancedMesh)
  const canvas=flight.scene.children.find(o=>o.material?.map).material.map.image
  const g=canvas.getContext('2d'),circles=[]
  const arc=g.arc,fill=g.fill
  let circle
  g.arc=function(...args){circle=args.slice(0,3);return arc.apply(this,args)}
  g.fill=function(...args){
    if(circle&&this.fillStyle==='#16243650')circles.push(circle)
    circle=undefined
    return fill.apply(this,args)
  }
  flight.paint(-260,-1190,180,180)

  // Replay the original full survey, including roof and leaf draws before the first tree.
  const rnd=random(312)
  for(const b of data.blocks)if(!b.city?.form&&b.city?.roof==null&&b.h>=10)rnd()
  for(let i=0;i<trees.geometry.attributes.position.count;i++)rnd()
  const count=data.trees.length-removed.length
  assert.equal(trees.count,count,'active crowns')
  assert.equal(circles.length,count,'painted shadows')
  const positions=new Set()
  let i=0
  for(const [x,z,h] of data.trees){
    const r=h*(.24+.15*rnd()),angle=6.28*rnd()
    const color=new Color(rnd()>.45?0x537540:0x627e46).multiplyScalar(.74+.5*rnd())
    if(removed.some(([u,v])=>x===u&&z===v))continue
    positions.add([x,z].join())
    const matrix=new Matrix4().makeRotationY(angle).scale(new Vector3(r,h*.38,r))
    matrix.setPosition(x,ground.at(x,z)+h*.63,z)
    assert.deepEqual(circles[i],[x-h*.29,z+h*.18,r],`shadow at ${x},${z}`)
    assert.deepEqual(trees.instanceMatrix.array.subarray(i*16,i*16+16),
      Float32Array.from(matrix.elements),`transform at ${x},${z}`)
    assert.deepEqual(trees.instanceColor.array.subarray(i*3,i*3+3),
      Float32Array.from(color.toArray()),`colour at ${x},${z}`)
    i++
  }
  assert.equal(i,count)
  for(const p of [[-262,-1196],[-266,-1224],[948.29,-829.26]])assert.ok(positions.has(p.join()))
})
