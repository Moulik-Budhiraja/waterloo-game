import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {extract,slab} from '../../../src/things/traversal-markup/index.ts'
import {authored} from '../../../src/things/traversal-markup/authored.ts'
import {porterPoint,porterFloor,stairBottom,rampGrade,rampZ} from '../../../src/porter-plan.ts'
import {stage,bytes} from './marks.mjs'
const near=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' versus '+b)
const seats=marks=>marks.filter(m=>m.kind==='seat')
export function verify(n,{court,steps},out){
  const ops=[],add=(operation,profiles=[],examples=[])=>ops.push({operation,profiles,examples})
  const {source}=court,back=court.profiles[0]
  const solid=(w,d,y=1,angle=0)=>({...back.profile,model:'fixture',variant:'plain',canCross:true,sockets:[],complete:false,
    posture:'',triangles:slab(-w/2,w/2,0,d,y,Math.tan(angle*Math.PI/180))})
  const run=(q,...layers)=>extract(q,source,layers)
  const hole=(q,w)=>({...q,holes:[[[-w/2,q.triangles[0][0][1],0],[w/2,q.triangles[0][0][1],0],
    [w/2,q.triangles[0][0][1],q.triangles[0][2][2]],[-w/2,q.triangles[0][0][1],q.triangles[0][2][2]],[-w/2,q.triangles[0][0][1],0]]]})
  if(n===1){
    const shape=court.shapes.find(q=>q.id==='seat')
    near(shape.center[1]+shape.size[1]/2,18*.0254)
    near(shape.center[2]+shape.size[2]/2,.3048)
    assert.deepEqual(seats(back.marks).map(m=>m.point[0]),[-.6,0,.6])
    for(const m of seats(back.marks)){near(m.front-m.point[2],.1398);near(m.point[1],.4572);assert.equal(m.rule,'socket')}
    assert.equal(court.occurrences.reduce((n,v)=>n+seats(court.profiles.find(q=>q.profile.variant===v).marks).length,0),81)
    assert.equal(seats(court.profiles.at(-1).marks).length,0)
    add('court',court.profiles.map(p=>p.profile))
    const q=solid(2.413,.485,.4572),auto=seats(run(q)).sort((a,b)=>a.point[0]-b.point[0])
    assert.equal(auto.length,4)
    near(auto[0].point[0]+1.2065,.3065)
    const point=auto[1].point.slice()
    point[0]+=.01
    const change=[{op:'suppress',key:auto[0].key,reason:'arm',revision:source},
      {op:'replace',key:auto[1].key,point,reason:'fit',revision:source}]
    const fixed=seats(run(q,change)),old=bytes(fixed)
    assert.equal(fixed.length,3)
    assert.equal(fixed.filter(m=>m.point[0]===point[0]).length,1)
    assert.equal(bytes(seats(run({...q,triangles:q.triangles.toReversed()},change))),old)
    const extra={...change[1],op:'add',key:'extra'}
    assert.throws(()=>run(q,change,[extra]),/duplicate/)
    assert.throws(()=>run(q,[{...extra,revision:'old'}]),/stale/)
    assert.throws(()=>run(hole(q,.1),[{...extra,point:[0,.4572,-.15]}]),/unsupported/)
    assert.equal(bytes(fixed),old)
    add('plain',[q])
    ops.push({operation:'corrected',profiles:[q],examples:[],layers:[change]})
  }else if(n===2){
    const rows=steps.profiles.filter(q=>q.profile.triangles.flat().some(v=>v[0]<0)&&q.profile.triangles.flat().some(v=>v[0]>0))
    assert.equal(rows.length,8)
    rows.forEach(({marks},i)=>{
      const lip=marks.find(m=>m.kind==='ledge'),z=28.167+.354*(i+.5)
      near(lip.point[2]-.177,z);near(lip.depth,.354);near(lip.rise,.161375)
      near(lip.point[1],6.763-i*.161375)
      near(porterFloor(...porterPoint(0,z)),lip.point[1]-.0806875)
      assert(seats(marks).length&&seats(marks).every(m=>m.posture==='step'))
    })
    for(const {marks} of steps.profiles)for(const m of marks)for(const x of steps.rails)
      assert(m.polygon.every(p=>p[0]<x)||m.polygon.every(p=>p[0]>x))
    near(stairBottom,30.999);assert.equal(steps.trim.length,16)
    near(porterFloor(...porterPoint(8,rampZ)),rampGrade(8,rampZ))
    add('treads',steps.profiles.map(p=>p.profile))
  }else if(n===3){
    const profiles=[solid(.5,.04),solid(.499,.04),solid(.5,.039),solid(1.2,.599),solid(1.2,.6)]
    const [a,b,c,d,e]=profiles.map(p=>run(p).find(m=>m.kind==='ledge'))
    assert.deepEqual(a.hands,[[-.2,1,-.02],[.2,1,-.02]])
    assert(!b&&!c&&d&&!d.stand&&e.stand[2]===-.3)
    near(run(profiles[4]).find(m=>m.kind==='vault').landing[2],-.9)
    const gap=hole(profiles[4],.1),grips=run(gap).filter(m=>m.kind==='ledge')
    assert.equal(grips.length,2)
    for(const g of grips)assert(g.edge[0][0]*g.edge[1][0]>0)
    add('grips',[...profiles,gap])
    const slopes=[0,12,12.01].map(a=>solid(1.2,.4,.45,a))
    assert.deepEqual(slopes.map(p=>seats(run(p)).length),[2,2,0])
    add('slopes',slopes)
    const stop=new AbortController(),root=out+'/restart'
    stop.abort()
    assert.throws(()=>stage(root,{court},stop.signal),/abort/i)
    stage(root,{steps})
    assert.throws(()=>stage(root,{court},stop.signal),/abort/i)
    assert.equal(readdirSync(root).length,2)
  }else if(n===4){
    const ladder={kind:'ladder',width:.6,rungs:[.3,.6,.9,1.2],top:1.5,missing:[]}
    const fence={kind:'fence',width:1.2,height:1,radius:0,spiked:false}
    const branch={kind:'branch',axes:[[[0,0,0],[0,1,0]],[[0,1,0],[1,2,0]]],radius:.1}
    const climb=[ladder,{...ladder,missing:[1]},fence,{...fence,spiked:true},branch,{...branch,axes:branch.axes.slice(0,1)},
      {...fence,kind:'rail',height:1.023,radius:.044}]
    const [a,b,c,d,e,f,g]=climb.map(authored)
    assert.equal(a.rung.length,4)
    for(const r of a.rung)near(r.hands[1][0]-r.hands[0][0],.3)
    assert.equal(b.rung.length,3);assert.deepEqual(b.links,[[2,3]])
    assert.equal(c.directions.length,2);assert.notDeepEqual(...c.directions.map(q=>q.exit))
    assert(!d.directions.length&&e.links.length===1&&f.nodes.length===1&&!f.links.length)
    near(g.crown,1.067);assert.equal(g.directions.length,2)
    add('climb',[],climb)
    const ground={kind:'ground',length:1.8,width:.6,clear:.6}
    const desk={kind:'hide',width:1,depth:1,height:.6,closed:false}
    const poses=[ground,{...ground,length:1.799},{kind:'lean',width:1,height:2},desk,{...desk,closed:true},
      {...ground,clear:10},{...ground,length:1.799,clear:10}]
    const [long,short,wall,open,closed,u,v]=poses.map(authored)
    assert(long.lie&&!short.lie&&u.seat&&v.seat);near(wall.stance[2],.3)
    near(open.poses[0].margin,.02);near(open.poses[1].margin,-1.14)
    assert.deepEqual(open.poses.map(p=>p.clear),[true,false]);assert(!closed.poses.some(p=>p.clear))
    add('poses',[],poses)
    const bank={kind:'water-entry',width:1,surface:2,bed:-1,frozen:false}
    const water=[bank,{...bank,bed:2},{...bank,bed:null},{...bank,frozen:true}]
    const entries=water.map(authored)
    assert.deepEqual(entries.map(e=>e.status),['clear','dry','unknown','covered'])
    assert.equal(entries[0].depth,3);near(entries[0].dry[2],-.3);near(entries[0].wet[2],.3)
    add('bank',[],water)
  }else throw Error('case 1 through 4 required')
  return ops
}
