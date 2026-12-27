import {test} from 'node:test'
import assert from 'node:assert/strict'
import {allocation,planGarage,route,inside} from './sites.ts'
const bay={id:'A',xyz:[0,0,0],yaw:0,supported:true,length:1.3,width:.75,height:.25,approach:.9,slope:.02,clear:()=>true}
const site={city:'Waterloo',building:'0',owners:['b','a'],accept:()=>true}
test('two cities, stable selection, negatives and UTF8',()=>{
 const rows=['Waterloo','Kitchener'].flatMap(city=>Array.from({length:32},(_,i)=>planGarage({...site,city,building:String(i)},[bay])))
 assert.deepEqual(['saucer','toboggan','carpet','wood'].map(f=>rows.filter(r=>r.form===f).length),[6,4,4,2])
 assert.equal(allocation('Waterloo','-4294967303').form,'wood')
 assert.notEqual(allocation('Waterloo','été').seed,allocation('Kitchener','été').seed)
 assert.equal(rows[0].owner,'a')
})
test('all exclusions and existing loans win',()=>{
 for(const change of [{length:1.29},{width:.74},{height:.24},{approach:.89},{slope:-.021},{supported:false},{clear:()=>false}])
   assert.equal(planGarage(site,[{...bay,...change}]).reason,'blocked')
 assert.equal(planGarage(site,[]).reason,'missing geometry')
 assert.equal(planGarage({...site,existing:'loan'},[bay]).reason,'already supplied')
 assert.equal(planGarage({...site,owners:[]},[bay]).reason,'unauthorized')
})
test('unknown or closed schedules and dry hills refuse launches',()=>{
 const poly=[[0,0,0],[1,0,0],[0,0,1]],h={launch:poly,returns:poly,approaches:[poly],snow:()=>1,open:true}
 assert(inside(poly,.2,.2)&&!inside(poly,.8,.8)&&route(h).scheduled)
 for(const change of [{open:false},{open:undefined},{snow:()=>0},{approaches:[]}])assert(!route({...h,...change}).scheduled)
})
