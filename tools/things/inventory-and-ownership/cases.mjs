export function capacity(create,profiles){
  const id=k=>JSON.stringify(['fixture',k,0]),floor={anchor:'P',offsite:true},inside=(k,slot='main')=>({parent:id(k),slot})
  const unit=(key,def,place=floor)=>({key,def,owner:'player',place})
  const parcel={kind:'parcel',size:[100,50,20],mass:500}
  const bin={inside:parcel.size,opening:parcel.size,count:1,volume:100000,grams:500}
  const store=(b=bin)=>({kind:'store',mass:1,size:[110,60,30],bins:{main:b}})
  function equal(a,b){if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify([a,b]))}
  function setup(...units){
    const s=create()
    s.register('fixture',1,{units})
    return s
  }
  function request(s,changes,actor='player'){
    const q={producer:'fixture',actor,serial:s.serial('fixture'),minute:1,expected:{},changes}
    const p=s.preview(q)
    return {...q,expected:p.expected??{}}
  }
  function run(s,changes,ok=true){
    const before=JSON.stringify(s.save()),result=s.commit(request(s,changes))
    equal(result.status,ok?'committed':'refused')
    if(!ok)equal(JSON.stringify(s.save()),before)
  }
  const move=(k,place)=>({id:id(k),kind:'move',place}),hold=k=>({id:id(k),kind:'hold'})
  for(const [d,b,ok] of [[parcel,bin,true],[{...parcel,size:[50,100,20]},bin,true],
    [{...parcel,mass:501},bin,false],[{...parcel,size:[101,50,20]},bin,false],[parcel,{...bin,volume:99999},false]]){
    const s=setup(unit('x',d),unit('y',d),unit('box',store(b)))
    run(s,[move('x',inside('box'))],ok)
    if(ok){
      const l=s.load(id('box')).main
      equal([l.volume,l.free,l.remaining,l.slots],[100000,0,0,0])
      run(s,[move('y',inside('box'))],false)
    }
  }
  for(const [mass,length,hands] of [[5000,600,1],[5001,600,2],[5000,601,2],[20000,1200,2],[20001,1200,0],[20000,1201,0]]){
    const s=setup(unit('x',{...parcel,mass,size:[length,1,1]}))
    run(s,[hold('x')],!!hands);equal(s.get(id('x')).grip,hands)
    if(hands)equal(s.get(id('x')).place.slot,'right')
  }
  const busy=setup(unit('a',profiles.key),unit('b',profiles.books))
  run(busy,[hold('a')]);run(busy,[hold('b')],false)
  const box=store();box.bins.extra=bin
  const s=setup(unit('a',box),unit('b',parcel,inside('a')),unit('c',store({ ...bin,grams:501,volume:198000,opening:box.size,inside:box.size}),floor))
  run(s,[move('a',inside('c'))]);run(s,[move('b',inside('a','extra'))]);equal(s.get(id('c')).gross,502)
  run(s,[move('c',inside('a'))],false);run(s,[move('b',inside('absent'))],false)
  run(s,[{id:id('a'),kind:'retire',cause:'broken'}],false)
  for(const def of [{...parcel,mass:-1},{...parcel,size:[2,1,Number.MAX_SAFE_INTEGER]}]){
    const t=create()
    let rejected=false
    try{t.register('fixture',1,{units:[unit('x',def)]})}catch{rejected=true}
    equal(rejected,true);equal(t.audit().count,0)
  }
  const shoulder={actor:'player',slot:'shoulder'}
  const t=setup(unit('a',profiles.satchel),unit('b',profiles.satchel,shoulder),unit('key',profiles.key,inside('a')))
  run(t,[move('a',shoulder)],false)
  const a=request(t,[hold('a')],'p0001'),b={...a,actor:'p0002',serial:2}
  let count=0
  t.subscribe({},()=>count++)
  equal(t.commit(a).status,'committed');equal(t.commit(b).reason,'stale')
  equal(count,1);equal(t.held('p0001').map(x=>x.id),[id('a'),id('key')])
  return 'capacity, grip, cycles, retirement, race passed'
}
