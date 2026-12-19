export function coverage(api,c,providers){
  const r=api.service
  function check(ok,label){if(!ok)throw Error(label)}
  const paths=c.walks.paths.map(m=>m.tag),seats=[...new Set([...c.seats.cells.values()].flat().map(s=>s.id))],riders=c.riders.map(q=>q.id)
  const roles=[...paths,...seats,...riders].map(n=>r.resolve('city',n))
  check(paths.length===1609&&seats.length===96&&riders.length===16&&roles.every(id=>r.get(id))&&new Set(roles).size===1721,'roles '+[paths.length,seats.length,riders.length])
  for(const n of [54,26,18,21])check(r.resolve('city',9000000000+n)==='p00'+n,'alias')
  for(const n of [1,87])check(r.resolve('city',9000000000+n)!=='p'+String(n).padStart(4,'0'),'suffix')
  const visible=c.selected.filter(q=>q.actor.person.group.visible)
  check(visible.length&&visible.every(q=>r.forBody(q.actor.person)===r.resolve('city',q.id)),'visible crowd')
  const s=api.reset(),a=r.resolve('city',1116),b=r.resolve('city',498)
  for(const id of [a,b])s.role(...JSON.parse(id))
  const body={},release=s.bind(a,'walk',body)
  check(s.commit('city',1,{[a]:0},[{id:a,kind:'fact',provider:'city',key:'memory',version:1,value:{hits:1}}]).status==='committed','hit')
  release();s.bind(b,'walk',body);release()
  check(s.forBody(body)===b&&!s.fact(b,'city','memory')&&s.fact(a,'city','memory').hits===1,'pool')
  check(s.driver(800001)!==s.driver(800001),'reuse')
  check(providers.length>=56,'consumers')
  for(const provider of providers){
    const id='p0003'
    let notified=0
    const off=s.subscribe(id,()=>notified++)
    const op={id,kind:'fact',provider,key:'receipt',value:{accepted:true},version:1}
    check(s.commit(provider,s.serial(provider)+1,{[id]:s.get(id).revision},[op]).status==='committed'&&notified===1&&s.fact(id,provider,'receipt').accepted,provider)
    off()
  }
  check(!r.needs('player'),'player needs')
  return {roles:roles.length,visible:visible.length,providers:providers.length}
}
