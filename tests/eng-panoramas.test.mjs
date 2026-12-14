import test from 'node:test'
import assert from 'node:assert/strict'
import {where} from './world.mjs'
import {actions,rowRoutes} from './activity.mjs'
import {floor,walk} from './routes.mjs'

const room=(key,level)=>floor(where(key),level)
function seats(r,name){
  return [...r.items.entries.values()].flat().filter(m=>r.chairOwners.get(m)===name).map(m=>m.elements)
}
function both(key,n,...pts){
  const path=pts.map(q=>[...q,key,n])
  walk(path,n)
  walk(path.slice().reverse(),n)
}

// Desk banks and camera direction in the 2026 instructional room tour.
// A capacity match alone can still put a screen on the wrong wall.
test('E2 1736 has one continuous bank and 1732 divides at the middle aisle',()=>{
  const r=room('E2',1)
  for(const [id,rows]of [['1736',8],['1732',7]]){
    const items=seats(r,'E2 '+id),aisle=id==='1732'
    const xs=new Set(items.map(e=>e[12]))
    assert.equal(xs.size,rows)
    for(const x of xs){
      const row=items.filter(e=>e[12]===x).sort((a,b)=>a[14]-b[14])
      assert.equal(row.length,12)
      assert.ok(row.every(e=>e[8]<-.99))
      const gaps=row.slice(1).map((e,j)=>e[14]-row[j][14])
      assert.equal(gaps.filter(d=>d>1).length,aisle?1:0)
    }
    const screen=r.screens.find(s=>s.owner==='E2 '+id)
    assert.ok(screen&&screen.x<Math.min(...xs))
  }
  both('E2',1,[20.533,214.827],[20.533,208.077],[30.019,208.077],[30.019,212.511],[29.12,212.511],[29.12,214.672])
  both('E2',1,[8.574,214.518],[8.574,212.272],[6.577,212.272],[6.577,204.285],[15.971,204.285])
})

test('Both Physics north wings face south and the side seats continue round the arc',()=>{
  const r=room('PHY',1),u=room('PHY',3)
  const fan=seats(r,'PHY 145')
  assert.equal(fan.length,109)
  assert.ok(fan.every(e=>e[10]>.94&&e[8]*(e[12]+58.809)<0))
  const depths=new Set(fan.map(e=>Math.round(100*Math.hypot(e[12]+58.809,e[14]-203.178))))
  assert.equal(depths.size,8)
  const {min,max}=Math
  const base=fan.map(e=>e[13])
  assert.ok(max(...base)-min(...base)>.585)
  for(const e of fan){
    const surface=r.decks.map(d=>d(e[12],e[14])).find(y=>y!=null)
    assert.ok(Math.abs(surface-e[13])<.012)
  }
  const rear=seats(r,'PHY 150')
  assert.equal(rear.length,63)
  assert.equal(new Set(rear.map(e=>e[12])).size,7)
  const rows=seats(u,'PHY 313')
  assert.equal(rows.length,80)
  assert.equal(new Set(rows.map(e=>e[14])).size,7)
  assert.ok(rows.every(e=>e[10]>.99&&e[12]> -26.39&&e[12]< -17.654))
  both('PHY',1,[-54.14,187.704],[-54.14,184.373],[-58.773,184.373],[-58.773,173.899])
  both('PHY',3,[-28.613,203.736],[-23.768,203.736],[-23.768,210.153])
})

test('Vacant seats on both the flat floors and the raked Physics floor can be reached, used and vacated',()=>{
  for(const [key,n] of [['E2',1],['PHY',1],['PHY',2],['PHY',3]]){
    const r=room(key,n)
    const rows=rowRoutes(r,actions(r).filter(q=>q.seat!==undefined))
    assert.ok(rows.length>34)
    for(const q of rows)assert.ok(q.positions.length,key+' '+n+' '+q.centre)
  }
})
