import type {Clock,Notice,Phrase,Request,Route,Token,Voices} from './index.ts'
import type {Breath} from './effort.ts'

const stations=['hits','country','rock','classic-hits','adult-contemporary','news-talk','public','community',
  'campus','christian','french','hip-hop','electronic','south-asian','chinese','arabic','latin','classical',
  'jazz-and-standards'] as const
const routes={
  'phone-calls':['phone','speaker'],
  'phone-contacts-and-call-screen':[],
  'facial-expression-and-speech':[],
  'player-voice-efforts':[],
  'resident-voice-barks':['direct'],
  'ambient-resident-conversations':['direct'],
  'multilingual-voice-sets':['direct','phone','speaker','walkie','pa','radio'],
  'crowd-walla':['direct'],
  'ambience-hospitals':['pa','walkie'],
  'transit-onboard-and-stop-audio':['pa'],
  'police-radio-and-dispatch':['walkie'],
  'public-address-announcements':['pa'],
  'radio-ads':['radio'],
  'sports-broadcasts':['radio']
} as const
export type Consumer=keyof typeof routes|`radio-station-${typeof stations[number]}`
export const consumers=Object.freeze([...Object.keys(routes),...stations.map(s=>'radio-station-'+s)] as Consumer[])
export type TurnInput=Omit<Request,'producer'>
export type Port=ReturnType<typeof connect>

// A binding owns only its producer's work. Screen and rig clients can read an
// existing token without acquiring the ability to create a call or dialogue.
export function connect(service:Voices,id:Consumer,producer:string,signal:AbortSignal|undefined,
  release:()=>void,breath:(input:Breath)=>ReturnType<typeof import('./effort.ts').prepareBreath>){
  if(!consumers.includes(id))throw RangeError('Unknown voice consumer')
  const endpoints:readonly Route[]=Object.hasOwn(routes,id)?routes[id as keyof typeof routes]:['radio']
  const lifetime=new AbortController()
  const off=new Set<()=>void>()
  const dispose=()=>{
    if(lifetime.signal.aborted)return
    lifetime.abort()
    signal?.removeEventListener('abort',dispose)
    for(const remove of off)remove()
    off.clear()
    release()
  }
  signal?.addEventListener('abort',dispose,{once:true})
  function request(input:TurnInput):Request{
    lifetime.signal.throwIfAborted()
    const route=input.route??endpoints[0]
    if(!endpoints.includes(route))throw RangeError('Wrong voice endpoint')
    if(id==='radio-ads'&&!input.pinnedTake)throw RangeError('An ad requires a pinned take')
    const priority=id==='police-radio-and-dispatch'?40:
      id==='resident-voice-barks'&&input.priority===0?10:input.priority
    return {...input,priority,producer,route,valid:()=>!lifetime.signal.aborted&&input.valid()}
  }
  return Object.freeze({
    id,dispose,
    prepare:(input:TurnInput,cancel?:AbortSignal)=>service.prepare(request(input),
      cancel?AbortSignal.any([cancel,lifetime.signal]):lifetime.signal),
    speak:(input:TurnInput)=>service.speak(request(input)),
    programme:(input:TurnInput,clock:Clock,segments?:readonly Phrase[])=>service.programme(request(input),clock,segments),
    mouth:(token:Token)=>lifetime.signal.aborted?undefined:service.mouth(token),
    coverage:service.coverage,
    subscribe(fn:(notice:Notice)=>void){
      lifetime.signal.throwIfAborted()
      const remove=service.subscribe(fn)
      off.add(remove)
      return ()=>{off.delete(remove);remove()}
    },
    prepareBreath(input:Breath){
      lifetime.signal.throwIfAborted()
      if(id!=='player-voice-efforts')throw RangeError('Wrong effort owner')
      return breath(input)
    }
  })
}
