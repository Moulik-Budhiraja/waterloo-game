// Detached geometry probes against the installed solver. Nothing is published.
import assert from 'node:assert/strict'
import {existsSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {furniture} from '../../../../src/things/furniture-asset-contract/index.ts'
import {describe} from '../../../../src/things/furniture-interactions/support.ts'
const api=furniture(new AbortController().signal)
const legacy=describe(api,'sofa'),rotation=[0,0,0,1],pose={center:[0,0,0],rotation}
const metric=a=>a.map(n=>n/1000)
const box=(id,center,size)=>({id,center:metric(center),size:metric(size),rotation,type:'box',kind:'solid'})
function trial(def,gap,allow=true,side=100){
 const coffee=box('coffee',[0,210,410+gap+275],[1050,420,550])
 const end=box('end',[1085+side+275,225,0],[550,450,550])
 const r=api.fit(def,pose,{instance:'test',support:{pose,id:'floor',ancestors:[],gap:p=>p[1]},
  obstacles:[coffee,end],connected:true,required:['left','right','lie'],route:(_p,_k,dir)=>allow||dir==='entry'})
 return r.ok?'pass':r.blocking.join(',')||r.reasons.join(',')
}
const probe=structuredClone(legacy)
for(const s of probe.asset.sockets.filter(s=>s.id.endsWith('-in'))){
 s.size=[.7,2,.7];s.center=[s.center[0],1,.76]
}
probe.asset.sockets.push({...box('side',[1135,450,0],[100,900,820]),part:'frame'})
probe.data.installation.push('side')
const gaps=[449,450,594,595,699,700]
const rows=[legacy,probe].map(d=>gaps.map(g=>trial(d,g)))
console.log({gaps,rows,noExit:trial(probe,700,false),side99:trial(probe,700,true,99)})
assert.deepEqual(rows,[['coffee','coffee','coffee','pass','pass','pass'],['coffee','coffee','coffee','coffee','coffee','pass']])
assert.equal(trial(probe,700,false),'unavailable')
assert.equal(trial(probe,700,true,99),'end')
const item='sofas-and-armchairs'
console.log('consumers',load().filter(i=>i.deps.includes(item)).map(i=>i.id).sort())
console.log('missing', ['room-furnishing-generator','living-and-family-rooms-generator','lie-down-and-sleep',
 'tables-and-chairs-home','carry-heavy-objects','household-home-routines','building-occupancy-registry',
 'furniture-and-mattress-store-interiors','loose-change-and-coin-flips'].filter(k=>!existsSync('src/things/'+k+'/thing.ts')))
console.log('kit',readdirSync('public/assets/things/furniture-interactions').filter(f=>f.includes('sofa')))
