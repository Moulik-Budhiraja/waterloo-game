import type {Option,Value} from '../../map-settings.ts'
import type {WorldFinishes} from '../material-library/world.ts'
import {literal,ref,type TextService} from '../localized-text-system/index.ts'
import {check} from './qa.ts'
import {qualities,type DetailKey,type Quality} from '../../graphics-quality.ts'

// main.ts supplies the picture. Everything here works without one.
export type Display={
  canvas:HTMLCanvasElement,coarse:boolean
  setScale(scale:number,adaptive?:boolean):void,setQuality(value:Quality):void,scaleLimit():number,render():void
  // Travel without the flight.
  setDirect(on:boolean):void
  // One part of the picture, or 'auto' to follow the quality again.
  setDetail(key:DetailKey,value:string):void,resetDetails():void
  // Frames a second at most, or 0 for as many as the screen shows.
  setLimit(rate:number):void,rate():number
  // A share of the usual cars, and whether the world waits behind another window.
  setTraffic(share:number):void,setAway(on:boolean):void
}
// The title screen can come before the picture, so its arrival is news.
function hosts(){
  const found=new WeakMap<object,Display>(),waiting=new WeakMap<object,Set<()=>void>>()
  function tell(city:object){for(const fn of [...waiting.get(city)??[]])fn()}
  return {
    get:(city:object)=>found.get(city),
    set(city:object,host:Display){found.set(city,host);tell(city)},
    delete(city:object){if(found.delete(city))tell(city)},
    watch(city:object,fn:()=>void){
      const set=waiting.get(city)??new Set()
      waiting.set(city,set);set.add(fn)
      return ()=>{set.delete(fn)}
    }
  }
}
export const displays=hosts()

const scales=[1,1.25,1.5]
// The largest offered scale within both the player's choice and the device.
export const fitting=(wanted:number,limit:number)=>Math.max(1,...scales.filter(s=>s<=wanted&&s<=limit))

export type Copied={x:number,y:number,width:number,height:number}
// A box in page pixels at the middle of a drawn picture, in drawn pixels.
export function centre(width:number,height:number,ratio:number,box:{width:number,height:number}):Copied{
  const w=Math.min(width,Math.round(box.width*ratio)),h=Math.min(height,Math.round(box.height*ratio))
  return {x:Math.floor((width-w)/2),y:Math.floor((height-h)/2),width:w,height:h}
}

// The view the player left, at its true size on screen. The world is drawn
// only when something asks. Its canvas is blank by the next frame, so copy it
// in the same task.
export function worldWindow(host:Display,finishes:WorldFinishes){
  const node=document.createElement('div'),canvas=document.createElement('canvas'),pen=canvas.getContext('2d')!
  const renders:{width:number,height:number,copied:Copied,preview:[number,number]}[]=[]
  node.id='settings-world';canvas.id='settings-world-view'
  node.append(canvas)
  let wanted=false,fresh=false,count=0
  let cancel:(()=>void)|undefined
  function draw(){
    wanted=false
    const room=node.getBoundingClientRect(),{canvas:from}=host
    if(!room.width||!from.clientWidth)return
    check('render')
    host.render()
    count++;fresh=true
    const ratio=from.width/from.clientWidth
    const box={width:Math.min(320,Math.floor(room.width-2),from.clientWidth),height:Math.min(180,Math.floor(room.height-2),from.clientHeight)}
    const at=centre(from.width,from.height,ratio,box)
    canvas.width=at.width;canvas.height=at.height
    canvas.style.width=box.width+'px';canvas.style.height=box.height+'px'
    pen.drawImage(from,at.x,at.y,at.width,at.height,0,0,at.width,at.height)
    cancel?.()
    cancel=finishes.redrawWhenReady(request)
    // Half a pixel of offset would soften the picture that is being judged.
    canvas.style.translate='none'
    const {left,top}=canvas.getBoundingClientRect(),snap=(v:number)=>Math.round(v*devicePixelRatio)/devicePixelRatio-v
    canvas.style.translate=snap(left+1)+'px '+snap(top+1)+'px'
    renders.push({width:from.width,height:from.height,copied:at,preview:[at.width,at.height]})
    if(renders.length>64)renders.shift()
  }
  // Several requests in one task make one picture.
  function request(){
    if(wanted)return
    wanted=true
    queueMicrotask(()=>{if(wanted)try{draw()}catch(error){console.error('settings-menu picture',error)}})
  }
  return {node,draw,request,renders:()=>({count,list:structuredClone(renders)}),
    drawn:()=>fresh,forget(){cancel?.();wanted=fresh=false}}
}

const hint=ref('settings-menu.hints.small')
const small='(pointer:coarse),(max-width:740px),(max-height:520px) and (orientation:landscape)'
export function hintsDisabled(){
  // Settings can refresh before the touch HUD updates its class on resize.
  return matchMedia(small).matches||navigator.maxTouchPoints>0&&matchMedia('(any-pointer:coarse)').matches?hint:undefined
}
function hints(value:Value){
  document.body.classList.toggle('hints-always',value==='always')
  document.body.classList.toggle('hints-never',value==='never')
}

export function qualityOption(host:Display,read:(id:string)=>Value|undefined):Option{
  const id='settings-menu.quality'
  return {
    id,section:'graphics',order:5,type:'choice',default:'full',label:ref('settings-menu.quality.title'),
    preview:'world',choices:qualities.map(value=>({value,label:ref(`settings-menu.quality.${value}`)})),
    note:()=>{
      const value=read(id)
      return value==='balanced'?ref('settings-menu.quality.fair'):value==='performance'?ref('settings-menu.quality.fast'):ref('settings-menu.quality.note')
    },
    apply:value=>host.setQuality(value as Quality)
  }
}

export function resolutionOption(text:TextService,host:Display,read:(id:string)=>Value|undefined):Option{
  const id='settings-menu.resolution',large=ref('settings-menu.resolution.large')
  return {
    id,section:'graphics',order:10,type:'choice',default:'100',label:ref('settings-menu.resolution.title'),
    preview:'world',choices:[...scales.slice(0,host.coarse?2:3).map(scale=>({value:String(scale*100),
      get label(){return literal(text.format('percent',scale))},
      disabled:()=>host.scaleLimit()<scale&&scale>1?large:undefined})),
      {value:'adaptive',label:ref('settings-menu.resolution.adaptive')}],
    note:()=>{
      const value=read(id)??'100'
      return value==='adaptive'?ref('settings-menu.resolution.dynamic'):value==='100'?undefined:ref('settings-menu.resolution.note')
    },
    apply:value=>value==='adaptive'?host.setScale(1,true):host.setScale(Number(value)/100)
  }
}

export function displayOptions(undo:(fn:()=>void)=>void){
  const root=document.documentElement,changed=new Set<()=>void>()
  let refused=false,attempt=0
  const missing=()=>!document.fullscreenEnabled||typeof root.requestFullscreen!=='function'
  const tell=()=>{for(const fn of [...changed])fn()}
  const moved=()=>{refused=false;tell()}
  document.addEventListener('fullscreenchange',moved)
  undo(()=>document.removeEventListener('fullscreenchange',moved))
  undo(()=>hints('until'))
  let refresh=()=>{}
  const options:Option[]=[{
    id:'settings-menu.full-screen',section:'display',order:10,type:'toggle',default:false,label:ref('settings-menu.full.title'),
    // A layout change is not a forgotten preference, so Restore defaults leaves it.
    resets:false,
    disabled:()=>missing()?ref('settings-menu.full.missing'):undefined,
    note:()=>ref(refused?'settings-menu.full.refused':'settings-menu.full.note'),
    // The browser owns this value. Only fullscreenchange moves the switch.
    source:{record:'settings-menu',read:()=>!!document.fullscreenElement,
      subscribe(fn){changed.add(fn);return ()=>{changed.delete(fn)}},
      commit(value){
        const mine=++attempt
        const wrong=()=>{if(mine===attempt){refused=value===true;refresh()}}
        refused=false
        try{(value===true?root.requestFullscreen():document.exitFullscreen()).catch(wrong)}catch{wrong()}
        return 'unchanged'
      }}
  },{
    id:'settings-menu.hints',section:'display',order:20,type:'choice',default:'until',label:ref('settings-menu.hints.title'),
    choices:(['until','always','never'] as const).map(value=>({value,label:ref(`settings-menu.hints.${value}`)})),
    disabled:hintsDisabled,apply:hints
  }]
  return {options,
    // An answer to a request made before Settings closed says nothing later.
    leave(){attempt++;refused=false},
    bind(update:()=>void){refresh=update}}
}

// A copy of the strip shown in play. It fades once after a choice, late enough to be seen first.
export function hintSample(text:TextService,read:(id:string)=>Value|undefined){
  const node=document.createElement('div'),strip=document.createElement('div'),off=document.createElement('p')
  node.id='settings-hints'
  strip.setAttribute('aria-hidden','true')
  node.append(strip,off)
  return {node,refresh(){
    const never=read('settings-menu.hints')==='never'
    node.hidden=!!hintsDisabled()
    strip.replaceChildren(...[...document.getElementById('help')?.children??[]].map(n=>n.cloneNode(true)))
    strip.classList.toggle('settings-most',never)
    off.textContent=never?text.resolve(ref('settings-menu.hints.off')).text:''
    off.hidden=!never
  },play(value?:Value){
    strip.classList.remove('settings-fade')
    if(value==='until'){void strip.offsetWidth;strip.classList.add('settings-fade')}
  }}
}
