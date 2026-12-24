import {fits,type Material,type Product,type Slot} from './catalogue.ts'

// Stock that can be bought, found or salvaged starts every chain. Something made
// here counts only once a whole route leads back to that, so a loop never does.
const supplied=(m:Material)=>!m.channels||m.channels.some(c=>c.kind!=='made')
export function reachable(materials:readonly Material[],products:readonly Product[]){
  const have:Material[]=[],byId=new Map(products.map(p=>[p.id,p])),forms=new Map<unknown,Material[]>()
  function add(m:Material){
    const {form}=m.properties,list=forms.get(form)??[]
    have.push(m);list.push(m);forms.set(form,list)
  }
  materials.filter(supplied).forEach(add)
  const ready=(p?:Product)=>!!p?.routes.some(r=>filled(r.slots))
  const filled=(slots:readonly Slot[])=>slots.every(s=>(typeof s.require.form==='string'?forms.get(s.require.form)??[]:have).some(m=>fits(s,m,m.def)))
  let waiting=materials.filter(m=>!supplied(m))
  for(let before=-1;before!==waiting.length;){
    before=waiting.length
    waiting=waiting.filter(m=>!ready(byId.get(m.id))||(add(m),false))
  }
  return {have:new Set(have.map(m=>m.id)),filled}
}
export function grounded(rows:readonly Product[],materials:readonly Material[],others:readonly Product[]){
  const {filled}=reachable(materials,[...others,...rows])
  return rows.every(p=>p.routes.every(r=>filled(r.slots)))
}
