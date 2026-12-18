// Independently check the platform, excluding the transparent (non-casting) glass.
import {Batch} from '../../../../src/mesh.ts'
import {platforms} from '../../../../src/rail-line.ts'
import {station} from '../../../../src/stations.ts'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const records=JSON.parse(readFileSync(process.argv[2],'utf8'))
const s=platforms[0],batch=new Batch()
station(null,{poster:{sign(){}}},s,batch)
const structure=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
const island=records.filter(r=>r.label.startsWith('island-'))
assert.equal(island.length,2)
for(const {label,track,east,up,south,metres,samples} of island){
  assert.equal(metres,0)
  const sun=new Vector3(east,up,south).normalize()
  let hits=0,high=0,agree=0,n=0
  for(let i=0;i<track.length;i+=4){
    const [x,y,z]=track[i],start=new Vector3(x,y+.025,z)
    const [hit]=new Raycaster(start,sun,.01,12).intersectObject(structure)
    n++
    if(hit){
      hits++
      if(hit.point.y-y>2.6)high++
      if(samples[i][3])agree++
    }
  }
  console.log(label,{n,hits,high,agree})
  if(label.endsWith("-600"))assert.ok(hits>35&&high>3&&agree>20)
  else assert.ok(hits<5)
}
const at=label=>records.find(r=>r.label===label)
const morning=at('davis-7-510'),noon=at('davis-7-810')
assert.ok(morning.metres>6&&noon.metres<.5&&noon.other<1)
assert.ok(morning.individual.apple>2&&morning.individual.pine>3)
assert.ok(at('davis-7-1080').individual.spruce>4)
assert.ok(at('trail-7-600').metres<.5&&at('trail-7-1080').metres>5)
assert.ok(island[0].siteOnly>3&&island[1].siteOnly<1)
// Negative control. The rule "any shadow is tree shade" must fail here.
const noTreeShade=value=>assert.ok(value<.25,'false tree shade on platform')
assert.throws(()=>noTreeShade(island[0].metres+island[0].other),/false tree shade/)
noTreeShade(island[0].metres)
console.log('Platform false positive rejected, paired path checks passed')
