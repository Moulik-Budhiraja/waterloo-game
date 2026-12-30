import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {census,select,grid,boardClear,chinaClear} from '../../../src/things/home-lighting-fixtures/coverage.ts'

export function verify(){
  const read=name=>JSON.parse(readFileSync('public/assets/things/building-classification/placements/footprints/'+name))
  const {cells,revision}=read('manifest.json'),buildings=new Map()
  for(const {file} of cells)for(const b of read(file).rows)buildings.set(b.id,b)
  const totals=[]
  for(const city of ['Waterloo','Kitchener']){
    const homes=[...buildings.values()].filter(b=>b.city===city&&b.attributes.unitCount>0)
    // Ordinals count input capacity only. They are not permanent dwelling IDs.
    const slots=homes.flatMap(b=>Array.from({length:b.attributes.unitCount},(_,i)=>b.id+'#'+i))
    totals.push([homes.length,slots.length])
    const base={city,seed:12345,installation:1,unit:'trial',room:'study',student:true,hooks:true,household:'H',
      zones:[{kind:'bedroom',id:'room'}],tasks:[{id:'desk',person:'R',kind:'study'}],existing:new Map(),fit:()=>true}
    const kitchen={...base,room:'kitchen',student:false,zones:[{kind:'kitchen',id:'room'}],tasks:[]}
    const trial=[base,kitchen,{...base,room:'empty',household:undefined,existing:new Map([['task/desk','supplied']])}]
    const rows=census(city,slots,[])
    assert.equal(rows.length,slots.length)
    assert.deepEqual(rows,census(city,slots.reverse(),[]))
    assert(rows.every(r=>r.status==='awaiting provider'))
    assert.deepEqual(census(city,[],trial),census(city,[],[...trial.reverse(),base]))
    const counts={pot:0,track:0,dome:0,strings:0,warm:0}
    for(let i=0;i<100;i++){
      const force=()=>i/100
      counts[select(kitchen,force)[0].style]++
      for(const row of select(base,force)){
        if(row.style==='string')counts.strings++
        if(row.style==='dome'&&row.kelvin===3000)counts.warm++
      }
    }
    assert.deepEqual(Object.values(counts),[50,25,25,25,75])
    console.log(city,homes.length,slots.length,'awaiting room data. Simulated',counts)
  }
  if(revision==='a5212d28af96c006a2f0f65130864032e2d20d9f413b654ee05fb3354bf7d875')
    assert.deepEqual([buildings.size,...totals],[2392,[1426,5284],[1,127]])
  console.log(revision,buildings.size)
  for(const name of ['room-furnishing-generator','interior-layout-generator','household-home-routines','home-utilities-and-hvac','window-light-at-night'])
    console.log(name,existsSync('src/things/'+name+'/thing.ts'))
  const pots=grid([-3,2.7432,-2],6,5,10)
  assert.deepEqual(pots.map(p=>p.map(n=>+n.toFixed(4))),[-.75,1.75].flatMap(z=>[-2.4,-1.2,0,1.2,2.4].map(x=>[x,2.7432,z])))
  assert(!boardClear(-490,-490)&&boardClear(-490,200))
  for(const r of [432,632])assert(!chinaClear(r+139,r)&&chinaClear(r+140,r))
}
verify()
