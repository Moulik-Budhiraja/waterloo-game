import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {loadMask,checkMaskCopy} from './terrain-mask.mjs'
import {ground,phys,data} from './world.mjs'
import {insideWorld,distSq,inRing} from '../src/geo.ts'
import {Walker} from '../src/physics.ts'
import {inventory} from '../tools/world/findings/release-expanded-city-approaches/inventory.mjs'
import {links} from '../tools/world/findings/fix-release-expanded-city-approaches-1/links.mjs'

const rows=inventory()
const line=i=>links[i].slice(1)
const join=(a,b)=>[...line(a),...line(b).slice(1)]
// Each start is on a street, sidewalk, public path or existing parking lot.
// End at the outer end of the original apron, then walk to the closed wall.
const routes=[
  [779234407,line('erb')],
  [779234408,[[690.98,1094.61],[708.18,1084.36],[710.28,1084.36],[714.38,1081.83],[716.5,1083.38]]],
  [779234409,[[689.92,1092.83]]],
  [779234403,[[837.76,999.12]]],
  [779234412,line('beverley')],
  [775831540,[[840.07,973.86],[854.4,965.35]]],
  [775831541,[[849.21,939],[858.4,954.64],[860.94,953.15],[862.45,955.07]]],
  [760395759,join('cardill','cardillReturn')],
  [760395766,[[495.25,-1079.4],[509.19,-1087.31]]],
  [760395761,line('albert')],
  [1055860428,join('lane','garden').slice(0,-1)],
  [1055860430,join('mcdougall','rear')],
  [1055860436,join('south','woodland').slice(0,-1)],
  [1055860437,join('south','shed')],
  [1174907691,line('oldPost')],
  [1174907692,line('oldPostNorth')],
  [1174907701,line('pommelWest')],
  [1174907703,line('pommelEast')],
  [1176821716,[[-364.65,1223.81],...line('karenWest')]],
  [1176821721,line('karenEast')],
  [1176821746,[[-258.14,1276.78]]],
  [1183834458,line('coleridge')],
  [1183834474,[[-782.3,1045.23],[-769.76,1060.94]]]
]
test('routes retain the restored bays and start on the transport network',()=>{
  assert.equal(rows.filter(t=>t.type==='garage'&&routes.some(([id])=>id===t.id)).length,28)
  for(const [id,[[x,z]]] of routes){
    const linked=data.streets.some(s=>['road','foot','service'].includes(s.type)&&
      s.p.slice(1).some((b,i)=>distSq(x,z,s.p[i],b)<(s.w/2+.25)**2))
    assert.ok(linked||data.areas.some(a=>a.type==='parking'&&inRing(x,z,a.p)),'Detached start '+id)
  }
})
function paved(x,z){
  assert.ok([3,4,5,7].includes(ground.surface(x,z)),'Unpaved at '+[x,z])
}
for(const [id,start] of routes)for(const bay of rows.filter(t=>t.id===id&&t.type==='garage')){
  test('continuous approach and return '+id+' at '+bay.point,()=>{
    const [[x,z],[u,v]]=bay.path,d=Math.hypot(x-u,z-v)
    const route=[...start,[u,v],[x+.46*(u-x)/d,z+.46*(v-z)/d]]
    // Old Post sidewalk is west of the playable disc. Inspect the full
    // connection there, then replay from just inside the radial stop.
    if(id===1174907692&&!insideWorld(...route[0])){
      const [[a,b],[c,e]]=route
      for(let i=0;i<=100;i++){
        const X=a+(c-a)*i/100,Z=b+(e-b)*i/100
        paved(X,Z)
        assert.ok(!phys.blocked(X,ground.at(X,Z)+.14,Z,.3))
      }
      route.shift()
    }
    const w=new Walker(),[a,b]=route[0]
    assert.ok(insideWorld(a,b))
    w.teleport(a,phys.height(a,b),b,0)
    paved(a,b)
    for(const [X,Z] of [...route.slice(1),...route.slice(0,-1).reverse()]){
      const remaining=()=>Math.hypot(w.x-X,w.z-Z)
      const frames=Math.ceil(60*(remaining()/1.8+1))
      for(let i=0;i<frames&&remaining()>.055;i++){
        w.tick(1/60,{forward:1,right:0},Math.atan2(w.x-X,w.z-Z),phys)
        paved(w.x,w.z)
        assert.ok(w.grounded&&Math.abs(w.y-ground.at(w.x,w.z))<.015,'Ground contact '+[w.x,w.z])
      }
      assert.ok(remaining()<.06,'Stopped at '+[w.x,w.z]+' heading to '+[X,Z])
    }
    assert.ok(phys.blocked(x,ground.at(x,z)+.28,z,.24))
  })
}

test('garage mask pixels survive spaces, # and % in the directory name',t=>
  checkMaskCopy(t,new URL('../public/assets/land/2_4.png',import.meta.url)))

test('new paths are visible in the terrain masks through each bend',async()=>{
  const g=createCanvas(1540,1540).getContext('2d')
  let tile
  for(const [name,[,...points]] of Object.entries(links)){
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[u,v]=points[j]
      const steps=Math.ceil(Math.hypot(a-u,b-v)*12)
      for(let i=0;i<=steps;i++){
        const x=a+(u-a)*i/steps,z=b+(v-b)*i/steps
        const tx=Math.floor(x/256),tz=Math.floor(z/256),key=tx+'_'+tz
        if(tile!==key){
          const file=new URL('../public/assets/land/'+key+'.png',import.meta.url)
          g.drawImage(await loadMask(file),0,0)
          tile=key
        }
        const [r,green,blue]=g.getImageData(2+Math.floor((x-256*tx)*6),2+Math.floor((z-256*tz)*6),1,1).data
        assert.ok(r>208||green>202||blue>204,name+' mask gap '+[x,z])
        paved(x,z)
      }
    }
  }
})

test('Erb sidewalk stays concrete across the new driveway in both directions',()=>{
  const w=new Walker()
  const [a,b]=[680.71,1038.11],[u,v]=[693.67,1030.36]
  w.teleport(a,phys.height(a,b),b,0)
  for(const [x,z] of [[u,v],[a,b]]){
    for(let i=0;i<600&&Math.hypot(w.x-x,w.z-z)>.055;i++){
      w.tick(1/60,{forward:1,right:0},Math.atan2(w.x-x,w.z-z),phys)
      assert.equal(ground.surface(w.x,w.z),3)
      assert.ok(w.grounded)
    }
    assert.ok(Math.hypot(w.x-x,w.z-z)<.06)
  }
})
