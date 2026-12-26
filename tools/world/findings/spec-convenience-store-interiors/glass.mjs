// Recheck the storefront geometry in tests/shops.test.mjs against the materials
// selected by Architecture.make, including both dedicated shop materials.
import {Architecture} from '../../../../src/buildings.ts'
import {MeshLambertMaterial} from 'three'
import {distSq} from '../../../../src/geo.ts'
import {plan,venues} from '../../../../tests/world.mjs'
import assert from 'node:assert/strict'

const architecture=new Architecture(plan,{walls:new MeshLambertMaterial(),poster:{sign(){}}})
const shops=venues.filter(l=>l.b.shop)
const materials=[architecture.glazing,architecture.displayGlass,architecture.shopGlass.material]
const misplaced=[], counts=[0,0,0]
let doors=0
for(const l of shops)for(const near of [true,false]){
  const {group}=architecture.make(l,near)
  const glazing=group.children.filter(mesh=>materials.includes(mesh.material))
  const projected=new Set()
  for(const mesh of glazing){
    counts[materials.indexOf(mesh.material)]++
    const p=mesh.geometry.attributes.position
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
      const outside=Math.sqrt(Math.min(...l.edges.map(e=>distSq(x,z,e.a,e.b))))
      if(y<l.b.base-.1||y>l.b.base+l.b.h+.12||outside>4.625)misplaced.push([l.b.shop,near,[x,y,z],outside])
      for(const d of l.doors){
        const e=l.edges[d.edge]
        if(distSq(x,z,e.a,e.b)<.026)projected.add(d)
      }
    }
  }
  if(near||glazing.length)for(const d of l.doors){
    doors++
    if(!projected.has(d))misplaced.push([l.b.shop,near,d.edge,'missing glazing'])
  }
  for(const mesh of group.children)mesh.geometry?.dispose()
}
console.log({shops:shops.length,counts,doors,errors:misplaced.length})
assert.deepEqual(misplaced.slice(0,10),[])
