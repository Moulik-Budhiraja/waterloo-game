// A model screen alongside the registry, never a count of verified doorways.
// Supply the private draft root and write stdout outside source.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {venues,interior} from '../../../tests/world.mjs'
import {storeys} from '../../../src/room.ts'
import {frames,candidates,parent,hall,resolveDoor,surveyed} from '../../../src/things/room-plates/inventory.ts'
import {readRooms} from '../campus-room-registry/release.mjs'
import {parents} from '../campus-room-registry/import.mjs'

const draft=process.argv[2]
const {revision}=JSON.parse(readFileSync(join(draft,'release.json')))
const directory=await parents()
const index=readRooms(revision,draft,{test:true,parent:directory.release})
const coverage=index.coverage()
const buildings=index.report.buildings.map(b=>({
  parent:b.id,code:b.code,block:directory.buildings.find(d=>d.id===b.id).block,
  wings:b.parts.map(p=>p.block),gap:b.gap,levels:b.floors.map(f=>({
    sheet:f.key,game:f.playable,part:f.part,gap:f.gap,primary:f.primary,secondary:f.secondary,
    circulation:index.features(b.id,f.key).map(x=>x.id)
  }))
}))
const layouts=[],mounts=[]
for(const l of venues){
  const b=buildings.filter(b=>b.block===l.b.id||b.wings.includes(l.b.id))
  const owner=b.length===1?b[0]:null
  // Leave disagreements visible instead of manufacturing a code match.
  const model={block:l.b.id,ref:l.b.ref??null,parent:owner?.parent??null,levels:[]}
  layouts.push(model)
  if(!owner)continue
  const handle=index.open(owner.parent)
  try{
    for(const level of storeys(l)){
      const room=interior(l,level),entries=candidates.get(room)??[]
      const doors=handle.floor(level).flatMap(row=>row.doors.filter(d=>d.level===level&&d.verified)
        .map(d=>({id:d.id,number:row.number,room:row.id,side:d.side})))
      model.levels.push({level,sheets:owner.levels.filter(f=>f.game===level).map(f=>f.sheet),
        lifts:room.elevators.length,flights:room.stairs.length,entries,doors})
      if(!surveyed(room))continue
      assert.equal(owner.parent,parent)
      // Independently enumerate the two built label centres on each approach.
      const found=entries.filter(c=>c.role==='plate'&&c.text==='DC 1350')
      assert.equal(found.length,4)
      for(const c of found){
        const sign=Math.sign(Math.cos(c.yaw))
        const distance=Math.abs(c.z+59.578)-.172
        const frame=frames.filter(f=>f.d===sign&&Math.abs(distance-(f.outer?6.55:4.512))<.001)
        assert.equal(frame.length,1)
        const f=frame[0],row=resolveDoor(room,handle,f)
        assert.equal(row.id,hall)
        assert(doors.some(d=>d.room===hall&&d.id===f.door))
        mounts.push({id:f.id,door:f.door,opening:f.opening,side:f.side,number:row.number,room:row.id,
          parent:row.parent,level,source:row.evidence,support:f.support})
      }
    }
  }finally{handle.release()}
}
assert.deepEqual(mounts.map(m=>m.id).sort(),frames.map(f=>f.id).sort())
const levels=layouts.flatMap(l=>l.levels)
const counts=Object.fromEntries(['plate','label','divider'].map(role=>[role,levels.reduce((n,l)=>n+l.entries.filter(c=>c.role===role).length,0)]))
console.log(JSON.stringify({summary:{revision,complete:coverage.manifest.complete,buildings:buildings.length,
  sheets:buildings.reduce((n,r)=>n+r.levels.length,0),layouts:layouts.filter(l=>l.parent).length,modelLevels:levels.length,
  unjoined:layouts.filter(l=>!l.parent).length,counts,reviewed:mounts.length},mounts,buildings,layouts}))
