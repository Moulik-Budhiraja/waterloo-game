// Keep source order for Lester and for its shared car. Include complete
// households so every membership and vehicle reference resolves locally.
export function castFor(town){
  const required=new Set(['p0161','p0269','p0026','p0054','p0005','p0016','p0006','p0027','p0018','p0021'])
  const homes=new Set(town.people.filter((r,i)=>i<4||required.has(r.id)).map(r=>r.household))
  homes.add(town.fleet[0].household)
  const people=town.people.filter(r=>homes.has(r.household))
  const ids=new Set(people.map(p=>p.id))
  for(const id of required)if(!ids.has(id))throw Error('Missing worker '+id)
  return {people,households:town.households.filter(h=>homes.has(h.id)),
    edges:town.edges.filter(([a,,b])=>ids.has(a)&&ids.has(b)),
    fleet:town.fleet.filter(v=>homes.has(v.household))}
}

// A family, its vehicles and both ends of every tie arrive as a unit.
export function identityPages(town){
  const groups=new Map(town.households.map(h=>[h.id,h.id]))
  const owners=new Map(town.people.map(p=>[p.id,p.household]))
  const root=id=>{while(groups.get(id)!==id)id=groups.get(id);return id}
  for(const [a,,b] of town.edges){
    const l=root(owners.get(a)),r=root(owners.get(b))
    if(l!==r)groups.set(r,l)
  }
  const pages=new Map()
  function page(h){
    const k=root(h)
    if(!pages.has(k))pages.set(k,{people:[],households:[],fleet:[],edges:[]})
    return pages.get(k)
  }
  for(const h of town.households)page(h.id).households.push(h)
  for(const p of town.people)page(p.household).people.push(p)
  for(const v of town.fleet)page(v.household).fleet.push(v)
  for(const e of town.edges)page(owners.get(e[0])).edges.push(e)
  return [...pages.values()]
}
