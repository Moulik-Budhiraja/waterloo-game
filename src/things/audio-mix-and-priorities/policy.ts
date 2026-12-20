import type {Admitted,Bus,Candidate,MixInfo,Role,Spoken} from '../audio-system/index.ts'
import type {SoundAssets} from '../sound-asset-pipeline/index.ts'

const roles:Record<Role,number>={danger:40,addressed:30,player:25,programme:20,environment:15,ordinary:10,background:0}
const routes:Record<Bus,number>={speech:0,effects:10,ambience:15,music:10,radio:20,interface:25,vehicles:10}
const priority=(q:Candidate)=>Math.min(40,Math.max(0,q.priority))
const rank=(q:Candidate)=>Math.max(priority(q),q.role?roles[q.role]:q.crowd?0:routes[q.bus],
  q.bus==='speech'&&q.address==='player'?30:0)
const compare=(a:string,b:string)=>a<b?-1:a>b?1:0
export function select(list:Candidate[],limit:number){
  list.sort((a,b)=>rank(b)-rank(a)||priority(b)-priority(a)||b.gain-a.gain||
    compare(a.owner,b.owner)||compare(a.key,b.key))
  return list.slice(0,limit).map(q=>q.id)
}

export type Catalogue=Pick<SoundAssets,'lookup'|'verifyRights'>
const targets:Record<Bus,number>={speech:-20,effects:-24,ambience:-21,music:-23,radio:-22,interface:-28,vehicles:-23}
export function audit(assets:Catalogue|undefined,bus:Bus,{record:r,crowd}:MixInfo){
  if(crowd&&bus!=='speech'&&bus!=='ambience')throw Error('Invalid crowd route')
  if(!r)return
  const found=assets?.lookup(r.assetId,r.revision)
  const broadcast=r.category==='speech'&&bus==='radio'&&r.broadcast===true
  if(!found?.available||!found.deliveries.length||!Number.isSafeInteger(r.revision)||r.revision<1||
    !assets?.verifyRights(r.assetId,r.revision).approved||!Number.isFinite(r.lufs)||
    (!broadcast&&r.category!==bus)||Math.abs(r.lufs-targets[r.category])>1||
    found.deliveries.some(d=>d.revision!==r.revision||d.category!==r.category||d.bus!==r.category||
      d.lufs!==r.lufs||!Number.isFinite(d.dbtp)||d.dbtp> -2))throw Error('Unapproved or mismatched mix recording')
}

// The legacy bank still goes through SoundAssets.core, including its exact
// migration digest gate. Do not turn pending measurements into approvals.
export function coreRoutes(assets:Catalogue){
  for(const assetId of ['park','creek','road','hall','feet']){
    const entry=assets.lookup(assetId),bus=assetId==='feet'?'effects':'ambience'
    if(!entry.available||!entry.deliveries.length)throw Error('Missing core route '+assetId)
    for(const d of entry.deliveries){
      if(d.category!==bus||d.bus!==bus||!d.areas.includes('core')||
        !Number.isFinite(d.lufs)||!Number.isFinite(d.dbtp))throw Error('Invalid core route '+assetId)
      if(d.status==='reviewed')audit(assets,bus,{record:{assetId,revision:d.revision,category:bus,lufs:d.lufs}})
    }
  }
}

type Watch={provider:Spoken,revision:number,occurrence:number,active:boolean,next:number,remove:()=>void}
// A service issues one unique sequence per actual admission. No caption state
// or sample amplitude participates in this union of half-open spoken spans.
export class Speech {
  private watches=new Map<number,Watch>()
  private hold=0
  private talking=false
  radio=1
  crowd=1
  clear(){
    for(const [id] of this.watches)this.forget(id)
    this.hold=0;this.talking=false;this.radio=this.crowd=1
  }
  private forget(sequence:number){
    const watch=this.watches.get(sequence)
    this.watches.delete(sequence)
    try{watch?.remove()}catch{}
  }
  resolve(time:number,live:Admitted[],reset:boolean,refresh:()=>void){
    if(reset)this.clear()
    let active=false,next=Infinity
    const keep=new Set<number>()
    for(const {bus,gain,mix,sequence} of live){
      if(bus!=='speech'||mix?.address!=='player'||mix.crowd||!(gain>0&&Number.isFinite(gain)))continue
      const provider=mix.spoken
      if(!provider){active=true;continue}
      try{
        let watch=this.watches.get(sequence)
        if(watch?.provider!==provider){
          this.forget(sequence)
          const remove=provider.subscribe(()=>{
            if(watch&&this.watches.get(sequence)===watch)refresh()
          })
          watch={provider,remove,revision:-1,occurrence:-1,active:false,next:Infinity}
          this.watches.set(sequence,watch)
        }
        keep.add(sequence)
        const span=provider.read(time,sequence)
        if(!span||!Number.isSafeInteger(span.revision)||span.revision<0||
          !Number.isSafeInteger(span.occurrence)||span.occurrence<0)continue
        // A late delivery from before a seek cannot shorten the current
        // phrase, extend it beyond its deadline or move its next wake.
        if(span.revision>watch.revision||span.revision===watch.revision&&span.occurrence>=watch.occurrence){
          watch.revision=span.revision;watch.occurrence=span.occurrence
          watch.active=span.active===true&&typeof span.phrase==='string'&&!!span.phrase.trim()
          watch.next=span.next!==undefined&&Number.isFinite(span.next)&&span.next>time?span.next:Infinity
        }
        if(watch.next>time){
          active||=watch.active
          next=Math.min(next,watch.next)
        }
      }catch{/* A missing clock never asserts speech. */}
    }
    for(const id of this.watches.keys())if(!keep.has(id))this.forget(id)
    if(active)this.hold=0
    else if(this.talking)this.hold=time+.12
    this.talking=active
    const held=time+1e-9<this.hold
    if(held)next=Math.min(next,this.hold)
    this.radio=active||held ? .25 : 1
    this.crowd=active||held ? .5 : 1
    return {radio:this.radio,crowd:this.crowd,next}
  }
}
