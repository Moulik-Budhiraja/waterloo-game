// Group only identical large rows with exactly the same page membership.
// Clipped features with the same source id may have different geometry.
export function packRecords(pages,put){
  const occurrences=new Map(),groups=new Map(),index=new Map(),result=new Map()
  for(const [key,rows] of pages)for(const row of rows){
    const text=JSON.stringify(row)
    if(text.length<150)continue
    const keys=occurrences.get(text)??[]
    keys.push(key);occurrences.set(text,keys)
  }
  for(const [text,keys] of occurrences)if(keys.length>1){
    const name=keys.join(' ')
    const group=groups.get(name)??{rows:[],size:0}
    group.rows.push(text);group.size+=text.length
    groups.set(name,group)
  }
  for(const {rows,size} of groups.values()){
    if(size<4096)continue
    const ref=put('json',Buffer.from('['+rows.join(',')+']'))
    rows.forEach((text,i)=>index.set(text,{ref,i}))
  }
  for(const [key,rows] of pages){
    const slots=new Map()
    const entries=rows.map(row=>{
      const shared=index.get(JSON.stringify(row))
      if(!shared)return row
      if(!slots.has(shared.ref))slots.set(shared.ref,slots.size)
      return [slots.get(shared.ref),shared.i]
    })
    if(slots.size)result.set(key,{local:put('json',Buffer.from(JSON.stringify(entries))),groups:[...slots.keys()]})
  }
  return result
}
