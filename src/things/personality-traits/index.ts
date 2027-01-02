// Stable personality traits. Pure catalogue, assignment and sums, plus the
// service that reads them through resident-model. design/specs/personality-traits.md
import {random} from '../../geo.ts'
import {seed,type Change,type Residents} from '../resident-model/index.ts'

type Routine=Partial<Record<'wake'|'lead'|Activity,number>>
export type Activity='household'|'shopping'|'social'|'sport'|'active'|'passive'
export type Style='casual'|'athletic'|'workwear'|'classic'|'outdoors'|'street'|'tailored'|'thrift'
export type Family='social'|'sport'|'active'|'passive'
type Row=[id:string,weight:number,from:number,axis:''|'r+'|'r-'|'i+'|'i-',excludes:string,
  sums:[courage:number,call:number,talk:number,retell:number],routine:Routine,style:Style,
  hobby:string,family:Family,trigger:string,motion:string,line:string]
// IDs are permanent because saves store them. Each exclusion is written once,
// on its earlier row. Courage and talk are hundredths, call and retell are per
// 1,000, wake and lead are minutes and the activities are per 1,000.
const rows:Row[]=[
 ['brave',10,3,'r+','timid anxious',[30,40,5,0],{sport:60},'outdoors','climbing','sport','bump','palms',"I'd rather find out than wonder."],
 ['timid',10,3,'r-','outgoing bossy',[-30,60,-25,-60],{social:-60,passive:60},'casual','jigsaws','passive','meet','shrink',"Oh. Hi. Sorry, was I in your way?"],
 ['hot-headed',10,3,'r+','calm patient',[25,-60,5,40],{sport:40},'street','boxing','sport','traffic','jab',"People drive like maniacs and I tell them so."],
 ['calm',10,5,'','anxious dramatic',[0,40,0,-40],{passive:40,wake:-15},'classic','tai chi','active','traffic','palms',"No rush. It'll still be there in ten minutes."],
 ['anxious',10,5,'r-','carefree',[-20,80,-10,20],{social:-40,lead:6},'casual','journaling','passive','idle','watch',"I keep thinking I left the stove on."],
 ['carefree',10,3,'','perfectionist punctual',[5,-60,10,0],{active:60,lead:-4},'street','longboarding','active','green','dance',"I never plan a weekend. It plans itself."],
 ['stubborn',10,3,'r+','easygoing',[15,-20,-5,0],{household:30},'workwear','old radios','passive','bump','cross',"Once I say no, that's it. Ask anyone."],
 ['easygoing',15,3,'','grumpy competitive',[-5,0,10,-20],{social:40},'casual','disc golf','active','bump','laugh',"Whatever you guys pick is fine by me."],
 ['dramatic',5,5,'i+','stoic',[-10,40,25,60],{social:40},'thrift','community theatre','social','crowd','jab',"Everything happens to me. Everything."],
 ['stoic',10,13,'r+','cheerful',[20,0,-25,-60],{social:-30,household:30},'workwear','woodcarving','passive','wet','cross',"It's fine."],
 ['cheerful',15,3,'i+','grumpy gloomy',[0,20,20,10],{social:50},'casual','ukulele','passive','meet','wave',"Good to see a friendly face out here!"],
 ['grumpy',10,13,'i-','',[10,-30,-15,20],{social:-50,passive:30},'classic','crosswords','passive','crowd','cross',"They're always digging up some road, eh?"],
 ['gloomy',5,13,'i-','playful',[-10,0,-20,0],{social:-40,passive:50},'street','sad records','passive','wet','shrink',"It always rains on the weekend."],
 ['playful',15,3,'i+','serious',[0,-20,15,10],{active:40},'street','juggling','active','idle','dance',"I bet I can make you laugh in ten seconds."],
 ['serious',10,13,'','goofy',[5,30,-15,-40],{household:30,passive:-40},'tailored','chess','passive','sit','watch',"I don't really do small talk. What is it?"],
 ['goofy',10,3,'i+','',[-5,-20,20,10],{social:30},'thrift','magic tricks','social','sit','laugh',"I once wore two different shoes for a whole day."],
 ['outgoing',15,3,'i+','shy loner',[5,20,30,30],{social:120,passive:-80},'street','trivia nights','social','crowd','wave',"I know half the people on this street."],
 ['shy',15,3,'i-','flirty bossy',[-10,20,-30,-60],{social:-80,passive:60},'casual','model trains','passive','crowd','shrink',"Sorry, I'm not great at this. Talking, I mean."],
 ['loner',10,13,'i-','party-animal family-first',[10,-40,-30,-80],{social:-140,active:60},'outdoors','night photography','active','alone','gaze',"I like a place better once everyone's gone."],
 ['mean',5,13,'r+','kind',[15,-80,0,40],{social:-40},'street','online arguments','passive','meet','cross',"Can I help you, or are you just standing there?"],
 ['kind',15,3,'','selfish',[5,60,10,-20],{social:30,household:20},'casual','baking for neighbours','social','bump','brush',"If I find a dropped mitt, I put it on a fence post."],
 ['selfish',5,13,'','generous',[-10,-80,0,0],{household:-120},'tailored','online auctions','passive','food','cross',"If there's one slice left, it's mine."],
 ['gossipy',10,13,'i+','private',[-5,30,25,200],{social:60},'street','people-watching','active','crowd','scan',"I hear everything. I just can't keep it in."],
 ['private',10,13,'i-','flirty',[5,-20,-25,-150],{social:-30},'classic','genealogy','passive','sit','cross',"I'd rather not get into it."],
 ['flirty',10,18,'i+','',[-5,0,20,10],{social:60},'tailored','salsa','social','sit','wave',"I'm told I wink too much."],
 ['bossy',5,5,'r+','',[15,20,10,20],{household:30},'tailored','coaching','sport','crowd','palms',"Somebody has to be in charge. It's usually me."],
 ['honest',15,5,'','sneaky',[0,60,0,-80],{household:20},'classic','refereeing','sport','shop','palms',"If they give me too much change, I go back."],
 ['sneaky',5,5,'','',[-5,-120,0,30],{social:20,lead:-2},'street','lock puzzles','passive','shop','scan',"I was never here, okay?"],
 ['suspicious',10,13,'','trusting',[0,50,-15,20],{passive:30},'workwear','scanner listening','passive','alone','scan',"I write down licence plates. You never know."],
 ['trusting',10,3,'','',[-5,20,10,0],{social:30},'casual','pen pals','passive','alone','wave',"I never lock my bike. Nobody's touched it yet."],
 ['tidy',15,3,'','messy',[0,20,0,0],{household:160,wake:-15},'classic','closet organizing','passive','mess','brush',"I pick up other people's litter. I can't help it."],
 ['messy',15,3,'','perfectionist',[0,-10,5,0],{household:-200},'thrift','finger painting','passive','food','brush',"Don't ever look in my bag. Things live in there."],
 ['lazy',15,5,'','energetic workaholic ambitious early-bird',[-10,-60,0,0],{household:-160,sport:-120,passive:160,wake:30},'casual','couch gaming','passive','sit','stretch',"I'll take the bus for one stop. No regrets."],
 ['energetic',15,3,'','',[0,-10,10,0],{sport:140,passive:-100,wake:-20},'athletic','pickup basketball','sport','idle','stretch',"I can run ten kilometres and still be wired."],
 ['workaholic',10,18,'','party-animal',[0,-20,-10,-20],{social:-60,passive:-120,lead:6,wake:-20},'tailored','spreadsheets','passive','food','watch',"I answer email in the shower. I'm not proud of it."],
 ['ambitious',10,13,'r+','',[5,0,5,0],{passive:-80,household:-20},'tailored','side projects','passive','early','watch',"I've got a five-year plan and I'm on year two."],
 ['competitive',10,5,'r+','',[15,-20,5,10],{sport:100},'athletic','ladder leagues','sport','green','stretch',"I don't play for fun. I play to win."],
 ['perfectionist',10,5,'','',[-5,10,-5,0],{household:100,lead:4},'tailored','calligraphy','passive','shop','brush',"One crooked tile and I can't look away."],
 ['patient',15,5,'','impatient',[-5,20,5,-20],{active:30},'outdoors','fishing','active','traffic','cross',"The light will change. It always does."],
 ['impatient',10,5,'','',[10,-40,-5,10],{lead:-3,passive:-40},'street','speed cubing','passive','traffic','watch',"Every red light lasts a year."],
 ['punctual',10,5,'','scatterbrained',[0,20,0,0],{lead:10},'classic','train timetables','passive','idle','scan',"Ten minutes early is on time."],
 ['scatterbrained',10,5,'','',[-5,-10,5,10],{lead:-5,household:-60},'thrift','half-finished knitting','passive','shop','watch',"I go out for milk and come home with a lamp."],
 ['early-bird',15,5,'','night-owl',[0,10,5,0],{wake:-75,sport:30},'athletic','sunrise walks','active','early','stretch',"I'm up at five. Best part of the day."],
 ['night-owl',15,13,'','',[5,-10,5,10],{wake:90,passive:60},'street','late-night radio','passive','late','gaze',"I don't really wake up until dark."],
 ['outdoorsy',15,3,'','homebody',[10,10,0,0],{active:200,passive:-120},'outdoors','birdwatching','active','green','gaze',"I can tell a hawk from a crow by the wings."],
 ['homebody',15,3,'','party-animal',[-10,20,-10,-10],{active:-120,social:-40,household:60,passive:120},'casual','slow cooking','passive','late','stretch',"A good evening is one where I don't go out."],
 ['sporty',15,3,'','clumsy',[15,0,5,0],{sport:260,passive:-80},'athletic','shinny','sport','idle','jab',"If there's a puck and a patch of ice, I'm there."],
 ['clumsy',10,3,'','',[-10,10,5,0],{sport:-60},'casual','pottery','passive','mess','laugh',"I drop a coffee about once a week."],
 ['nerdy',15,5,'','',[-10,10,10,0],{passive:80,social:-20},'thrift','tabletop campaigns','social','idle','palms',"Do you want the short version or the interesting one?"],
 ['bookish',15,5,'','',[-10,10,-10,-10],{passive:100,sport:-40},'classic','library holds','passive','sit','gaze',"I read while I walk. I've hit two poles."],
 ['artistic',15,3,'','',[-5,0,5,0],{active:40,passive:20},'thrift','street sketching','active','wet','gaze',"I can look at the light on old brick for hours."],
 ['musical',15,3,'','',[-5,0,5,0],{passive:40,social:20},'street','garage band','social','traffic','dance',"I've had the same four chords in my head all day."],
 ['handy',10,13,'','',[10,20,0,0],{household:120},'workwear','woodworking','passive','mess','scan',"Give me a loose hinge and five minutes."],
 ['foodie',15,5,'','',[0,0,10,10],{shopping:80,social:30},'thrift','dumpling making','passive','food','gaze',"I have opinions about noodles. Strong ones."],
 ['dog-lover',15,3,'','',[0,20,5,0],{active:120},'outdoors','dog park visits','active','dog','wave',"I stop for every dog. Every single one."],
 ['frugal',15,13,'','generous',[-5,0,0,0],{shopping:-60,household:60},'thrift','coupon clipping','passive','shop','cross',"Six dollars for a muffin? I'll make my own."],
 ['generous',10,5,'','',[0,40,10,0],{shopping:40,social:30},'casual','toy drives','social','food','palms',"I buy too many so I can give some away."],
 ['devout',10,13,'','',[5,40,0,-20],{social:40,passive:-40,wake:-10},'classic','choir','social','early','gaze',"I like to start the day with a quiet prayer."],
 ['party-animal',10,18,'i+','',[0,-20,25,30],{social:200,wake:60,household:-80},'street','house shows','social','late','dance',"If there's music on somewhere tonight, I'll find it."],
 ['family-first',15,18,'','',[5,60,10,0],{household:60,social:40,active:20},'casual','board game nights','social','late','watch',"Sunday dinner with the family is not optional."],
]
export type Trait=Readonly<{id:string,weight:number,from:number,axis:Row[3],excludes:readonly string[],
  courage:number,call:number,talk:number,retell:number,routine:Readonly<Routine>,style:Style,
  hobby:string,family:Family,trigger:string,motion:string,line:string}>
export const catalogue:readonly Trait[]=Object.freeze(rows.map(([id,weight,from,axis,,[courage,call,talk,retell],routine,style,hobby,family,trigger,motion,line])=>{
  const excludes=rows.flatMap(([other,,,,list])=>
    list.split(' ').includes(id)||rows.find(r=>r[0]===id)![4].split(' ').includes(other)?[other]:[])
  return Object.freeze({id,weight,from,axis,excludes:Object.freeze(excludes),courage,call,talk,retell,
    routine:Object.freeze(routine),style,hobby,family,trigger,motion,line})
}))
const byId=new Map(catalogue.map(t=>[t.id,t]))

// The key, age and base numbers are the only inputs. Never read the name,
// background, language, neighbourhood, income, job, household or appearance.
export type Subject={id:string,age:number,personality:{resolve:number,interest:number}}
const version=1
const draw=(...parts:string[])=>random(seed(JSON.stringify(['personality-traits',version,...parts])))()
// Authored people whose roles must read correctly. Everyone else is derived.
const pins=new Map([
  ['p0001',['kind','scatterbrained','workaholic']],
  ['p0002',['bookish','honest','patient']],
  ['p0003',['bookish','easygoing','trusting']]
])
const stage=(age:number)=>age>=18?3:age>=13?2:age>=3?1:0
// One more than the usual number at each stage.
const limit=(age:number)=>[0,2,3,4][stage(age)]

export function derive({id,age,personality}:Subject,table=catalogue){
  if(age<3)return []
  const pinned=pins.get(id)
  if(pinned)return [...pinned]
  const ranked=table.map(t=>{
    const value=personality[t.axis[0]==='r'?'resolve':'interest']
    const affinity=!t.axis?1:t.axis[1]==='+'?.25+1.5*value:1.75-1.5*value
    return {t,score:-Math.log(1-draw(id,t.id))/(t.weight*affinity)}
  }).sort((a,b)=>a.score-b.score||(a.t.id<b.t.id?-1:1)).map(e=>e.t)
  const held:Trait[]=[]
  function take(from:number){
    const next=ranked.find(t=>t.from<=from&&!held.some(h=>h===t||h.excludes.includes(t.id)||t.excludes.includes(h.id)))
    if(next)held.push(next)
  }
  take(12)
  if(age>=13)take(13)
  if(age>=18){
    const u=draw(id,'count')
    for(let n=u<.2?0:u<.8?1:2;n;n--)take(Infinity)
  }
  return held.map(t=>t.id)
}

const prefix='personality-traits/'
type Values=Readonly<Record<string,unknown>>
/** The resident record's added and removed traits. IDs from a newer catalogue stay in the record. */
function edits(values:Values){
  const added:string[]=[],removed=new Set<string>()
  for(const [field,value] of Object.entries(values)){
    const [kind,key]=JSON.parse(field) as string[]
    if(kind!=='trait'||!key.startsWith(prefix))continue
    const id=key.slice(prefix.length)
    if(!byId.has(id))continue
    if(value===1)added.push(id)
    else if(value===0)removed.add(id)
  }
  return {added,removed}
}
export function effective(p:Subject,values:Values={}){
  const {added,removed}=edits(values)
  const held=p.age<3?[]:added
  for(const id of derive(p))
    if(!held.includes(id)&&!removed.has(id)&&!held.some(h=>byId.get(h)!.excludes.includes(id)))held.push(id)
  return held.slice(0,limit(p.age))
}

const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n))
const risk={impatient:25,carefree:15,scatterbrained:10,patient:-25,anxious:-15,calm:-10}
const warmth={kind:15,cheerful:15,trusting:10,grumpy:-20,mean:-30,suspicious:-15}
const dogs={'dog-lover':60,outdoorsy:15,kind:15,playful:10,timid:-30,anxious:-25,perfectionist:-10}
const composure={calm:25,stoic:25,patient:10,dramatic:-25,anxious:-20,shy:-10}
export function sums(ids:readonly string[]){
  const traits=ids.map(id=>byId.get(id)!)
  const total=(read:(t:Trait)=>number|undefined)=>traits.reduce((n,t)=>n+(read(t)??0),0)
  const extra=(table:Record<string,number>)=>total(t=>table[t.id])
  const courage=total(t=>t.courage),talk=total(t=>t.talk),routine=(k:keyof Routine)=>total(t=>t.routine[k])
  const pets=clamp(extra(dogs),-60,60)
  return Object.freeze({
    courage:clamp(courage,-40,40),call:clamp(total(t=>t.call),-200,200),
    talk:clamp(talk,-35,35),retell:clamp(total(t=>t.retell),-200,300),
    wake:clamp(routine('wake'),-90,120),lead:clamp(routine('lead'),-6,12),
    // The planner clamps its own cutoffs, so these six stay as plain sums.
    household:routine('household'),shopping:routine('shopping'),social:routine('social'),
    sport:routine('sport'),active:routine('active'),passive:routine('passive'),
    risk:clamp(courage+extra(risk),-40,40),warmth:clamp(talk+extra(warmth),-40,40),
    dogs:ids.includes('dog-lover')?Math.max(10,pets):pets,composure:clamp(courage+extra(composure),-40,40)
  })
}
export type Modifiers=ReturnType<typeof sums>

/** Counts and rule violations for a population. An empty `problems` list is a pass.
 * The first draw takes any trait open by 12, so that it stays for life. `early`
 * lists the children of 3 and 4 whose trait has a From age of 5. */
export function audit(people:readonly Subject[],setOf:(p:Subject)=>readonly string[]=derive){
  const problems:string[]=[],early:string[]=[],sizes:Record<number,number>={},held:Record<string,number>={}
  const unique=(name:string,values:string[])=>{
    const n=new Set(values).size
    if(n!==values.length)problems.push('Repeated '+name)
    return n
  }
  for(const t of catalogue){
    held[t.id]=0
    for(const other of t.excludes)if(other===t.id||!byId.get(other)?.excludes.includes(t.id))problems.push(t.id+' excludes '+other+' one way')
  }
  for(const p of people){
    const set=setOf(p)
    sizes[set.length]=(sizes[set.length]??0)+1
    for(const id of set){
      const t=byId.get(id)!
      held[id]++
      if(t.from>p.age)(p.age<5?early:problems).push(p.id+' is too young for '+id)
      if(set.some(other=>t.excludes.includes(other)))problems.push(p.id+' holds a pair excluded by '+id)
    }
    if(new Set(set).size!==set.length)problems.push(p.id+' repeats a trait')
  }
  return {people:people.length,sizes,held,problems,early,ids:unique('ID',catalogue.map(t=>t.id)),
    lines:unique('line',catalogue.map(t=>t.line)),hobbies:unique('hobby',catalogue.map(t=>t.hobby)),
    tells:unique('tell',catalogue.map(t=>t.trigger+' '+t.motion)),
    exclusions:catalogue.reduce((n,t)=>n+t.excludes.length,0)/2}
}

export type Request={add?:readonly string[],remove?:readonly string[]}
export type Outcome='changed'|'same'|'stale'|'conflict'|'full'|'too-young'|'unknown'|'invalid'|'disposed'
type Told=Record<string,string[]>
/** A missing, foreign or malformed told record starts empty. */
function readTold(saved:unknown):Told{
  const s=saved as {version?:unknown,told?:unknown}|null|undefined
  if(s?.version!==1||!s.told||typeof s.told!=='object'||Array.isArray(s.told))return {}
  const entries=Object.entries(s.told)
  return entries.every(([,ids])=>Array.isArray(ids)&&ids.every(id=>typeof id==='string'))?Object.fromEntries(structuredClone(entries)):{}
}
// The average activity sums of the 2,077 residents aged 15 or older. Taking them
// off keeps the city's totals near the planner's sourced rates.
export const offsets:Readonly<Record<Activity,number>>=Object.freeze({household:5,shopping:3,social:10,sport:27,active:25,passive:10})
const none:readonly string[]=Object.freeze([])
const zero=sums(none)
type Entry={revision:number,age:number,base:Subject['personality'],set:readonly string[],sums:Modifiers}

export function personalities(r:Pick<Residents,'get'|'commit'|'serial'|'subscribe'>,saved?:unknown,checkpoint=()=>{}){
  let told=readTold(saved),stopped=false,active=true
  const cache=new Map<string,Entry>(),forced=new Map<string,Entry>()
  let visits=cache.keys()
  const listeners=new Set<(personId:string)=>void>()
  // People whose set was found to differ from the one read before.
  const pending=new Set<string>()
  function read(id:string):Entry|undefined{
    if(stopped||!active)return
    const p=r.get(id)
    if(!p)return
    const {revision,personality:base}=p,age=p.age??0,old=cache.get(id)
    const override=forced.get(id)
    if(override)return {...override,revision,age,base}
    if(old&&old.revision===revision&&stage(old.age)===stage(age)&&old.base.resolve===base.resolve&&old.base.interest===base.interest)return old
    const set=Object.freeze(effective({id,age,personality:base},p.values))
    const entry={revision,age,base,set,sums:sums(set)}
    if(old&&String(old.set)!==String(set))pending.add(id)
    // Event invitations read the whole town in order, so a cache with less room
    // would drop everyone just before their next read. The registry already
    // keeps all of these people.
    cache.delete(id);cache.set(id,entry)
    return entry
  }
  function emit(id:string){
    for(const fn of [...listeners])try{fn(id)}catch(error){console.error('personality-traits',error)}
  }
  const off=r.subscribe(undefined,event=>{
    if(active&&event.kinds.includes('trait'))for(const id of event.ids){
      const known=cache.has(id)
      read(id)
      if(pending.delete(id)||!known)emit(id)
    }
  })
  const traits=(id:string)=>read(id)?.set??none
  const untold=(id:string,ids:readonly string[])=>ids.find(t=>!told[id]?.includes(t))
  function change(id:string,{add=[],remove=[]}:Request,expected:number):Outcome{
    if(stopped||!active)return 'disposed'
    const p=r.get(id)
    if(!p||[...add,...remove].some(t=>!byId.has(t)))return 'unknown'
    if(p.revision!==expected)return 'stale'
    const age=p.age??0,person={id,age,personality:p.personality}
    const current=effective(person,p.values)
    const kept=current.filter(t=>!remove.includes(t)),fresh=[...new Set(add)].filter(t=>!kept.includes(t))
    if(add.some(t=>remove.includes(t)))return 'conflict'
    if(fresh.some(t=>age<Math.max(3,byId.get(t)!.from)))return 'too-young'
    const next=[...kept,...fresh]
    if(fresh.some(t=>next.some(other=>byId.get(t)!.excludes.includes(other))))return 'conflict'
    if(next.length>limit(age))return 'full'
    const gone=current.filter(t=>remove.includes(t))
    if(!fresh.length&&!gone.length)return 'same'
    const row=(t:string,value:number):Change=>({kind:'trait',id,key:prefix+t,value})
    const producer='personality-traits'
    const {status}=r.commit(producer,r.serial(producer)+1,{[id]:expected},[...gone.map(t=>row(t,0)),...fresh.map(t=>row(t,1))])
    return status==='committed'?'changed':status==='duplicate'?'stale':status
  }
  const service=Object.freeze({
    catalogue,traits,change,
    has:(id:string,trait:string)=>traits(id).includes(trait),
    modifiers:(id:string)=>read(id)?.sums??zero,
    /** Undefined for someone without a resident record, so callers keep their own base. */
    temper(id:string){
      const e=read(id)
      return e&&clamp(e.base.resolve+e.sums.courage/100,0,1)
    },
    interest(id:string){
      const e=read(id)
      return e&&clamp(e.base.interest+e.sums.talk/100,0,.999999)
    },
    eventInterest(id:string){
      const e=read(id)
      return e&&clamp(e.base.interest+e.sums.social/400,0,1)
    },
    styles:(id:string)=>[...new Set(traits(id).map(t=>byId.get(t)!.style))],
    hobbies:(id:string)=>traits(id).map(t=>({trait:t,hobby:byId.get(t)!.hobby,family:byId.get(t)!.family})),
    /** The ranked preference once the planner has selected a family. Undefined keeps the planner's rotation. */
    hobby(id:string,family:Family){
      return service.hobbies(id).find(h=>h.family===family)
    },
    /** The planner's cutoff per 1,000 for one activity. Compare the unchanged draw with it. */
    cutoff(id:string,activity:Activity,base:number){
      const e=read(id)
      return e?clamp(base+e.sums[activity]-offsets[activity],20,980):base
    },
    /** Minutes after midnight for a day without a duty, from the planner's own habit time. */
    wake:(id:string,habit:number)=>habit+service.modifiers(id).wake,
    /** Minutes to leave before the planned departure. Nobody is made late for a duty. */
    lead(id:string,duty=false){
      const {lead}=service.modifiers(id)
      return duty?Math.max(0,lead):lead
    },
    /** The strongest trait this person has not described to the player yet. */
    line:(id:string)=>untold(id,traits(id)),
    told(id:string,trait:string){
      if(!traits(id).includes(trait)||told[id]?.includes(trait))return
      ;(told[id]??=[]).push(trait)
      checkpoint()
    },
    subscribe(fn:(personId:string)=>void){
      listeners.add(fn)
      return ()=>{listeners.delete(fn)}
    }
  })
  return {service,
    /** Birthdays carry no event, so visit two known people each frame. */
    update(){
      for(let n=Math.min(2,cache.size);n>0;n--){
        let next=visits.next()
        if(next.done)next=(visits=cache.keys()).next()
        read(next.value!)
      }
      for(const id of [...pending]){pending.delete(id);emit(id)}
    },
    save:()=>({version:1,told:structuredClone(told)}),
    stop(){stopped=true;off();listeners.clear();cache.clear();pending.clear();forced.clear()},
    enable(value:boolean){active=value;cache.clear()},
    force(id:string,ids:readonly string[]|null){
      const unknown=ids?.find(t=>!byId.has(t))
      if(unknown)throw Error('Unknown trait '+unknown)
      if(ids){
        const set=Object.freeze([...ids])
        forced.set(id,{revision:0,age:0,base:{resolve:0,interest:0},set,sums:sums(set)})
      }else forced.delete(id)
      emit(id)
    },
    reset(){
      const ids=[...forced.keys()]
      forced.clear();told={};checkpoint();ids.forEach(emit)
    }
  }
}
/** The gesture someone is making now, for speech and gaze to follow. */
export type Tell=Readonly<{motion:string,elapsed:number,trait:string}>
export type Personalities=ReturnType<typeof personalities>['service']&{tell(personId:string):Tell|undefined}
