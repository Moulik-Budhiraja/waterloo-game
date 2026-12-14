import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {archive} from '../tools/survey/registration-3d.mjs'
import {align} from '../tools/survey/bundle.mjs'
import {earth} from '../tools/survey/photos/earth.mjs'
import {project} from '../tools/survey/pose.mjs'
import {Room} from '../src/room.ts'
import {buildInterior} from '../src/interiors.ts'
import {local} from '../src/geo.ts'
import {where,plan} from './world.mjs'

const rigs=JSON.parse(readFileSync(archive))
const capture=name=>align(rigs[name],earth.find(r=>r.tag===name)).poses

// Record corners of the actual atlas quads. This includes nested local
// transforms, graphics offsets, and the heights of both gallery levels.
function museum(){
  const marks=new Map()
  const layers=[]
  for(const n of [1,2]){
    const r=new Room(where('EIT'),plan,{poster:{sign(m,title,x,y,z,w,h,yaw){
      marks.set(title,[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>{
        const [a,c]=local(x,z,yaw,w*.5*i,0)
        return m.world(a,y+h*.5*j,c)
      }))
    }}},n)
    buildInterior(r)
    layers.push(r)
  }
  return {marks,layers}
}
function survey(camera,model,pixels,max){
  assert.equal(model.length,pixels.length)
  for(const [i,p]of model.entries()){
    const [a,b,depth]=project(camera,p),[u,v]=pixels[i]
    const error=Math.hypot(a-u,b-v)
    assert.ok(depth>0&&error<=max,'Landmark at '+[u,v]+' displaced '+error.toFixed(2)+' pixels')
  }
}

test('Gallery plaque, mural and tunnel case agree with the museum tour from three camera positions',()=>{
  const {marks}=museum()
  survey(capture('eitStairs')[1049065],marks.get('Quaternary'),[[395,160],[502,160],[518,623],[404,629]],10)
  survey(capture('eitCourt')[1061444],marks.get('Mastodon forest'),[[925,96],[1114,42],[1060,417],[902,313]],25)
  survey(capture('eitMine')[924841],marks.get('Ontario mining'),[[812,198],[891,151],[879,445],[804,382]],14)
})

test('The upper corners of the rusted ore cart are visible at the rim height in the return shot',()=>{
  const {layers:[r]}=museum()
  const vertices=[]
  const a=r.m.positions
  for(let i=0;i<a.length;i+=3){
    const x=a[i],h=a[i+1],z=a[i+2]
    if(x< -64.968&&x> -66.229&&z>107.804&&z<108.752&&Math.abs(h-1.171)<.001)vertices.push([x,h,z])
  }
  // Each corner belongs to two interior and two exterior faces. Ignore
  // the round trim vertices where only two faces meet.
  const counts=new Map()
  for(const p of vertices)counts.set(p.join(),(counts.get(p.join())||0)+1)
  const unique=[...counts].filter(([,n])=>n===4).map(([p])=>p.split(',').map(Number))
  unique.sort(([x,,z],[u,,v])=>x-u||z-v)
  survey(capture('eitLoad')[971254],unique,[[270,335],[87,528],[786,324],[1028,469]],22)
})
