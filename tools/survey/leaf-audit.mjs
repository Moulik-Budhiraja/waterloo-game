// Separate marks that are missing altogether from a second leaf at an
// existing door. These are candidates for registration, not new entrances.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {sectorDoors} from './eng-doors.mjs'
import {sheets} from './placements.mjs'
import {draft} from './draft.mjs'

export function compareLeaf(doors,items){
  const [walls,existing]=items
  const result={seen:0,single:[],paired:[],wall:[]}
  for(const [x,z,axis,w,side,hinge] of doors){
    let d=10,covered=false
    for(let j=0;j<existing.length;j+=5){
      if(Math.abs(existing[j+3])!==axis+1)continue
      const dx=x-existing[j]/100,dz=z-existing[j+1]/100
      const depth=Math.abs(axis?dx:dz),offset=Math.abs(axis?dz:dx)
      if(depth>.204)continue
      d=Math.min(d,offset)
      if(offset<=Math.max(.163,existing[j+2]/200-w/2+.143))covered=true
    }
    if(covered){result.seen++;continue}
    let wall=false
    for(let j=0;j<walls.length;j+=4){
      if(x>walls[j]/100-.153&&x<walls[j+2]/100+.153&&z>walls[j+1]/100-.153&&z<walls[j+3]/100+.153){
        wall=true;break
      }
    }
    result[wall?'wall':d<1.12?'paired':'single'].push([x,z,axis,w,side,hinge])
  }
  return result
}
export function audit(folder,keys){
  const model=JSON.parse(readFileSync('public/assets/assembly.json')),report={}
  for(const [ref,levels] of Object.entries(sheets)){
    if(keys.length&&!keys.includes(ref))continue
    const totals=[0,0,0,0]
    for(const [n,name,...b] of levels){
      const sheet=draft(join(folder,name+'.pdf'))
      const k=ref+'-'+n
      if(!model[k])continue
      const proposals=sectorDoors(sheet,b,undefined,true)
      const result=compareLeaf(proposals,model[k])
      report[k]=result
      totals[0]+=result.seen;totals[1]+=result.single.length
      totals[2]+=result.paired.length;totals[3]+=result.wall.length
    }
    console.log(ref,...totals)
  }
  return report
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,path,...keys]=process.argv.slice(2)
  const report=audit(folder,keys)
  writeFileSync(path,JSON.stringify(report))
}
