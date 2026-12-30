import type {Economy} from '../economy/thing.ts'
import type {Equipment} from './equipment.ts'

type Payment=Parameters<Economy['pay']>[0]
type Authority=(actor:string,invoice:string,cents:number)=>boolean

// The bill owner issues the share, Economy owns the balance and the payer's
// instrument. A reader can only confirm its current presentation once.
export function portable(e:Equipment,economy:Economy,merchant:string,deposit:string,invoice:string,allowed:Authority){
  let pending:{payment:Payment,revision:number,token:object}|undefined
  const bill=()=>economy.obligations(merchant).find(row=>row.id===invoice&&row.creditor===deposit)
  function valid(q:Payment){
    const b=bill()
    const {source,cents}=q.value
    const wallet=economy.wallet(q.actor)
    return e.powered&&e.portable&&e.lifted&&e.status==='ready'&&b&&!b.disputed&&!b.void&&
      q.value.invoice===invoice&&Number.isSafeInteger(cents)&&cents>0&&cents<=b.remaining&&
      wallet!=='missing'&&wallet.some(p=>p.id===source)&&
      ['chequing','savings','prepaid'].includes(JSON.parse(source)[1])&&
      ['chequing','savings'].includes(JSON.parse(deposit)[1])&&allowed(q.actor,invoice,cents)
  }
  return {
    remaining:()=>bill()?.remaining,
    begin(q:Payment){
      if(pending||!valid(q))return
      const token=Object.freeze({actor:q.actor,serial:q.serial,producer:q.producer})
      pending={payment:structuredClone(q),revision:e.readerRevision,token}
      return token
    },
    cancel(){pending=undefined},
    contact(token:object,pose:Parameters<Equipment['reach']>[1]){
      if(!pending||token!==pending.token)return
      const {payment:q,revision}=pending
      pending=undefined
      if(revision!==e.readerRevision||!e.reach('reader',pose)||!valid(q))return
      const result=economy.pay(q)
      if(result.status==='committed'){
        e.message='DUE'
        e.detail='$'+(bill()!.remaining/100).toFixed(2)
      }
      return result
    }
  }
}
