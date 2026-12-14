import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Box3} from 'three'
import {local} from '../src/geo.ts'
import {storeys} from '../src/levels.ts'
import {twoCores} from '../src/eng-two-stairs.ts'
import {earthWorld} from '../src/eng-east-plan.ts'
import {where,navigation,phys} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {approaches,actions} from './activity.mjs'
import {headroom} from '../tools/survey/clearance.mjs'
import {geometry,shell,sightlines} from '../tools/survey/sight.mjs'

const b=where('E2'),r=n=>floor(b,n)
const route=(ref,n,...pts)=>pts.map(p=>[...p,ref,n])
const P=(n,...args)=>route('PHY',n,...args)
const E=(n,...args)=>route('E2',n,...args)
const R=(n,...args)=>route('RCH',n,...args)
function both(path,start,setup){
  walk(path,start,setup)
  walk(path.slice().reverse(),start,setup)
}

test('All six exterior doors, the raised west stop and the ramp between the pools meet their paths',()=>{
  assert.equal(b.doors.length,6)
  for(const d of b.doors){
    for(const off of [-.144,0,.144]){
      const p=o=>r(1).toRoom(local(d.x,d.z,d.yaw,off,o))
      both([[...p(-1.197),'E2',1],p(2.657)],1,w=>w.outdoor=phys.outdoor)
    }
  }
  for(const z of [229.767,244.109])assert.ok(phys.wet(...earthWorld(61.783,z)))
  for(let x=56.494;x<65.66;x+=.338)for(const z of [233.161,234.318,235.451]){
    assert.ok(!phys.wet(...earthWorld(x,z)))
  }
  both(E(1,[66.361,234.318],[74.301,234.318]))
  both([...E(1,[6.975,214.854],[6.975,220.317]),...E(2,[5.235,220.317],[5.235,214.904])])
})

test('The main halls, open foyer and three branches of the Engineering 3 ramp stay connected',()=>{
  assert.deepEqual(storeys(b),[0,1,2,3])
  assert.deepEqual(headroom('E2').hits,[])
  for(const c of twoCores)for(let n=c.first??1;n<c.top;n++){
    const p=(j,v,n0=0)=>[...local(c.x,c.z,c.a,(c.w+c.well)*.5*c.s*j,v),'E2',n+n0]
    both([p(-1,.543),p(-1,-c.d-.523),p(1,-c.d-.523,1),p(1,.554,1)])
  }
  for(let n=1;n<=3;n++)both(E(n,[6.199,214.877],[25.32,214.877],[62,214.877],[92,214.877],[119.741,214.877]))
  both([...E(1,[69.38,229.445],[69.38,224.133]),...E(2,[67.693,224.133],[67.693,217.267],[68.57,217.224],[68.57,214.86])])
  both([...E(1,[69.38,219.394],[69.38,224.133]),...E(2,[67.693,224.133],[67.693,217.267])])
  both([...E(1,[75.461,182.42],[65.076,182.42],[65.076,178.484],[62.409,178.484],[62.409,173.87]),
    ...E(2,[62.409,164.029],[64.913,164.029],[64.913,184.32],[64.913,214.85])])
  both(E(2,[64.884,214.882],[64.884,180.76],[59.998,178.498],[59.998,164.09],[64.884,164.09],[64.884,170.656]))
  both(E(1,[75.461,182.42],[65.076,182.42],[65.076,214.82]))
  both(E(1,[72.597,214.876],[72.597,228.807],[70.39,231.56],[70.39,233.21],[73.267,234.051],
    [73.267,237.225],[73.799,238.89],[73.799,286.3],[73.109,292.946]))
  for(let n=2;n<=3;n++)both(E(n,[71.437,214.876],[71.437,245],[71.437,266.341],[69.418,266.471],[69.418,289.414],
    [71.12,289.414],[71.12,294.416],...(n===3?[[70.799,297.694],[71.379,303.281]]:[])))
})

test('The uphill Physics bridge and downhill Coutts stair return to the same corridor',()=>{
  both([...P(3,[-7.229,214.971],[-.531,214.971]),...E(3,[7.293,214.971],[16.173,214.971])])
  const tunnel=[...E(1,[10.271,215],[10.271,217.541],[8.75,217.802],[8.75,218.32]),
    ...E(0,[8.75,223.31],[9.25,224.31],[5.955,229.3],[5.955,239.27]),...R(2,[5.91,242.6])]
  walk(tunnel)
  walk(tunnel.slice().reverse().map(([x,z,...end])=>[...floor(where('RCH'),2).toRoom(r(0).world(x,z)),...end]))
  for(const n of [0,1]){
    const lift=r(n).elevators.find(e=>e.name==='Coutts passage')
    assert.deepEqual(lift.stops,[0,1])
    const nav=navigation(r(n))
    assert.equal(nav.component(r(n).toRoom([lift.x,lift.z]),.107),nav.main)
  }
})

// A physical traversal alone misses visible slivers from the floor above.
// Trace both shoulders and centre through each aperture against every floor.
function clear(ref,ranges){
  const l=where(ref),rooms=storeys(l).map(n=>floor(l,n))
  const all=[...rooms,...shell(rooms[0])]
  for(const [x,z,u,v,lo,hi] of ranges){
    const clip=new Box3().setFromPoints([new Vector3(x,lo,z),new Vector3(u,hi,v)]).expandByScalar(.249)
    const trace=geometry(all,clip),a=Math.atan2(z-v,u-x)
    for(let h=lo;h<hi;h+=.039)for(const offset of [-.217,0,.217]){
      const dx=Math.sin(a)*offset,dz=Math.cos(a)*offset
      const hit=trace(new Vector3(x+dx,h,z+dz),new Vector3(u+dx,h,v+dz),.003)
      assert.ok(!hit,[ref,hit?.triangle.level,hit?.p.toArray()].join(' '))
    }
  }
}

test('No solid face crosses the upper vestibule, courtyard, or either end of the tunnel',()=>{
  clear('E2',[[3.3,222.856,7.1,222.856,3.811,6.267],[60,234.318,74.84,234.318,2.198,4.187],
    [6,237.8,6,229.8,1.575,3.05],[8.771,223.997,8.771,225.481,.799,2.91],[5.944,239.035,5.94,242.682,1.641,3.822]])
  clear('RCH',[[-.503,-21.413,-.503,-17.841,1.59,3.741]])
})

test('Both lecture rooms, Undergraduate Office and ramp vending machines are usable',()=>{
  const screens=sightlines('E2')
  assert.deepEqual(screens.map(s=>[s.owner,s.seats,s.obscured]),[['E2 1736',96,0],['E2 1732',84,0],
    ...['N1','S1','N2','S2'].map(b=>['E2 1792 '+b,35,0])])
  const points=[...approaches(r(1)),...approaches(r(2))]
  for(const a of points)assert.ok(a.positions.length,a.point.label+' inaccessible')
  assert.deepEqual(points.map(a=>a.point.label).sort(),['Get a drink','Get a snack','Print an E2 map',...Array(6).fill('Start presentation'),'Try the payphone'])
  for(const x of [8.57,16.01,20.53,29.12])both(E(1,[x,214.87],[x,212.42]))
  both(E(1,[68.563,214.858],[68.563,211.684]))
  const office=actions(r(1)).filter(a=>a.seat!==undefined&&r(1).at(a.x,a.z)==='Engineering Undergraduate Office')
  assert.ok(office.length)
  for(const a of approaches(r(1),office))assert.ok(a.positions.length)
})

test('Both exits from the WEEF multimedia lab and both first-year study rooms return to the E2 gallery',()=>{
  const room=r(1)
  assert.equal(room.items.entries.get('display').filter(m=>m.elements[12]>96&&m.elements[14]<199).length,140)
  both(E(1,[94.743,214.982],[94.743,201.586],[97.747,201.571],[97.735,196.126],[109.166,196.133]))
  both(E(1,[119.653,214.431],[119.662,196.444],[119.734,196.136],[109.144,196.133]))
  both(E(1,[109.151,215.103],[109.193,217.236],[111.047,217.273]))
  both(E(1,[120.457,215.046],[120.425,218.556]))
})
