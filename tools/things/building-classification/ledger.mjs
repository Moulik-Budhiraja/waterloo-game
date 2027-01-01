// Reconcile every frozen outline of both cities into one list of physical
// footprints, and give every source identity exactly one disposition.
import {prepare,Index,link,relate,inverse,displacement,shift} from './crosswalk.mjs'

const index=list=>{const i=new Index();for(const r of list)i.add(r);return i}
const round=n=>Math.round(n*1000)/1000
const strong=l=>l.a>=.5||l.b>=.5
// Lidar returns at least 1.8 m above ground over most of an outline. Nothing is
// claimed for outlines too small for a 1 m grid.
export const standing=m=>m&&m[1]>=12?m[2]>=50:undefined
// Measure `items` against `targets` after moving each item by the local imagery
// offset. Returns [item, links, relation, move].
function register(items,targets){
  const first=link(items,targets),moves=displacement(first),moved=new Map()
  for(const r of items){
    const m=moves.get(r)
    moved.set(m?{...r,parts:shift(r.parts,m),...prepare(shift(r.parts,m))}:r,[r,m??null])
  }
  const links=link([...moved.keys()],targets),back=inverse(links)
  return [...links].map(([r,list])=>({item:moved.get(r)[0],move:moved.get(r)[1],shape:r,list,relation:relate(list,back)}))
}
export function reconcile({campus,kitchener,waterloo,osm,lidar}){
  const ledger=new Map(),active=[]
  const note=(r,how,to=[],extra={})=>{
    if(ledger.has(r.key))throw Error('two dispositions '+r.key)
    ledger.set(r.key,{how,to,...extra})
  }
  const add=(r,id,extra={})=>{
    const row={...r,id,links:[],...extra}
    active.push(row)
    return row
  }
  // Attach one outline to the surviving footprint or footprints it describes.
  function attach(r,relation,list,extra={}){
    const hits=list.filter(strong),scores=l=>[round(l.a),round(l.b)]
    if(relation==='conflict'){
      note(r,'superseded',[list[0].target.id],{scores:scores(list[0]),...extra})
      return
    }
    if(relation==='coarse'&&hits.length>1){
      note(r,'parts',hits.map(l=>l.target.id),extra)
      for(const l of hits)l.target.links.push({key:r.key,part:l.target.id,relation,scores:scores(l),row:r})
      return
    }
    const l=hits[0]
    note(r,relation==='part'?'division':relation==='coarse'?'offset':relation,[l.target.id],{scores:scores(l),...extra})
    l.target.links.push({key:r.key,part:'',relation,scores:scores(l),row:r})
  }
  // A register can hold the same outline twice. Keep the lower identity.
  function repeats(list){
    const twins=new Map()
    for(const [r,links] of link(list,index(list)))for(const l of links){
      if(l.a>=.8&&l.b>=.8&&l.target.order<r.order&&!twins.has(r))twins.set(r,l)
    }
    return twins
  }
  for(const list of [kitchener,waterloo,osm])list.forEach((r,i)=>{r.order=i})
  for(const r of campus)add(r,r.id)
  const snapshot=index(active)
  const usable=r=>{
    if(r.parts)return true
    note(r,'excluded',[],{reason:r.error})
    return false
  }

  // Kitchener's register is the identity for its own city and for border buildings.
  const planned=[],built=[]
  for(const r of kitchener.filter(usable))(r.status==='ACTIVE'?built:planned).push(r)
  const kTwins=repeats(built),kRows=new Map()
  for(const {item:r,list,relation,move} of register(built.filter(r=>!kTwins.has(r)),snapshot)){
    if(relation==='separate'){kRows.set(r,add(r,'kitchener-'+r.id));note(r,'active',[kRows.get(r).id])}
    else attach(r,relation,list,{move})
  }
  for(const [r,l] of kTwins)attach(r,'same',[{...l,target:kRows.get(l.target)}])
  const upToKitchener=index(active)

  const wTwins=repeats(waterloo.filter(usable)),wRows=new Map()
  for(const {item:r,list,relation,move} of register(waterloo.filter(r=>r.parts&&!wTwins.has(r)),upToKitchener)){
    if(relation==='separate'){wRows.set(r,add(r,'waterloo-outline-'+r.id));note(r,'active',[wRows.get(r).id])}
    else attach(r,relation,list,{move})
  }
  for(const [r,l] of wTwins){
    const home=wRows.get(l.target)??active.find(a=>a.id===ledger.get(l.target.key).to[0])
    attach(r,'same',[{...l,target:home}])
  }

  // Web-map outlines: identity first, then measured overlap after registration.
  const all=index(active),legacy=new Map(campus.map(r=>[r.legacy,active.find(a=>a.id===r.id)]))
  const ways=[]
  for(const r of osm.filter(usable)){
    const [kind,n]=r.id.split('/'),home=legacy.get(kind==='way'?+n:-n)
    const l=home&&link([r],index([home])).get(r)[0]
    if(l&&Math.max(l.a,l.b)>=.5)attach(r,'same',[l])
    else ways.push(r)
  }
  const loose=[]
  for(const {item:r,list,relation,move,shape} of register(ways,all)){
    const t=r.tags,piece=t['building:part']&&!t.building
    if(piece){
      const l=list.find(strong)
      if(l)attach(r,'part',[l],{move})
      else note(r,'excluded',[],{reason:'building part without an outline'})
    }else if(relation!=='separate')attach(r,relation,list,{move})
    else if(['construction','proposed','no','demolished','razed'].includes(t.building)||t.construction)note(r,'pending',[],{reason:'mapped as '+(t.construction?'construction':t.building)})
    else loose.push([r,shape,move])
  }
  // Source-only outlines. A later flight that finds open ground holds one back.
  const nested=link(loose.map(([,s])=>s),index(loose.map(([,s])=>s))),rows=new Map()
  const sorted=loose.toSorted(([a],[b])=>b.area-a.area||a.order-b.order)
  const shapes=new Map(loose.map(([r,s])=>[s,r]))
  for(const [r,s,move] of sorted){
    const inside=nested.get(s).find(l=>l.a>=.5&&rows.has(shapes.get(l.target)))
    if(inside){attach(r,inside.b>=.8?'same':'part',[{...inside,target:rows.get(shapes.get(inside.target))}],{move});continue}
    const later=lidar(r.key).filter(m=>m.date>r.edited).at(-1)
    if(later&&standing(later.row)===false){
      note(r,'pending',[],{reason:'no structure on the '+later.date+' flight',covered:later.row[2]})
      continue
    }
    rows.set(r,add({...r,parts:s.parts,box:s.box,area:s.area},'osm-'+r.id.replace('/','-'),{move}))
    note(r,'active',[rows.get(r).id],{move})
  }
  // A plan or permit becomes a building only where a survey shows one.
  const final=index(active)
  for(const r of planned){
    const l=link([r],final).get(r).find(l=>l.a>=.5&&l.b>=.5)
    if(l)note(r,'superseded',[l.target.id],{reason:r.status+', and a surveyed outline stands here',scores:[round(l.a),round(l.b)]})
    else note(r,'pending',[],{reason:r.status})
  }
  return {active,ledger}
}
