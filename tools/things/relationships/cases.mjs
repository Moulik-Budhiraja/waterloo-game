export function cases(n,town,create,attach){
  const A='player',B='p0003',U=29827983,M=Number.MAX_SAFE_INTEGER
  const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify([a,b]).slice(0,300))}
  const fields=['familiarity','liking','trust','interest','favours']
  function fixture(tuple=[0,0,0,0,0]){
    const r=create(U,town),s=attach(r)
    function delta(values){
      return r.commit('seed',r.serial('seed')+1,{[B]:r.get(B).revision},[{kind:'relationship',id:B,to:A,
        delta:Object.fromEntries(fields.map((f,i)=>[f,values[i]]))}]).status
    }
    function open(){
      return s.apply('dialogue',1,{[B]:r.get(B).revision},[{kind:'opening',actor:A,subject:B,receipt:'1',fact:'1',encounter:'1',minute:r.minute()}]).status
    }
    eq(delta(tuple),'committed')
    return {r,s,delta,open,read:()=>s.read(B,A)}
  }
  if(n===1){
    const r=create(U,town),s=attach(r),list=s.snapshot()
    eq([town.people.length,town.edges.length,list.length,new Set(town.edges.flatMap(([a,,b])=>[a,b])).size],[2493,2057,4114,2233])
    eq(['partners','housemates','parentOf','lodgesWith','friend'].map(l=>town.edges.filter(e=>e[1]===l).length),[552,172,1305,26,2])
    eq(['partner','friend','acquaintance'].map(l=>list.filter(e=>e.stage===l).length),[1104,4,3006])
    for(const [a,l,b] of town.edges){
      eq(s.read(a,b).label,l);eq(s.read(b,a).label,({parentOf:'childOf',lodgesWith:'hosts'})[l]??l)
      for(const e of [s.read(a,b),s.read(b,a)])eq(e.tuple,[1,0,0,0,0])
    }
    eq([s.read('p0001','p0002').stage,s.read('p0001',B).stage,s.read(B,'p0004').stage],['partner','friend','acquaintance'])
    for(let i=0;i<2;i++)eq(s.read(A,B).stage,'stranger')
    eq(s.read(B,B),undefined);eq(s.read(B,'missing'),undefined)
    const reverse=Object.fromEntries(['people','households','fleet','edges'].map(k=>[k,[...town[k]].reverse()]))
    let rejected=false
    try{r.register('town',1,{...town,edges:[...town.edges,town.edges[0]]})}catch{rejected=true}
    eq(rejected,true);eq(s.snapshot(),list);eq(attach(create(U,reverse)).snapshot(),list)
  }
  if(n===3){
    const seed=[5,6,4,1,1],a=fixture(seed),b=fixture(seed)
    for(const [i,t,stage] of [[0,seed,'close friend'],[10079,seed,'close friend'],[10080,[4,5,3,0,1],'friend'],[30240,[2,3,1,0,1],'friend'],[40320,[1,2,0,0,1],'acquaintance'],[50400,[0,1,0,0,1],'stranger'],[60480,[0,0,0,0,1],'stranger']]){
      a.r.advanceTo(U+i);eq([a.read().tuple,a.read().stage,a.read().met],[t,stage,true])
      if(i===10079){
        const restored=create(U,town,a.r.save()),service=attach(restored,a.s.save())
        restored.advanceTo(U+10080);eq(service.read(B,A).tuple,[4,5,3,0,1])
      }
    }
    b.r.advanceTo(U+60480);eq(a.read(),b.read())
    const weekly=fixture(seed)
    for(let i=1;i<=6;i++){weekly.r.advanceTo(U+i*10080);weekly.read()}
    eq(weekly.read(),b.read())
    const c=fixture(seed);c.r.advanceTo(U+10080);eq(c.open(),'committed');eq(c.read().tuple,[5,5,3,0,1])
    const d=fixture([2,-4,-3,0,0]);eq(d.read().stage,'rival');d.r.advanceTo(U+10080)
    eq([d.read().tuple,d.read().stage],[[1,-3,-2,0,0],'acquaintance'])
    eq(d.s.read('p0001',B).stage,'stranger')
    for(const [values,result] of [[[1,3,1],[2,2,1],[2,3,0]],[[4,6,4],[5,5,4],[5,6,3]]].map((v,i)=>[v,i?'friend':'acquaintance']))
      for(const v of values)eq(fixture([...v,0,0]).read().stage,result)
    for(const v of [[1,-4,0],[1,0,-3]])eq(fixture([...v,0,0]).read().stage,'rival')
  }
  if(n===4){
    for(const f of [M,M-1]){
      const a=fixture([f,0,0,0,0])
      eq(a.open(),f===M?'invalid':'committed')
      eq([a.read().familiarity,a.s.read(A,B).familiarity],[M,f===M?0:1])
    }
    for(let i=0;i<5;i++)for(const sign of [-1,1]){
      const limit=sign===1?M:i===1||i===2?-M:0
      const values=[0,0,0,0,0],step=values.slice()
      values[i]=limit-sign;step[i]=sign
      const a=fixture(values)
      eq(a.delta(step),'committed');eq(a.read().tuple[i],limit)
      eq(a.delta(step),'invalid');eq(a.read().tuple[i],limit)
    }
  }
}
