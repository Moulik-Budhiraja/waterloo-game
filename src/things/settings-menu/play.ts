import type {Option} from '../../map-settings.ts'
import type {Chase} from '../../camera.ts'
import type {Controls} from '../../input.ts'
import {ref,type StaticKey,type TextService} from '../localized-text-system/index.ts'
import type {Display} from './display.ts'

type Chosen<K extends string>=readonly (readonly [K,StaticKey])[]
const pick=<K extends string>(list:Chosen<K>)=>list.map(([value,word])=>({value,label:ref(word)}))
export type Hands=Pick<Controls,'sprintToggle'|'grab'|'wheel'>&{sprint:boolean}
export type Player={
  chase:Pick<Chase,'options'|'framing'|'camera'>,controls:Hands,
  sound:{background:boolean,sync():void},
  mouse:boolean,touch:boolean
}
const zooms={close:2.7,normal:4.85,far:7.2},wheels={on:1,reverse:-1,off:0},roads={none:0,light:.4,normal:1,busy:1.7}

// What the player's hands and the camera do. Each row owns one value, and
// leaving puts every one of them back.
export function playOptions(text:TextService,{chase,controls,sound,mouse,touch}:Player,undo:(fn:()=>void)=>void):Option[]{
  const first={...chase.options},percent=(value:number)=>text.format('percent',value)
  const set=(patch:Partial<Chase['options']>)=>{chase.options={...chase.options,...patch}}
  function field(degrees:number){
    const {camera}=chase,by=degrees-chase.options.field
    set({field:degrees})
    // Shown in the paused picture at once. The next step in play works it out in full.
    if(by&&camera.isPerspectiveCamera){camera.fov+=by;camera.updateProjectionMatrix()}
  }
  undo(()=>{
    field(first.field);set(first)
    controls.sprintToggle=false;controls.grab=true;controls.wheel=1
    sound.background=false;sound.sync()
  })
  const speed=(id:'mouse-speed'|'touch-speed'|'arrow-speed',key:'gain'|'touch'|'arrows',order:number):Option=>({
    id:`settings-menu.${id}`,section:'controls',order,type:'range',min:.25,max:3,step:.25,default:1,
    label:ref(`settings-menu.${id}.title`),format:percent,apply:value=>set({[key]:Number(value)})
  })
  const flag=(id:'invert'|'sideways'|'smooth',order:number,on:boolean,note?:StaticKey):Option=>({
    id:`settings-menu.${id}`,section:'controls',order,type:'toggle',default:on,label:ref(`settings-menu.${id}.title`),
    note:note?()=>ref(note):undefined,apply:value=>set({[id]:!!value})
  })
  return [
    ...mouse?[speed('mouse-speed','gain',20)]:[],
    ...touch?[speed('touch-speed','touch',21)]:[],
    speed('arrow-speed','arrows',22),
    flag('invert',23,false),flag('sideways',24,false),
    flag('smooth',25,true,'settings-menu.smooth.note'),
    {
      id:'settings-menu.sprint',section:'controls',order:30,type:'choice',default:'hold',label:ref('settings-menu.sprint.title'),
      choices:pick([['hold','settings-menu.sprint.hold'],['toggle','settings-menu.sprint.toggle']]),
      apply(value){controls.sprintToggle=value==='toggle';controls.sprint=false}
    },
    ...mouse?[{
      id:'settings-menu.wheel',section:'controls',order:31,type:'choice',default:'on',label:ref('settings-menu.wheel.title'),
      choices:pick([['on','settings-menu.motion.on'],['reverse','settings-menu.wheel.reverse'],['off','settings-menu.motion.off']]),
      apply:value=>{controls.wheel=wheels[value as keyof typeof wheels]}
    },{
      id:'settings-menu.grab',section:'controls',order:32,type:'toggle',default:true,label:ref('settings-menu.grab.title'),
      note:()=>ref('settings-menu.grab.note'),apply:value=>{controls.grab=!!value}
    }] satisfies Option[]:[],
    {
      id:'settings-menu.field',section:'gameplay',order:20,type:'range',min:45,max:75,step:5,default:55,label:ref('settings-menu.field.title'),
      preview:'world',format:value=>text.resolve(ref('settings-menu.field.value',{angle:value})).text,apply:value=>field(Number(value))
    },{
      id:'settings-menu.widen',section:'gameplay',order:21,type:'toggle',default:true,label:ref('settings-menu.widen.title'),
      apply:value=>set({widen:!!value})
    },{
      id:'settings-menu.distance',section:'gameplay',order:22,type:'choice',default:'normal',label:ref('settings-menu.distance.title'),
      choices:pick([['close','settings-menu.distance.close'],['normal','settings-menu.level.normal'],['far','settings-menu.distance.far']]),
      note:()=>ref('settings-menu.distance.note'),
      apply:value=>{chase.framing.zoom.select(zooms[value as keyof typeof zooms])}
    },{
      id:'settings-menu.side',section:'gameplay',order:23,type:'choice',default:'right',label:ref('settings-menu.side.title'),
      choices:pick([['right','settings-menu.side.right'],['left','settings-menu.side.left']]),
      note:()=>ref('settings-menu.side.note'),
      apply:value=>{chase.framing.side.select(value==='left'?-.42:.42)}
    },{
      id:'settings-menu.background',section:'audio',order:900,type:'toggle',default:false,label:ref('settings-menu.background.title'),
      note:()=>ref('settings-menu.background.note'),apply(value){sound.background=!!value;sound.sync()}
    }]
}

// These need the running city.
export function cityOptions(host:Display):Option[]{
  return [{
    id:'settings-menu.cars',section:'gameplay',order:30,type:'choice',default:'normal',label:ref('settings-menu.cars.title'),
    choices:pick([['none','settings-menu.cars.none'],['light','settings-menu.cars.light'],['normal','settings-menu.level.normal'],['busy','settings-menu.cars.busy']]),
    note:()=>ref('settings-menu.cars.note'),apply:value=>host.setTraffic(roads[value as keyof typeof roads])
  },{
    id:'settings-menu.away',section:'gameplay',order:40,type:'toggle',default:false,label:ref('settings-menu.away.title'),
    note:()=>ref('settings-menu.away.note'),apply:value=>host.setAway(!!value)
  }]
}
