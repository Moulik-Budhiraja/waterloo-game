import type {Furniture,Vec} from '../furniture-asset-contract/index.ts'
import type {HomeStorage} from '../storage-and-shelving-home/index.ts'
import {fixture} from '../storage-and-shelving-home/fixture.ts'
import {plan} from '../storage-and-shelving-home/stock.ts'
import {candidate,room} from './index.ts'
import type {coverage,Home} from './programme.ts'

export function trials(service:ReturnType<typeof coverage>,f:Furniture,storage:ReturnType<typeof HomeStorage>,cities:Record<number,string>){
  function check(ok:unknown,reason:string){if(!ok)throw Error(reason)}
  const homes=service.homes(cities)
  const cube=storage.get('cube')!,games=plan(cube,'games',421)
  const preview:Home['preview']=articles=>{
    const poses:Vec[]=[]
    for(const {role,definition:d,slot,owner} of articles){
      if(!candidate(f,d,room(d)).ok)return 'unmet'
      if(role==='game'){
        const good=games[slot]
        if(!storage.bays('cube',owner).some(s=>s.id===good.bay)||
          !storage.preview({id:'cube',context:{...fixture(cube),load:{bay:good.bay,size:d.data.size,grams:d.data.dryGrams,margin:5}}}).ok)return 'unmet'
        poses.push(good.center)
      }else if(role==='skates'&&articles.some(a=>a.role==='bag'))poses.push([-.195,.04,0])
      else if(role==='stick'||role==='frame')poses.push([2,role==='stick'?.028:0,0])
      else poses.push([0,d.data.supports[0]==='table'?.74:role==='guitar'?.08:0,0])
    }
    return poses
  }
  const linked=homes.filter(h=>['h0001','h0002'].includes(h.household))
  check(linked.length===2,'missing linked households')
  const results=[]
  for(const city of ['Waterloo','Kitchener']){
    const actual=service.audit(city,homes)
    check(JSON.stringify(actual)===JSON.stringify(service.audit(city,[...homes].reverse())),'order')
    const staged=linked.map(h=>({...h,city,unit:city+h.unit,preview}))
    const rods=service.audit(city,staged)
    check(rods.rows.length===1&&rods.rows[0].role==='rod'&&rods.rows[0].status==='proposed','linked '+JSON.stringify(rods))
    const base=staged[0]
    const run=(hobbies:string[],extra:Partial<Home>={})=>service.programme({...base,people:[{id:'R',age:24,hobbies}],...extra})
    check(!run([],{people:[]}).length&&!run(['hockey poster']).length,'vacancy or poster')
    const band=[0,.499,.5,.999].map(draw=>run(['garage band'],{draw}).map(a=>a.role).join('+'))
    check(band.join(',')==='guitar+stand,guitar+stand,keyboard,keyboard','band')
    const profiles=['hockey','skating','cycling','guitar','keyboard','painting','sewing','indoor cycling','yoga','fishing','chess']
    const proposals=profiles.flatMap(h=>run([h]))
    check(proposals.every(r=>r.status==='proposed')&&new Set(proposals.map(r=>r.role)).size===14,'profiles '+JSON.stringify(proposals))
    check(run(['chess'],{privateGame:'R'}).length===1,'private')
    const people=['R','S'].map(id=>({id,age:24,hobbies:['chess','board game nights']}))
    const boxes=run([],{people})
    check(boxes.length===2,'shared')
    const stock=Object.fromEntries(boxes.map((b,i)=>[b.key,{id:games[i].key,model:b.model!,present:true,insert:true,common:true,compatible:true}]))
    for(const expected of [2,1]){
      stock[boxes[1].key].present=expected===2
      const saved=run([],{people,stock})
      check(saved.length===2&&saved.every(r=>r.status==='existing')&&saved.filter(r=>r.present).length===expected,'lost')
    }
    stock[boxes[0].key].insert=false
    check(!run([],{people,stock})[0].removable,'insert')
    results.push({city,occupied:homes.filter(h=>h.city===city).length,actual,rods,band,proposals})
  }
  return {results,unclassified:homes.filter(h=>!['Waterloo','Kitchener'].includes(h.city)).length}
}
