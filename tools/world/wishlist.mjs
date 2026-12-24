import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {milestones} from './spec.mjs'

export const kinds=['asset','landmark','system','mechanic','activity','ui','tech']
const bases=['place','feel','both']
const root=fileURLToPath(new URL('../../design/wishlist/',import.meta.url))
// Astra 6.3 is the default for every wishlist item. Specs are research and
// writing, so Opus 5.6 can take all of them. It can also build every kind that
// is mostly code. Assets and landmarks are mostly modelling, so Astra builds them.
const coded=['system','activity','ui','mechanic','tech']
export const builder=()=>'astra'
export const choice=(kind,step)=>step==='spec'||coded.includes(kind)?{models:['astra','opus']}:{}
export const visible=kind=>!['system','tech'].includes(kind)

// Foundations come first, then the other files in name order.
export function load(dir=root){
 const files=readdirSync(dir).filter(f=>f.endsWith('.json')).sort((a,b)=>(b==='foundations.json')-(a==='foundations.json')||a.localeCompare(b))
 return files.flatMap(file=>{
  const rows=JSON.parse(readFileSync(join(dir,file),'utf8'))
  if(!Array.isArray(rows))throw Error(file+' must hold a JSON array')
  return rows.map(item=>({...item,file}))
 })
}
export function validate(items){
 const errors=[],byId=new Map()
 for(const t of items){
  const at=(t.file?t.file+': ':'')+(t.id??'(no id)')
  if(typeof t.id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.id)||t.id.length>60)errors.push(at+' needs a kebab-case id of at most 60 characters')
  else if(byId.has(t.id))errors.push(at+' repeats an id from '+byId.get(t.id).file)
  else byId.set(t.id,t)
  if(typeof t.title!=='string'||!t.title.trim()||t.title.length>100)errors.push(at+' needs a title of at most 100 characters')
  if(!kinds.includes(t.kind))errors.push(at+' has an unknown kind')
  if(!bases.includes(t.basis))errors.push(at+' has an unknown basis')
  if(![0,1,2,3].includes(t.tier))errors.push(at+' needs a tier from 0 to 3')
  if(typeof t.want!=='string'||t.want.trim().length<20||t.want.length>800)errors.push(at+' needs a want of 20 to 800 characters')
  if(!Array.isArray(t.deps)||t.deps.some(d=>typeof d!=='string'))errors.push(at+' needs a deps array')
  if(t.refs!==undefined&&(!Array.isArray(t.refs)||t.refs.length>3||t.refs.some(r=>typeof r!=='string'||!/^https:\/\/\S+$/.test(r)||r.length>500)))errors.push(at+' has invalid refs')
  if(t.needs!==undefined&&(!Array.isArray(t.needs)||t.needs.some(n=>typeof n!=='string')))errors.push(at+' has invalid needs')
 }
 for(const t of byId.values())for(const d of t.deps??[]){
  const dep=byId.get(d)
  if(!dep)errors.push(t.id+' depends on unknown '+d)
  else if(dep.tier>t.tier)errors.push(t.id+' (tier '+t.tier+') depends on '+d+' (tier '+dep.tier+')')
  if(d===t.id)errors.push(t.id+' depends on itself')
 }
 const seen=new Set(),path=new Set()
 const visit=id=>{
  if(seen.has(id)||!byId.has(id))return
  if(path.has(id)){errors.push('Circular dependency at '+id);return}
  path.add(id)
  for(const d of byId.get(id).deps??[])visit(d)
  path.delete(id);seen.add(id)
 }
 for(const id of byId.keys())visit(id)
 return errors
}
// Raise each item to the highest tier among its dependencies, so a link
// to a later item moves the dependent later instead of failing the check.
export function lift(items){
 const byId=new Map(items.map(t=>[t.id,t])),changed=new Set()
 // Tiers only rise and stop at 3, so this ends even when links loop.
 for(let moved=true;moved;){
  moved=false
  for(const t of items){
   const need=Math.max(t.tier,...t.deps.map(d=>byId.get(d)?.tier??0))
   if(need>t.tier){t.tier=need;changed.add(t.id);moved=true}
  }
 }
 return [...changed]
}
export const ordered=items=>items.map((t,i)=>[t,i]).sort(([a,i],[b,j])=>a.tier-b.tier||i-j).map(([t])=>t)

function card({file,...item}){
 return JSON.stringify({id:item.id,title:item.title,kind:item.kind,basis:item.basis,tier:item.tier,deps:item.deps,needs:item.needs??[],want:item.want})
}
export function tasks(item){
 const {id,title,kind,deps}=item
 const specs=deps.map(d=>'design/specs/'+d+'.md')
 return [
  {id:'spec-'+id,item:id,step:'spec',role:'plan',model:'astra',...choice(kind,'spec'),pool:'any',title:(title+' · Spec').slice(0,120),deps:[],refs:item.refs??[],
   instructions:'Write the spec for wishlist item '+id+'. Follow design/guides/curator.md and write design/specs/'+id+'.md.'+
    (specs.length?' Read whichever of these dependency specs exist in the shared source when you start: '+specs.join(', ')+'. For a dependency with no spec yet, work from its wishlist entry.':'')+
    (visible(kind)?'':' This item has nothing of its own to see, so the Art direction section is optional.')+
    ' Item: '+card(item)}
 ]
}
// The final build of an item. The planner adds it only once the spec is
// accepted, together with any earlier milestones, so it can never start first.
export function build(item,deps){
 const {id,title,kind}=item
 return {id:'build-'+id,item:id,step:'build',role:'build',model:builder(kind),...choice(kind,'build'),pool:'any',title:(title+' · Build').slice(0,120),deps,refs:item.refs??[],
  instructions:'Build wishlist item '+id+'. Follow design/guides/builder.md. The spec is design/specs/'+id+'.md. Build its last milestone, which completes the coverage across the map. Earlier milestones are separate tasks that are accepted before this one starts. Item: '+card(item)}
}

// Keep a bounded number of items between spec and accepted build, so specs
// stay close to the code they describe. Add the next items in tier order.
// WORLD_OPEN_ITEMS overrides this number on the machine that runs the planner.
export const room=400
export function plan(items,board,open=room){
 const have=new Set(board.map(t=>t.id)),byId=new Map(board.map(t=>[t.id,t]))
 let active=items.filter(t=>have.has('spec-'+t.id)&&byId.get('build-'+t.id)?.stage!=='Done').length
 const added=[]
 for(const item of ordered(items)){
  if(active>=open)break
  if(have.has('spec-'+item.id))continue
  if(!item.deps.every(d=>have.has('spec-'+d)))continue
  added.push(...tasks(item))
  have.add('spec-'+item.id);active++
 }
 return added
}
// After a spec is accepted, add a task for every milestone before the last
// and the final build after them. Wait until every dependency's final build
// exists, because the board refuses unknown prerequisites.
export function stages(items,board,read){
 const byId=new Map(board.map(t=>[t.id,t])),add=[],depends=[],made=new Set()
 const exists=id=>byId.has(id)||made.has(id)
 const milestone=(item,k,n,m,deps)=>({id:'build-'+item.id+'-m'+k,item:item.id,step:'build',milestone:k,role:'build',model:builder(item.kind),...choice(item.kind,'build'),pool:'any',
  title:(item.title+' · Milestone '+k).slice(0,120),deps,refs:item.refs??[],
  instructions:('Build milestone '+k+' of '+n+' for wishlist item '+item.id+': '+m.title+'. '+m.goal+' Follow design/guides/builder.md. The spec is design/specs/'+item.id+'.md. Item: '+card(item)).slice(0,8000)})
 for(const item of ordered(items)){
  const spec=byId.get('spec-'+item.id),last=byId.get('build-'+item.id)
  if(spec?.stage!=='Done'||byId.has('build-'+item.id+'-m1'))continue
  const base=['spec-'+item.id,...item.deps.map(d=>'build-'+d)]
  if(!last){
   if(!base.slice(1).every(exists))continue
   const text=read(item.id)
   if(!text)continue
   const found=milestones(text),steps=Array.isArray(found)&&found.length?found:[{}]
   steps.slice(0,-1).forEach((m,i)=>add.push(milestone(item,i+1,steps.length,m,i?['spec-'+item.id,'build-'+item.id+'-m'+i]:base)))
   add.push(build(item,steps.length>1?[...base,'build-'+item.id+'-m'+(steps.length-1)]:base))
   made.add('build-'+item.id)
   continue
  }
  // Items posted before builds waited for their spec. Their final build
  // waits on a gate task that no worker claims until this step replaces its
  // prerequisites with the milestone chain.
  if(last.stage!=='Pending')continue
  const text=read(item.id)
  if(!text)continue
  const found=milestones(text),n=Array.isArray(found)&&found.length?found.length:1
  if(n>1)found.slice(0,-1).forEach((m,i)=>add.push(milestone(item,i+1,n,m,i?['spec-'+item.id,'build-'+item.id+'-m'+i]:base)))
  const deps=n>1?[...base,'build-'+item.id+'-m'+(n-1)]:base
  if(JSON.stringify(deps)!==JSON.stringify(last.deps))depends.push({id:'build-'+item.id,deps})
 }
 return {add,depends}
}
// Pending tasks posted before their step and kind had a choice of models.
export function share(items,board){
 const kinds=new Map(items.map(t=>[t.id,t.kind]))
 return board.filter(t=>kinds.has(t.item)&&t.stage==='Pending'&&!t.models&&choice(kinds.get(t.item),t.step).models).map(t=>t.id)
}

export async function main(){
 const items=load()
 const errors=validate(items)
 if(process.argv.includes('--lift')){
  const changed=lift(items)
  for(const [file,rows] of Object.entries(Object.groupBy(items,t=>t.file)))
   writeFileSync(join(root,file),JSON.stringify(rows.map(({file,...t})=>t),null,2)+'\n')
  console.log('Raised the tier of '+changed.length+' items')
  return
 }
 if(process.argv.includes('--check')){
  const count=(key)=>Object.entries(Object.groupBy(items,t=>t[key])).map(([k,v])=>k+' '+v.length).join(', ')
  console.log(items.length+' items. By tier: '+count('tier')+'. By kind: '+count('kind')+'. By file: '+count('file')+'.')
  if(errors.length){console.error(errors.map(e=>'- '+e).join('\n'));process.exitCode=1}
  return
 }
 if(errors.length)throw Error('Fix the wishlist first:\n'+errors.join('\n'))
 const {connect}=await import('./client.mjs')
 const {sync}=await import('./roster.mjs')
 const {repository}=await import('./repository.mjs')
 const call=connect(process.env.WORLD_URL,process.env.WORLD_KEY_FILE)
 await sync(call).catch(e=>console.error('Repository access refresh failed:',e.message.split('\n')[0]))
 const repo=repository()
 const board=(await call('board')).tasks
 if(process.argv.includes('--retire')){
  const ids=board.filter(t=>!t.item&&!t.retired&&!['Running','Done'].includes(t.stage)).map(t=>t.id)
  for(let i=0;i<ids.length;i+=500)console.log(await call('retire',{ids:ids.slice(i,i+500),summary:'Retired. The board now builds wishlist items. See design/README.md.'}))
  return
 }
 await repo.pull(call)
 const read=id=>{try{return repo.text('show','refs/world/shared:design/specs/'+id+'.md')}catch{return undefined}}
 const {add,depends}=stages(items,board,read)
 const next=[...add,...plan(items,[...board,...add],Number(process.env.WORLD_OPEN_ITEMS||room))]
 // The board refuses a request over 64 KiB, so post small batches.
 for(let i=0;i<next.length;i+=20)console.log(await call('add',{tasks:next.slice(i,i+20)}))
 for(const d of depends)console.log(await call('depends',d))
 const open=share(items,board)
 if(open.length)console.log(await call('models',{ids:open,models:choice('system','build').models}))
 if(!next.length&&!depends.length&&!open.length)console.log('Nothing to add')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main()
