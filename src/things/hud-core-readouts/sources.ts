import type {Economy} from '../economy/thing.ts'
import {cash,bank,limit,type Receipt,type Position} from '../economy/ledger.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Snapshot} from '../player-activity-state/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import {accounts,type Account,type Balance,type Body,type Hand} from './index.ts'

const ids={cash,bank}
const cents=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=limit
type Wallet=Pick<Economy,'wallet'|'balance'|'statement'|'watch'>

// The city can publish several sequential receipts after installing the
// entire batch. Advance from the individual legs, then check the final book.
export function observeWallet(ledger:Wallet,body:Pick<Body,'money'>){
  let seen=0,queued=false,stopped=false,ready=false
  const values:Partial<Record<Account,Balance>>={},revisions:Partial<Record<Account,number>>={}
  const pending:Receipt[]=[]
  function resetAccount(k:Account,row?:Position){
    delete values[k];delete revisions[k]
    if(row&&cents(row.cents)&&Number.isSafeInteger(row.revision)&&row.revision>=0&&ledger.balance(ids[k])===row.cents){
      values[k]=Object.freeze({cents:row.cents})
      revisions[k]=row.revision
    }
  }
  function reconcile(initial=false){
    if(stopped)return
    const rows=ledger.wallet('player'),reset:Account[]=[]
    for(const k of accounts){
      const id=ids[k],row=Array.isArray(rows)?rows.find(p=>p.id===id):undefined
      if(!initial&&row?.revision===revisions[k]&&row?.cents===values[k]?.cents&&
        (!row||ledger.balance(id)===row.cents))continue
      reset.push(k)
      resetAccount(k,row)
      const recent=ledger.statement(id,undefined,1)
      if(Array.isArray(recent)&&Number.isSafeInteger(recent[0]?.sequence))seen=Math.max(seen,recent[0].sequence)
    }
    if(reset.length)body.money(values,[],reset)
  }
  function receive(receipt:Receipt){
    if(stopped)return
    if(!ready){pending.push(receipt);return}
    const {sequence,entries,request}=receipt
    if(!Number.isSafeInteger(sequence)||sequence<=seen)return
    seen=sequence
    if(!queued){
      queued=true
      queueMicrotask(()=>{queued=false;reconcile()})
    }
    const changes:Account[]=[],reset:Account[]=[]
    for(const k of accounts){
      const legs=entries.filter(e=>e.id===ids[k])
      const expected=request.kind==='transfer'?request.input.legs.reduce((n,l)=>l.id===ids[k]?n+l.cents:n,0):undefined
      if(!legs.length&&!expected)continue
      const leg=legs[0]
      if(request.kind==='open'||legs.length!==1||!cents(leg.after)||!cents(leg.before)||
        !cents(Math.abs(leg.delta))||leg.after-leg.before!==leg.delta||leg.before!==values[k]?.cents||
        (expected!==undefined&&expected!==leg.delta)||leg.revision!==revisions[k]!+1){
        const wallet=ledger.wallet('player')
        resetAccount(k,Array.isArray(wallet)?wallet.find(p=>p.id===ids[k]):undefined)
        reset.push(k)
        continue
      }
      revisions[k]=leg.revision
      if(!leg.delta)continue
      values[k]=Object.freeze({cents:leg.after,delta:leg.delta,sequence})
      changes.push(k)
    }
    if(changes.length||reset.length)body.money(values,changes,reset)
  }
  const off=ledger.watch('player',({receipt})=>{if(receipt)receive(receipt)})
  function stop(){stopped=true;pending.length=0;off()}
  try{
    reconcile(true)
    ready=true
    for(const r of pending.splice(0))receive(r)
  }catch(e){stop();throw e}
  return {stop,reconcile}
}

const products=['coffee','drink','tea','meal','snack','pizza','burger','bowl','cone','rocks','sticks','half'] as const
const marks={satchel:'satchel',books:'books',reading:'books',picnic:'satchel',person:'person',
  phone:'phone',card:'card',key:'parcel',laptop:'parcel',pack:'satchel',lead:'parcel',item:'parcel',fists:'fists'} as const

// Only display public nouns. Never expose an instance key or a resident ID.
export function held(text:Pick<TextService,'ref'>,inv:Pick<Inventory,'get'|'selection'|'view'>,hands:Snapshot['hands']):Hand{
  const selected=inv.selection('player')
  const unit=selected==='fists'?undefined:inv.get(selected)
  const choice=unit?.holder==='player'&&unit.grip&&inv.view('player',unit.id)
  let id='fists',kind='fists'
  if(hands?.hands){
    id=JSON.stringify([hands.owner,hands.id])
    kind=hands.kind
    if(kind==='food'){
      kind=hands.id
      if(choice&&choice.kind===kind)id=choice.id
    }else if(kind==='prop'){
      const unit=inv.get(hands.id)
      if(unit?.holder==='player'&&unit.grip&&unit.id===hands.id){
        id=hands.id
        kind=inv.view('player',hands.id)?.kind??'item'
      }else kind=hands.owner==='pets'?'lead':'item'
    }
  }else if(choice){
    id=choice.id;kind=choice.kind
  }
  const product=products.find(p=>p===kind)
  if(product)return {id,name:text.ref('inventory.food.name',{product}),
    mark:['coffee','tea','drink'].includes(product)?'cup':'food'}
  const key=Object.hasOwn(marks,kind)?kind as keyof typeof marks:'item'
  return {id,name:text.ref(`hud-core-readouts.hand.${key}`),mark:marks[key]}
}
