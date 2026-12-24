// Acceptance checks 6 to 8 through the real crafting and inventory owners. The unit tests run
// them in Node and check.mjs runs the same code inside the game page.
import {bin} from '../../../src/things/inventory-and-ownership/graph.ts'
import {itemId,key} from '../../../src/things/inventory-and-ownership/index.ts'
import {describe} from '../../../src/things/crafting-materials/index.ts'
import {same} from './cases.mjs'

const must=(v,why)=>{if(!v)throw Error(why)}
const owner='materials-fixture',player='player',rival='materials-rival',keeper='materials-kitchener'
export const intact=d=>({state:'intact',contaminated:false,...(d.family==='food'?{spoiled:false}:{}),...(d.family==='battery'?{charge:100}:{})})
const towns=['Waterloo','Kitchener'],who={Waterloo:player,Kitchener:keeper}
const need=[{capability:'carving',level:1}],other=[{capability:'joinery',level:1}]
const route=(id,slots,needs=need)=>({id,name:'Test '+id,verb:'Make',discipline:'wood',difficulty:1,families:['materials-bench'],needs,loss:slots[0].id,slots})
const board={id:'board',name:'solid board',source:'Lumber yards',require:{solid:true,sawable:true,length_mm:{min:500}}}
const product=(id,by,routes,mass=1)=>({id,name:id.replaceAll('-',' '),use:'support',effect:{on:'shelf',field:'books',by},def:{kind:id,mass,size:[20,10,2]},routes})
const shelf=product('materials-shelf',90001,[route('board',[board]),route('plank',[{...board,require:{form:'lumber',length_mm:{min:250}}}],other)],300)
export const shelfRoute=key('materials-shelf','board')
const audited=d=>key('materials-audit-'+d.id.replaceAll('/','-'),'all')
// One route for each definition, asking for its form and everything measured about it.
function audit(d,i){
  const [length_mm,width_mm,thickness_mm]=d.def.size,require={...d.properties,mass_g:d.def.mass,length_mm,width_mm,thickness_mm}
  const slot={id:'stock',name:'stock',source:'anywhere',require}
  return product(JSON.parse(audited(d))[0],91000+i,[route('all',[slot]),route('again',[slot],other)])
}
const store=(town,name)=>itemId(owner,town+'/'+name)

export function fixture({inventory,crafting,materials,runtime,home,body}){
  const off=[],events=[],faults={tip:0,open:true}
  let n=0
  const anchor=town=>'materials/'+town
  const place=town=>town==='Waterloo'?{anchor:anchor(town),city:home.city,room:home.room,level:home.level}:{anchor:anchor(town),city:town,room:'materials-shop',level:0}
  function install(){
    const large=bin([3000,2000,2000],100000000,2000)
    inventory.register(owner,1,{units:towns.flatMap(town=>['input','output'].map(name=>({key:town+'/'+name,owner:'materials-shop',
      def:{kind:'materials-store',mass:20000,size:[3100,2100,2100],fixed:true,bins:{main:large}},place:{anchor:'materials-stores',offsite:true}})))})
    off.push(crafting.registerStations(owner,1,towns.map(town=>({id:anchor(town),family:'materials-bench',place:place(town),base:{...home.point,y:home.feet.y},point:home.point,slots:2,
      tools:[{id:'gouge',capability:'carving',level:3},{id:'saw',capability:'joinery',level:3}],
      input:{unit:store(town,'input'),slot:'main'},output:{unit:store(town,'output'),slot:'main'},sample:()=>({open:faults.open,power:true,permitted:true,tip:faults.tip})}))))
    off.push(crafting.registerRecipes(owner,1,[shelf,...materials().list().map(audit)]))
    off.push(crafting.registerActor(rival,{read:body}))
    off.push(crafting.registerActor(keeper,{read:()=>({...body(),city:'Kitchener',room:'materials-shop',level:0,ready:true})}))
    off.push(crafting.subscribe({},e=>events.push(e)))
  }
  // Permission to use a unit can only be given through whoever issued it.
  function commit(actor,changes,producer=owner){
    const q={producer,serial:inventory.serial(producer),actor,minute:0,expected:{},changes},plan=inventory.preview(q)
    must(plan.status==='valid','fixture '+plan.reason)
    must(inventory.commit({...q,expected:plan.expected}).status==='committed','fixture')
  }
  // A material owner issues its stock through crafting, and states its condition.
  function supply(kind,town='Waterloo',state={},actor=who[town]){
    const d=materials().get(kind).definition
    const r=crafting.supply(actor,'materials/'+inventory.serial('crafting-system')+'/'+ ++n,kind,actor,{parent:store(town,'input'),slot:'main'},'materials fixture',undefined,undefined,describe(1,{...intact(d),...state}))
    must(r.status==='committed','supply '+r.reason)
    return r.id
  }
  const away=id=>commit(inventory.get(id).owner,[{id,kind:'move',place:{anchor:'materials-away',offsite:true}}])
  const clear=()=>{for(const town of towns)for(const name of ['input','output'])for(const v of inventory.contents(store(town,name)))away(v.id)}
  const at=anchor('Waterloo'),preview=(pins,actor=player)=>materials().preview(actor,at,shelfRoute,pins)
  const journal=()=>inventory.audit().sequence,ids=p=>p.chosen?.map(c=>c.id)
  const next=()=>crafting.nextStart(player)
  function stale(name,change,A,B){
    const p=preview();same(ids(p),[A],name)
    change()
    const before=journal(),starts=events.filter(e=>e.type==='started').length,serial=next()
    same([materials().validate(p.plan).status,materials().confirm(p.plan,serial).status],['stale','stale'],name)
    // Crafting itself also turns the old plan down.
    same(crafting.start(p.plan.work,serial).status,'refused',name)
    same([journal(),events.filter(e=>e.type==='started').length,next(),inventory.get(B)?.revision],[before,starts,serial,inventory.get(B)?.revision],name)
    must(inventory.get(B)&&crafting.job(key(player,serial))===undefined,name)
    return materials().validate(p.plan).reason
  }
  const api={
    install,events,faults,supply,clear,store,preview,next,key,shelfRoute,
    commits:journal,
    uninstall(){while(off.length)off.pop()()},
    // Interrupted starts, stale stock, then one accepted start with a pinned board.
    six(){
      clear()
      runtime.force(99)
      const report={},A=supply('lumber/eastern-white-pine/2'),B=supply('lumber/sugar-maple/2'),C=supply('plywood/eastern-white-pine/2')
      let p=preview(),before=journal(),jobs=events.length
      same([p.status,ids(p),p.grams,p.cents,p.plan.grams,p.plan.cents],['complete',[A],400,120,400,120],'shelf')
      same(p.rejected.map(r=>[r.id,r.reason,r.failures[0].property]),[[C,'properties','solid']],'rejected')
      // Looking and holding change nothing.
      for(let i=0;i<50;i++)preview();runtime.advance(.6)
      same([journal(),events.length],[before,jobs],'hold')
      const broken={}
      for(const name of ['cancel','miss','closed']){
        const serial=next(),r=materials().confirm(preview().plan,serial)
        same(r.status,'started',name)
        if(name==='miss')faults.tip=.03
        for(let i=0;i<20;i++)runtime.advance(.05)
        if(name==='cancel')crafting.cancel(key(player,serial))
        if(name==='closed'){faults.open=false;runtime.advance(.05)}
        faults.tip=0;faults.open=true
        broken[name]=crafting.job(key(player,serial)).status
        same([journal(),inventory.get(A).revision,inventory.get(B).revision],[before,p.chosen[0].revision,inventory.get(B).revision],name)
      }
      same(broken,{cancel:'cancelled',miss:'missed',closed:'cancelled'},'interrupted')
      same(ids(preview()),[A],'retry')
      const back={parent:store('Waterloo','input'),slot:'main'}
      report.stale={
        reach:stale('reach',()=>away(A),A,B),
        revision:(()=>{commit(player,[{id:A,kind:'move',place:back}]);return stale('revision',()=>commit(player,[{id:A,kind:'move',place:back}]),A,B)})(),
        reserved:(()=>{
          commit(player,[{id:A,kind:'grant',recipient:rival,uses:['convert']}],'crafting-system')
          let job
          const why=stale('reserved',()=>{
            const mine=preview({board:A},rival);same(mine.status,'complete','rival')
            job=materials().confirm(mine.plan,crafting.nextStart(rival));same(job.status,'started','rival')
          },A,B)
          crafting.cancel(job.job.id)
          return why
        })(),
        retired:stale('retired',()=>{
          const serial=crafting.nextStart(rival)
          same(materials().confirm(preview({board:A},rival).plan,serial).status,'started','use')
          for(let i=0;i<60;i++)runtime.advance(.05)
          must(!inventory.get(A),'A is used')
        },A,B)
      }
      // A change after the start stops the work and leaves the other board alone.
      const D=supply('lumber/eastern-white-pine/2');p=preview();same(ids(p),[D],'second pine')
      let serial=next()
      same(materials().confirm(p.plan,serial).status,'started','late');runtime.advance(1)
      commit(player,[{id:D,kind:'move',place:back}]);before=journal();runtime.advance(2)
      same([crafting.job(key(player,serial)).reason,journal(),!!inventory.get(B),!!inventory.get(D)],['stock',before,true,true],'late')
      // The pinned maple, twice, as one operation.
      p=preview({board:B});same([ids(p),p.grams,p.cents,p.chosen[0].pinned],[[B],700,320,true],'pinned')
      serial=next();before=journal()
      const twice=[1,2].map(()=>materials().confirm(p.plan,serial))
      same(twice.map(r=>[r.status,r.job.id]),[['started',key(player,serial)],['duplicate',key(player,serial)]],'twice')
      same(journal(),before,'start');jobs=events.filter(e=>e.type==='started'&&e.actor===player).length
      for(let i=0;i<60;i++)runtime.advance(.05)
      same([journal()-before,!!inventory.get(B),!!inventory.get(D),!!inventory.get(C)],[1,false,true,true],'made')
      same(inventory.history(B).filter(e=>e.terms.sale).length,0,'purchase')
      const again=materials().confirm(p.plan,serial)
      same([again.status,again.job.status,again.job.result.used],['duplicate','made',[B]],'receipt')
      report.saved={plan:p.plan,serial,item:again.job.result.item,commits:journal()}
      // No route to a gun gets in, alone or beside a harmless one.
      const gun=change=>{try{crafting.registerRecipes('materials-gun',1,[change(structuredClone({...shelf,id:'materials-stand',name:'stand',def:{...shelf.def,kind:'materials-stand'},effect:{...shelf.effect,by:90002}}))]);return 'registered'}catch(e){return e.message}}
      report.guns=[gun(p=>({...p,name:'pistol stand'})),gun(p=>{p.routes[1].name='Fit a gun barrel';return p}),gun(p=>{p.routes[1].slots[0].name='rifle receiver';return p}),gun(p=>({...p,use:'shoot'}))]
      same(report.guns,['prohibited','prohibited','prohibited','result'],'guns')
      same([crafting.result('materials-stand'),materials().preview(player,at,key('materials-stand','board')).status],[undefined,'unavailable'],'gun route')
      runtime.force()
      return report
    },
    // After a reload crafting still has its one result, and the old preview starts nothing.
    reloaded({plan,serial,item,commits}){
      const r=materials().confirm(plan,serial),before=events.length
      same([materials().validate(plan).status,r.status,r.job.result.item,!!inventory.get(item)],['stale','duplicate',item,true],'reload')
      same([materials().confirm(plan,next()).status,journal(),events.slice(before).filter(e=>e.type==='started').length],['stale',commits,0],'old preview')
      return {status:r.status,item}
    },
    // Every definition found and used in both cities, from stock and sources of their own.
    eight(){
      clear()
      const rows=materials().list(),report={offers:0,refused:0,matched:0,pairs:new Set()},records=[],quiet=events.length
      const owned={Waterloo:new Map(),Kitchener:new Map()},scene=journal()
      for(const town of towns)for(const d of rows)for(const cls of d.sources){
        const id=key(town,d.id,cls),source={id,city:town,class:cls,stock:1},opportunity={id:'1',source:id,city:town,stock:1,kind:d.id,draw:0}
        const candidate={kind:d.id,substance:d.family+'/'+d.variant,size:[...d.def.size],grams:d.def.mass,usable:d.properties.usable_length_mm??d.properties.usable_mass_g,left:1,condition:intact(d)}
        const offer=materials().offer(source,candidate,opportunity)
        same([offer.status,offer.kind,offer.city,offer.draw],['offered',d.id,town,0],id)
        report.offers++;report.pairs.add(key(town,d.id))
        owned[town].set(id,{source,candidate,opportunity,offer})
        if(cls===d.sources[0]){
          const books={...source,id:id+'/books',class:'book-return'},no=materials().offer(books,candidate,{...opportunity,source:books.id})
          same([no.status,no.reason],['refused','class'],'books');report.refused++
        }
        const wrong=materials().offer({...source,city:towns.find(t=>t!==town)},candidate,opportunity)
        same([wrong.status,wrong.reason],['refused','municipality'],'town')
      }
      same([report.offers,journal()],[2*rows.reduce((n,d)=>n+d.sources.length,0),scene],'nothing issued')
      // Real stock in both benches, every definition at once.
      const kept={}
      for(const town of towns)kept[town]=new Map(rows.map(d=>[d.id,supply(d.id,town)]))
      const visit=(town,list=rows)=>{
        for(const d of list){
          const p=materials().preview(who[town],anchor(town),audited(d))
          same([p.status,ids(p),p.grams,p.cents],['complete',[kept[town].get(d.id)],d.def.mass,d.cents],town+' '+d.id);report.matched++
          same(materials().validate(p.plan).status,'complete',d.id)
        }
      }
      api.visit=visit;towns.forEach(t=>visit(t))
      // Taking Waterloo's stock away leaves Kitchener's as it was.
      const gone=rows.filter((_,i)=>i%17===0)
      for(const d of gone){
        away(kept.Waterloo.get(d.id))
        const p=materials().preview(player,at,audited(d))
        same([p.status,p.missing[0].options.map(o=>o.id)],['incomplete',[d.id]],'gone')
      }
      visit('Kitchener')
      for(const d of gone){
        const left={...owned.Waterloo.get(key('Waterloo',d.id,d.sources[0]))},twin=owned.Kitchener.get(key('Kitchener',d.id,d.sources[0]))
        left.candidate={...left.candidate,left:0}
        same([materials().offer(left.source,left.candidate,left.opportunity).reason,materials().offer(twin.source,twin.candidate,twin.opportunity).status],['depleted','offered'],'depleted')
        commit(player,[{id:kept.Waterloo.get(d.id),kind:'move',place:{parent:store('Waterloo','input'),slot:'main'}}])
      }
      // A kind of place nobody has told the player about stays out of the hints.
      const off=materials().registerReveal((actor,source)=>actor!==player||source!=='lab-leftovers')
      const load=rows.find(d=>d.id==='surplus/load-cell/1');away(kept.Waterloo.get(load.id))
      report.hints=materials().preview(player,at,audited(load)).missing[0].options[0].sources
      off();same(report.hints,['design-team-leftovers'],'hint')
      commit(player,[{id:kept.Waterloo.get(load.id),kind:'move',place:{parent:store('Waterloo','input'),slot:'main'}}])
      report.pairs=report.pairs.size
      same([rows.length,report.pairs,report.refused],[204,408,408],'coverage')
      same(events.length,quiet,'no work')
      records.push(...[...owned.Waterloo.values(),...owned.Kitchener.values()])
      api.again=()=>{
        towns.forEach(t=>visit(t))
        for(const r of records)same(materials().offer(r.source,r.candidate,r.opportunity),r.offer,'repeat')
        return report.matched
      }
      return report
    }
  }
  return api
}

// Source owners keep their own draws. This one hands them out once and counts them.
export function sources(saved=[]){
  const records=new Map(saved.map(r=>[r.id,r]))
  let drawn=0
  return {records,drawn:()=>drawn,open(id,make){
    if(!records.has(id)){records.set(id,{...make(),id});drawn++}
    return records.get(id)
  }}
}
const found={'wire/copper/1':['wreck-harness',7500],'metal/aluminium/1':['wreck-body',2000],'surplus/thermal-array/1':['lab-leftovers',250]}
export function nominate(service,kind,cls,change={}){
  const d=service.get(kind).definition
  return [{id:kind,city:'Waterloo',class:cls,stock:1},{kind,substance:d.family+'/'+d.variant,size:[...d.def.size],grams:d.def.mass,
    usable:d.properties.usable_length_mm??d.properties.usable_mass_g,left:1,condition:intact(d),...change}]
}
export function seven(service,owner=sources()){
  const report={}
  for(const [kind,[cls,limit]] of Object.entries(found)){
    const [source,candidate]=nominate(service,kind,cls)
    let passes=0,last=-1
    for(let draw=0;draw<10000;draw++){
      const r=service.offer(source,candidate,{id:String(draw),source:kind,city:'Waterloo',stock:1,kind,draw})
      if(r.status==='offered'){passes++;last=draw;same(r.def.kind,kind,'kind')}
      else same([r.status,r.reason],['none','absent'],kind+' '+draw)
    }
    same([passes,last],[limit,limit-1],kind);report[kind]=[passes,last]
    const saved=owner.open(kind+'#'+last,()=>({source:kind,city:'Waterloo',stock:1,kind,draw:last}))
    same(service.offer(source,candidate,saved).status,'offered','saved')
  }
  const [source,candidate]=nominate(service,'metal/aluminium/1','wreck-body'),base={id:'x',source:source.id,city:'Waterloo',stock:1,kind:candidate.kind,draw:0}
  const why=(s={},c={},o={})=>{const r=service.offer({...source,...s},{...candidate,...c},{...base,...o});return r.reason??r.status}
  const steel=service.get('metal/mild-steel/1').definition
  const [tree,panel]=nominate(service,'plywood/white-oak/1','tree')
  report.refused={
    under:why({},{},{draw:-1}),over:why({},{},{draw:10000}),part:why({},{},{draw:.5}),missing:why({},{},{draw:undefined}),
    changed:why({},{kind:'metal/mild-steel/1',substance:'metal/mild-steel',grams:steel.def.mass}),
    tree:service.offer(tree,panel,{id:'t',source:tree.id,city:'Waterloo',stock:1,kind:panel.kind,draw:0}).reason,
    small:(()=>{const [s,c]=nominate(service,'metal/aluminium/4','wreck-body',{size:[100,50,2],grams:27});return service.offer(s,c,{id:'s',source:s.id,city:'Waterloo',stock:1,kind:c.kind,draw:0}).reason})(),
    substance:why({},{substance:'metal/mild-steel'}),town:why({},{},{city:'Kitchener'}),nobody:why({id:' '}),restocked:why({stock:2}),
    empty:why({},{},{manifest:[]}),none:why({},{},{manifest:[{unit:'u',kind:candidate.kind,count:0,condition:candidate.condition}]}),
    depleted:why({},{left:0}),broken:why({},{condition:{...candidate.condition,state:'broken'}}),unknown:why({},{kind:'metal/tin/1'})
  }
  same(report.refused,{under:'draw',over:'draw',part:'draw',missing:'draw',changed:'changed',tree:'class',small:'size',substance:'substance',town:'municipality',nobody:'identity',restocked:'stock',
    empty:'empty',none:'empty',depleted:'depleted',broken:'broken',unknown:'missing'},'refused')
  same(service.offer(source,candidate,{...base,draw:undefined}).status,'unavailable','no draw')
  const sure=service.offer(source,candidate,{...base,draw:9999,manifest:[{unit:'bracket',kind:candidate.kind,count:1,condition:candidate.condition}]})
  same([sure.status,sure.unit,sure.draw,sure.def.condition],['offered','bracket',undefined,'materials 1: intact, clean'],'manifest')
  report.saved=[...owner.records.values()];report.drawn=owner.drawn()
  return report
}
export function sevenAgain(service,saved){
  const owner=sources(saved)
  for(const [kind,[cls,limit]] of Object.entries(found)){
    const [source,candidate]=nominate(service,kind,cls),record=owner.open(kind+'#'+(limit-1),()=>{throw Error('drawn again')})
    same([service.offer(source,candidate,record).status,record.draw],['offered',limit-1],'reopened')
    same(service.offer(source,{...candidate,kind:kind.replace('/1','/2')},record).reason,service.get(kind.replace('/1','/2')).found?'changed':'missing','swapped')
  }
  return owner.drawn()
}
