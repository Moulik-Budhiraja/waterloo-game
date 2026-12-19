import {record,replay} from '../capture-harness/run.mjs'
export async function baseline(out,n,device,viewport){
  const data={version:1,id:'detail-'+n,device,viewport,pose:[17.65,66.70,2.45,.38],
    level:'ground',when:'2026-10-06T13:00:00-04:00',sky:'Clear',seed:37,
    wait:['game','fonts','terrain','pose','level-of-detail/settled'],fixtures:{'level-of-detail':{case:n}},
    ticks:2,inputs:[],cameras:[{id:'chase',type:'player'}],stills:[0],video:false}
  const manifest=await record(data,out+'/record')
  const result=await replay(manifest,out+'/replay')
  if(!result.exact)throw Error('Replay changed '+result.comparison)
}
