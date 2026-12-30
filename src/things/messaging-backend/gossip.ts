import type {network} from '../reputation-and-gossip/news.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import {channelKey} from './channels.ts'

export type News=ReturnType<typeof network>
// The news owner holds the evidence handles, the authoritative inbox and
// its own interrupted 1730 ms exposures. Do not start another read timer.
export function bindNews(news:News,phone:PhoneNetwork,occupied:(id:string)=>boolean){
  const held=new Map<string,string>(),sent=new Set<string>()
  const author=(handle:string)=>news.save().accounts.find(a=>a.handle===handle)?.id
  const release=new Map<string,()=>void>()
  let notify=()=>{}
  const off=news.channel('thread',{
    reserve(d){
      const from=author(d.parent)
      if(!from||occupied(from)||phone.busy(from)||!phone.self(from))return false
      if(!release.has(from))release.set(from,phone.subscribe(from,()=>notify()))
      held.set(d.key,from)
      return true
    },
    send(m){
      const from=held.get(m.key)??author(m.parent)
      held.delete(m.key)
      if(!from||m.at!==news.now()||!phone.self(from)||phone.busy(from))return 'retry'
      const registry=news.save().registries.find(reg=>reg.rows.some(g=>channelKey({...g,owner:reg.owner})===m.group))
      const members=news.members(m.group,m.at)
      if(!registry||!members.includes(from)||!m.readers.length||
        !m.readers.every(a=>members.includes(a)&&phone.available(from,a)))return 'refused'
      sent.add(m.key)
      return 'accepted'
    },
    cancel(key){held.delete(key)},
    recover(rows){for(const row of rows)if(!row.removed)sent.add(row.key)},
    subscribe(fn){
      notify=fn
      const remove=phone.watch(fn)
      return ()=>{remove();for(const stop of release.values())stop();release.clear();held.clear();notify=()=>{}}
    }
  })
  return {off,busy:(actor:string)=>[...held.values()].includes(actor),accepted:(key:string)=>sent.has(key)}
}
