import type {Key} from './index.ts'
export type System='furnace'|'boiler'|'strip'
export type Button='feed'|'tank-enable'|'pump-enable'|'enable'|'plus'|'minus'|'wheel'|'selector'|'power'
export type Fault='supply'|'return'|'core'|'fan'|'motor'|'loop'|'radiator'|'strip'|'cooler'|'thermostat'
export function zone(id:string,temperature=20,window=false){
  return {id,temperature,window,selector:false,valve:true,enabled:true,target:21,call:false,cold:false,
    heating:false,cooling:false,heatMs:0,coolMs:0,failed:[] as Fault[]}
}
type Zone=ReturnType<typeof zone>
export function climate(system:System,zones:Zone[],outdoor=20){
  return {system,zones,outdoor,enabled:true,elapsed:0,gasEnergy:'0',running:false}
}
export type Climate=ReturnType<typeof climate>
const faults:Fault[]=['supply','return','core','fan','motor','loop','radiator','strip','cooler','thermostat']
const validMs=(n:number)=>Number.isInteger(n)&&n>=0&&n<60000
export function valid(c:Climate,switches:Record<Key,unknown>){
  return c&&['furnace','boiler','strip'].includes(c.system)&&Number.isFinite(c.outdoor)&&validMs(c.elapsed)&&
    typeof c.gasEnergy==='string'&&/^\d+$/.test(c.gasEnergy)&&typeof c.enabled==='boolean'&&typeof c.running==='boolean'&&
    Array.isArray(c.zones)&&c.zones.length>0&&c.zones.every(z=>z&&typeof z.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(z.id)&&
      (c.system!=='strip'||Object.hasOwn(switches,'strip/'+z.id))&&Number.isInteger(z.target)&&z.target>=15&&z.target<=25&&
      Number.isFinite(z.temperature)&&z.temperature>=-40&&z.temperature<=50&&validMs(z.heatMs)&&validMs(z.coolMs)&&z.heatMs+z.coolMs<=c.elapsed&&
      [z.window,z.selector,z.valve,z.enabled,z.call,z.cold,z.heating,z.cooling].every(b=>typeof b==='boolean')&&
      (!z.selector||z.window)&&Array.isArray(z.failed)&&z.failed.every(f=>faults.includes(f)))&&new Set(c.zones.map(z=>z.id)).size===c.zones.length
}
export function label(c:Climate,z:Zone,k:Button){
  if(k==='power')return c.system==='strip'?undefined:c.enabled?'Turn off':'Turn on'
  if(k==='wheel')return c.system!=='boiler'?undefined:z.valve?'Close':'Open'
  if(k==='selector')return !z.window?undefined:z.selector?'Turn off':'Turn on'
  if(z.failed.includes('thermostat'))return
  if(k==='plus')return z.target<25?'Raise':undefined
  if(k==='minus')return z.target>15?'Lower':undefined
  if(k==='enable')return z.enabled?'Turn off':'Turn on'
}
export function adjust(c:Climate,z:Zone,k:Button){
  if(k==='power')c.enabled=!c.enabled
  else if(k==='wheel')z.valve=!z.valve
  else if(k==='selector')z.selector=!z.selector
  else for(const a of c.system==='strip'?[z]:c.zones){
    if(k==='enable')a.enabled=!a.enabled
    else a.target+=k==='plus'?1:-1
  }
}
// Retain requested watts behind an open breaker so Reset previews the full restart.
export function settle(c:Climate,supply:(k:Key|'gas')=>boolean,charged=true){
  const shared=c.system!=='strip',air=c.system==='furnace'
  const plant=(air||charged)&&c.enabled&&supply('gas')&&!c.zones.some(z=>z.failed.some(f=>f==='core'||f==='motor'||f===(air?'fan':'loop')))
  let requested=false
  c.running=false
  for(const z of c.zones){
    const ok=(f:Fault)=>!z.failed.includes(f)
    z.cold=z.selector&&(z.temperature>=23.5||z.cold&&z.temperature>22.5)
    z.call=!z.selector&&z.enabled&&ok('thermostat')&&(z.temperature<=z.target-.5||z.call&&z.temperature<z.target+.5)
    const need=z.call&&(shared?plant&&(air?ok('supply')&&ok('return'):z.valve&&ok('radiator')):ok('strip'))
    requested||=need
    z.heating=need&&supply(shared?'plant':`strip/${z.id}`)
    z.cooling=z.cold&&ok('cooler')&&supply('cooler')
    c.running||=z.heating
  }
  return shared&&requested?(air?500:150):0
}
export function watts(c:Climate,k:Key,plant:number){
  if(k==='plant')return plant
  if(k==='cooler')return 455*c.zones.filter(z=>z.cold&&!z.failed.includes('cooler')).length
  if(c.system==='strip'&&k.startsWith('strip/'))return c.zones.some(z=>k==='strip/'+z.id&&z.call&&!z.failed.includes('strip'))?1000:0
  return 0
}
export function integrate(c:Climate,dt:number){
  c.elapsed+=dt
  if(c.running&&c.system!=='strip')c.gasEnergy=String(BigInt(c.gasEnergy)+BigInt(18000*dt))
  for(const z of c.zones){
    if(z.heating)z.heatMs+=dt
    if(z.cooling)z.coolMs+=dt
    if(c.elapsed===60000){
      const drift=Math.max(-.02,Math.min(.02,(c.outdoor-z.temperature)/1000))
      z.temperature=Math.max(-40,Math.min(50,z.temperature+(z.heatMs-z.coolMs)/600000+drift))
      z.heatMs=z.coolMs=0
    }
  }
  if(c.elapsed===60000)c.elapsed=0
}
export type Bay={width:number,height:number,sliding:boolean,escape:boolean,supported:boolean,approved:boolean,clear:boolean,lead:number}
export function fitBay(b:Bay){
  if(b.width>=585&&b.width<=914&&b.height>=331&&b.sliding&&!b.escape&&b.supported&&b.approved&&b.clear&&b.lead>0&&b.lead<=2000)
    return {wing:(b.width-407)/2,sash:331,inside:100}
}
