import type {Controls} from '../../input.ts'
import type {Walker} from '../../physics.ts'
import type {Chase} from '../../camera.ts'
import type {PlayerActivity,Intent} from './index.ts'

export function fixtures(c:Controls,p:Walker,chase:Chase,reset:()=>Promise<void>,step:(dt:number)=>void,draw:()=>void,hideOffers:(value:boolean)=>void){
  let isolated=false,elapsed=0
  const trace:unknown[]=[],effects:Record<string,number>={}
  const service=()=>c.activity!
  const failures=new Map<string,string>(),held=new Map<string,()=>void>()
  function signal(name:string,owner='walker',facts?:Parameters<PlayerActivity['sync']>[1]){
    const a=service()
    const apply=()=>{
      if(a!==service())return
      if(facts){
        if(facts.physical)c.synthetic=true
        return a.sync(owner,facts)
      }
      c.synthetic=true
      switch(name){
        case 'fall':return a.sync('walker',{physical:'airborne'})
        case 'grip':if(a.read().body==='airborne')return a.sync('walker',{physical:'climbing'});break
        case 'water':return a.sync('walker',{physical:'swimming'})
        case 'mantle':if(a.read().body!=='climbing')break
        case 'land':c.synthetic=false;return a.sync('walker',{physical:'idle'})
        default:throw Error('Unknown physical signal '+name)
      }
    }
    const mode=failures.get(name)
    failures.delete(name)
    if(mode==='hold')held.set(name,apply)
    else if(mode!=='reject')return apply()
  }
  function isolate(value=true){if(isolated!==value)hideOffers(value);isolated=value;if(!value)c.synthetic=false}
  return {
    isolated:()=>isolated,
    effect(name:string){effects[name]=(effects[name]??0)+1},
    api:{signal,isolate,trace:()=>trace.slice(),failNext(name:string,mode:string){
      if(mode==='release'){held.get(name)?.();held.delete(name)}else failures.set(name,mode)
    },
    async reset(){
      isolate(false);held.clear();failures.clear()
      await reset()
      trace.length=elapsed=0
      for(const k in effects)delete effects[k]
      const a=service()
      a.register('transport',{enter:0,control:0,exit:0})
      a.register('life',{use:1,sit:0,stand:0,shiftSeat:0})
      a.register('custody',{move:0,run:0,review:0,escape:0,openMenu:0,menuChoice:0,closeMenu:0})
      a.register('combat',{fight:1})
      a.register('bag',{pickup:1,drop:0,throw:0,use:0})
      a.register('travel',{travel:0})
      a.subscribe(e=>trace.push({elapsed,...e}))
    },
    advance(duration:number){
      if(!Number.isFinite(duration)||duration<0)throw Error('Invalid duration')
      while(duration>1e-12){
        const dt=Math.min(duration,1/60)
        elapsed+=dt;step(dt);duration-=dt
      }
    },
    inspect(){
      const a=service(),s=a.read()
      return {snapshot:s,elapsed,decisions:['look','move','run','jump','interact'].map(intent=>a.can(intent as Intent,{owner:'walker'})),
        effects:{...effects},subscriptions:a.subscriptions(),pending:s.action?[s.action.token]:[],speed:p.speed,
        keys:[...c.keys],jump:c.input.jump||c.input.jumpHeld||p.lastJump>=0,run:c.input.run}
    },
    recordView(view='follow'){
      const camera=chase.camera,original=camera.clone()
      try{
        camera.fov=56
        if(view==='wide'){camera.position.set(48,11.207,63);camera.lookAt(57.8,6.207,58.1)}
        camera.updateProjectionMatrix();camera.updateMatrixWorld();draw()
      }finally{camera.copy(original)}
    }}
  }
}
