export type Rect={x:number,y:number,width:number,height:number}
export type Snapshot=Readonly<{owner:string,page:string,revision:number,focus:string,device:string,
  capture:string,safe:Rect,occupied:Record<string,Rect>,radar?:Rect}>
export type Diagnostics={read():Snapshot,trace():unknown[],resetTrace():void,seek(ms:number):void}
export type Handler=(e:{serial:number,owner:string,revision:number|string,control:string,value?:string|boolean|number,point?:number[],phase?:string,device?:string})=>void|Promise<void>
export type Item={id:string,label:string,
  // Delegate confirmation to a dedicated effect or a pending transaction.
  feedback?:'dedicated'|'transaction'|'back',
  detail?:string,icon?:string,binding?:string,disabled?:string,command?:Handler,
  type?:'button'|'toggle'|'range'|'field'|'heading'|'text'|'image'|'tab',min?:number,max?:number,step?:number,value?:string|boolean|number}
export type Definition={id:string,title:string,kind:'prompt'|'hud'|'display'|'menu'|'wheel'|'handset'|'map',slot:string,
  capture:'controls'|'passive'|'blocking',command?:Handler,initial?:string,controls?:readonly Item[],close?:(reason:string)=>void,
  // A focused drawing surface can consume grid keys or dismiss before movement.
  keys?:(event:KeyboardEvent)=>boolean
  container?:HTMLElement,columns?:number}
export type Model=Readonly<{revision:string|number,title:string,text?:string,progress?:number,icon?:string,
  items?:readonly Item[],selected?:string,status?:'ready'|'busy'|'empty'|'error',
  // Resolve declared fields before patching the live nodes. No new model or command revision.
  localize?:(token:Provider,decorate:(kind:'icon'|'glyph',value:string)=>string)=>(root:HTMLElement,failed:boolean)=>void
  preview?:(mount:HTMLElement,bounds:Rect)=>void|(()=>void)}>
export type Binding='text'|'glyph'|'icon'|'input'|'sound'
export type Provider=((value:string,selected?:boolean)=>string|void)&{tokensOnly?:boolean}
export function menuKey(e:KeyboardEvent){
  // With Num Lock off the same physical keypad keys mean End, Insert, etc.
  return e.code==='NumpadEnter'?'Enter':/^Numpad\d$/.test(e.code)&&e.key===e.code[6]?'Digit'+e.key:e.code
}
export function validItems(items:readonly Item[]){
  return new Set(items.map(i=>i.id)).size===items.length&&items.every(i=>i.id.trim()&&i.label.trim()&&
    (i.type!=='range'||[i.min,i.max,i.step,i.value].every(Number.isFinite)&&i.min!<i.max!&&i.step!>0&&typeof i.value==="number"&&i.value>=i.min!&&i.value<=i.max!))
}
export function makeControl(item:Item){
  const n=document.createElement(item.type==='field'||item.type==='range'?'input':item.type==='heading'?'h3':item.type==='text'?'span':item.type==='image'?'img':'button')
  n.dataset.control=item.id
  if(n instanceof HTMLInputElement)n.type=item.type==='range'?'range':'text'
  return n
}
export type Target=string|{id:string,point?:number[],value?:number|string}
export type Notice={type:string,serial:number,snapshot:Snapshot}
export type ControlResult=Readonly<{
  owner:string,control:string,revision:number,device:string
  outcome:'select'|'hover'|'back'|'error'|'toggle'|'slider'|'phone-raise'|'phone-lower'|'map-open'|'map-close'|'waypoint'|'notification'|'cancel'
  previous?:boolean|number,final?:boolean|number,transaction?:object,dedicated?:boolean,phase?:'pending'|'confirmed'|'cancel'
}>
export interface Ui {
  feedback?(owner:string,control:string,outcome:ControlResult['outcome'],previous?:number|boolean,final?:number|boolean):void
  inventory?():{owner:string,id:string,capture:string,kind:string}[]
  observeResult?(fn:(event:ControlResult)=>void):()=>void
  // keys returns true for a key press that the subview used itself.
  mapSubview(back:()=>void,keys?:(e:KeyboardEvent)=>boolean):()=>void
  refreshText():void
  bind(kind:Binding,provider:Provider):()=>void
  register(owner:string,definition:Definition):()=>void
  present(owner:string,id:string,model:Model):boolean
  dismiss(owner:string,id:string,reason?:string):boolean
  dispatch(command:string,phase:string,device:string,target?:Target):'consumed'|'unhandled'
  read():Snapshot
  subscribe(fn:(event:Notice)=>void):()=>void
  reserve(owner:string,slot:string,bounds:Rect):()=>void
  tokens():ReturnType<typeof tokens>
  arrange(owner:string):Arrangement
}
// One owner may fix the play controls. Its safe rectangle and reservations
// change together, with a single layout event and none when nothing moved.
export type Arrangement={set(safe:Rect,bounds:Readonly<Record<string,Rect>>):void,others():Rect[],release():void}
export const tokens=(safe?:Rect)=>({safe,font:'600 16px/22px Inter, sans-serif',heading:'700 20px/25px Inter, sans-serif',
  compact:'600 14px/19px Inter, sans-serif',gold:'#ffcf36',ink:'#192123',panel:'#172222f5',
  spacing:[4,8,12,16],motion:{help:450,button:160,start:350,pickup:240},target:44})
export function nativeActivation(code:string){
  return code==='Enter'||code==='NumpadEnter'||code==='Space'
}
export function tabIndex(index:number,length:number,reverse:boolean){
  if(!length)return -1
  if(index<0)return reverse?length-1:0
  return (index+(reverse?-1:1)+length)%length
}
export function step(index:number,columns:number,code:string,enabled:boolean[]){
  const delta:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}
  const d=delta[code]
  if(!d||index<0)return index
  for(let i=index+d;i>=0&&i<enabled.length;i+=d){
    if((code==='ArrowLeft'||code==='ArrowRight')&&Math.floor(i/columns)!==Math.floor(index/columns))break
    if(enabled[i])return i
  }
  return index
}
export function overlaps(a:Rect,b:Rect,gap=0){
  return a.x<b.x+b.width+gap&&b.x<a.x+a.width+gap&&a.y<b.y+b.height+gap&&b.y<a.y+a.height+gap
}
// Where a notice of this size goes when others are up: below each one it would cover.
export function below(box:Rect,others:Rect[],gap=8){
  let y=box.y
  for(const r of others.filter(r=>r.height).sort((a,b)=>a.y-b.y))if(overlaps({...box,y},r,gap))y=r.y+r.height+gap
  return y
}
export function rise(action:Rect,thumbs:Rect[]){
  return thumbs.some(t=>overlaps(action,t,8))?Math.max(0,action.y+action.height+8-Math.min(...thumbs.map(t=>t.y))):0
}
export function queue(){
  const listeners=new Set<(n:Notice)=>void>(),pending:Notice[]=[]
  let busy=false
  return {
    subscribe(fn:(n:Notice)=>void){listeners.add(fn);return ()=>{listeners.delete(fn)}},
    publish(n:Notice){
      pending.push(n)
      if(busy)return
      busy=true
      try{while(pending.length){
        const next=pending.shift()!
        for(const fn of [...listeners])try{fn(next)}catch{listeners.delete(fn)}
      }}finally{busy=false}
    },
    clear(){listeners.clear();pending.length=0}
  }
}

// Allocate from the measured HUD, never from a second set of assumed thumb sizes.
export function position(slot:string,size:Rect,safe:Rect,occupied:Rect[],radar:Rect,action:Rect,gap=8){
  const right=safe.x+safe.width,bottom=safe.y+safe.height
  const b={...size,x:right-size.width,y:safe.y+44+gap}
  if(slot==='status'||slot==='area'){
    b.x=slot==='area'?radar.x:radar.x+radar.width+gap
    b.y=slot==='area'?radar.y+radar.height+gap:radar.y+radar.height-b.height
  }
  if(['route','boundary','caption','action'].includes(slot)){
    b.x=safe.x+(safe.width-b.width)/2
    b.y=['caption','action'].includes(slot)?action.y-gap-b.height:safe.y
  }
  b.x=Math.max(safe.x,Math.min(right-b.width,b.x))
  const x=b.x,y=Math.min(b.y,bottom-b.height)
  for(const left of new Set([x,right-b.width,safe.x])){
    b.x=left
    for(const down of [true,false]){
      b.y=y
      while(b.y>=safe.y&&b.y+b.height<=bottom){
        const hit=occupied.find(r=>overlaps(b,r,gap))
        if(!hit)return b
        b.y=down?hit.y+hit.height+gap:hit.y-b.height-gap
      }
    }
  }
}

export function moveCursor(point:number[],side:number,code:string,fast:boolean){
  if(side<=0)return point
  if(code==='Home')return [.5,.5]
  const distance=(fast?10:1)/side
  const dx=Number(code==='ArrowRight')-Number(code==='ArrowLeft')
  const dy=Number(code==='ArrowDown')-Number(code==='ArrowUp')
  return [dx,dy].map((d,i)=>Math.min(1,Math.max(0,point[i]+d*distance)))
}
