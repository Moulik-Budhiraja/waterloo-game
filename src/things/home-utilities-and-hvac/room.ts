import type {Scene} from 'three'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Furniture,Vec} from '../furniture-asset-contract/index.ts'
import type {Bounds} from '../../physics.ts'
import type {Graph} from './index.ts'
import {specs,install,type Equipment} from './equipment.ts'
import type {Button,Fault} from './climate.ts'

export const bay={width:800,height:600,sliding:true,escape:false,supported:true,approved:true,clear:true,lead:1000}
export async function suite(api:Furniture,g:Graph,scene:Scene,signal:AbortSignal,[X,Y,Z]:Vec,key:Button,walls:Bounds){
  let leaf:string|undefined
  const units:Awaited<ReturnType<typeof install>>[]=[]
  const release=()=>{while(units.length)units.pop()!.release()}
  async function add(model:Equipment['model'],x:number,y:number,z:number,fault?:Fault,rotation?:Equipment['rotation']){
    const support=model==='cooler'?'sill':['boiler','radiator','furnace','electric-tank','gas-tank','sump'].includes(model)?'floor':
      ['duct','branch','pipe'].includes(model)?'channel':'wall'
    const id='qa/'+model+'-'+units.length
    const [width,height,depth]=specs[model].map(mm=>mm/1000)
    const terminal=rotation?undefined:walls.line([X+x-width/2,Z+z+depth-.022],[X+x+width/2,Z+z+depth-.022],.001,Y+y,Y+y+height)
    const m=await install(api,{model,id,city:'Waterloo',zone:model==='radiator'&&x===-3?'second':'dry',owner:'household',permitted:['player','R'],level:1,
      xyz:[X+x,Y+y,Z+z],rotation,scene,route:()=>true,bay,cut:true,flue:true,channel:true,fault,terminal,
      sash:(id,h)=>{if(leaf||h!==331)return;leaf=id;return ()=>{leaf=undefined}},
      room:()=>({instance:'dry',support:{id:support,pose:{center:[0,0,0],rotation:[0,0,0,1]},ancestors:[],
        gap:p=>support==='wall'?p[2]-Z-z:support==='floor'||support==='sill'?p[1]-Y-y:p[0]-X-x},
        connected:true,obstacles:[],required:[],route:()=>true})},g,signal)
    units.push(m)
  }
  try{
    const system=g.read().climate?.system!,plant=key==='power'?0:-1.6
    const root=Math.SQRT1_2
    if(key==='feed'||key==='tank-enable')await add(g.read().water!.tank!.kind,0,0,0)
    else if(key==='pump-enable'){
      await add('sump',0,-.555,1.22)
      await add('pump-switch',0,1.22,0)
    }else if(key==='selector')await add('cooler',0,1,-.294)
    else{
      await add('thermostat',key==='power'||key==='wheel'?1.6:0,1.22,0)
      await add(system,plant,system==='strip'?.08:0,0)
      if(system==='furnace'){
        if(g.read().water?.tank){
          await add('electric-tank',-1.6,0,0)
          for(const x of [-1.73,-1.47])await add('pipe',x,1.49,.267,undefined,[-root,0,0,root])
        }
        for(const [x,f] of [[plant,'supply'],[plant-.328,'return']] as const){
          if(f==='return')await add('duct',x,.001,.4,f,[-root,0,0,root])
          for(const y of f==='return'?[1.001,2.001]:[.877,1.877])await add('duct',x,y,.4,f,[-root,0,0,root])
          await add('duct',x,2.5,.2,f,[0,1,0,0])
        }
        // The host supplies capped service paths behind the two opposing cuts.
        await add('branch',1.6,.1625,-1,'supply')
        await add('branch',1.6,2.7375,7,'return')
        await add('grille',1.6,.15,0,'supply')
        await add('grille',1.6,2.725,7,'return',[0,1,0,0])
      }
      if(system==='boiler'){
        const x=key==='wheel'?0:-1.6
        await add('radiator',x,0,0)
        if(g.read().climate!.zones.some(z=>z.id==='second'))await add('radiator',-3,0,0)
        for(const side of [-1,1])await add('pipe',x+side*.322,.089,.075,'loop',[0,1,0,0])
      }
    }
    signal.throwIfAborted()
    return {controls:units.flatMap(m=>m.controls),paint:()=>units.forEach(m=>m.paint()),release,select:()=>0}
  }catch(e){release();throw e}
}
export function impact(){
  const s=new PhysicsService()
  const a=s.registerBody({owner:'utilities',id:'cooler',mode:'static',position:[0,1.1525,-.097],
    parts:[{id:'mount',shape:{kind:'box',half:[.2035,.1525,.197]}}]})
  const b=s.registerBody({owner:'loose',id:'probe',position:[0,1.15,.19],velocity:[0,0,-1],mass:1,gravity:false,
    parts:[{id:'body',shape:{kind:'box',half:[.05,.05,.05]}}]})
  if(!a.ok||!b.ok)throw Error('Impact setup')
  const pairs:string[][]=[]
  s.on('impact',e=>pairs.push([e.a.id,e.b?.id??'world']))
  s.advance(.1)
  const position=s.read(a.handle)?.position
  b.remove();a.remove()
  return {position,pairs}
}
