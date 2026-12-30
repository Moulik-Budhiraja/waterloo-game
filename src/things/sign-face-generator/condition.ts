import {bucket,hash,wearStates,type Wear} from '../material-library/catalog.ts'
import type {Face,Side} from './catalogue.ts'

export type Point=[number,number]
export type Patch={id:string,side:Side,contour:Point[],rotation:number,order:number}
export type Sticker=Patch&{ink:string}
type Condition={wear?:Wear,fade?:number,stickers?:Sticker[],missing?:Patch[],damage?:number}
export type State=Condition&{
  seed?:number,observed?:Condition,saved?:Condition&{revision:number},
  wearBucket?:number,stickerBucket?:number,fixings?:[number,number,number][]
}
export const maxMarks=8,maxEdges=64
export function unit(n:number){
  if(!Number.isFinite(n))throw Error('Non-finite fraction')
  return Math.min(1,Math.max(0,n))
}
const corners=['lower-right','lower-left','upper-right','upper-left']
export function positions({layout,entry}:Face){
  // A regular octagon also has to clear the diagonal by 12 mm.
  const w=layout.width/2,h=entry.height/2,stop=entry.outline==='octagon'
  const edge=stop?(w-layout.border-12)/Math.SQRT2:w-12
  return corners.map((_,i):Point=>[(i%2?-1:1)*(edge-16),
    (i<2?-1:1)*((stop?edge:h-layout.border-12)-9)])
}
function place(face:Face,fixings:number[][]){
  const attempts:string[]=[]
  // The new vector layouts include reservations for borders, icons and
  // holes outside their text bounds. Fail closed until a free corner is
  // verified. This does not affect explicitly observed or saved marks.
  if(!['cw-611','ra-1','edwin'].includes(face.entry.family))
    return {stickers:[],attempts:[...corners],omissions:1,corner:null}
  for(const [i,[x,y]] of positions(face).entries()){
    attempts.push(corners[i])
    const hit=fixings.some(([a,b,r])=>Math.hypot(Math.max(0,Math.abs(a-x)-16),Math.max(0,Math.abs(b-y)-9))<=5+r)
    const overlap=face.layout.sides[0].runs.some(({bounds:[l,b,r,t]})=>l<x+16&&r>x-16&&b<y+9&&t>y-9)
    if(hit||overlap||Math.abs(x)+16>face.layout.width/2||Math.abs(y)+9>face.entry.height/2)continue
    const contour:Point[]=[[x-16,y-9],[x+16,y-9],[x+16,y+9],[x-16,y+9]]
    const paper:Sticker={id:'inferred',side:'front',contour,ink:'#e4dcc2',rotation:0,order:0}
    return {stickers:[paper],attempts,omissions:0,corner:corners[i]}
  }
  return {stickers:[],attempts,omissions:1,corner:null}
}
export function condition(face:Face,owner:string,input:State){
  const seed=input.seed??hash(owner,'panel','sign-sheet')
  const w=input.wearBucket??seed%100,s=input.stickerBucket??hash(owner,'panel','sticker')%100
  const revision=input.saved?input.saved.revision:0
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Number.isSafeInteger(revision)||revision<0||
    ![w,s].every(n=>Number.isInteger(n)&&n>=0&&n<100))throw Error('Invalid condition seed or revision')
  const state={...input,...input.observed,...input.saved}
  const wear=state.wear??bucket(w)
  if(!wearStates.includes(wear))throw Error('Unknown sign wear')
  const fade=unit(state.fade??{clean:0,used:.08,worn:.18}[wear])
  const fixings=[...face.entry.fasteners,...(input.fixings??[])]
  if(fixings.some(p=>p.length!==3||!p.every(Number.isFinite)||p[2]<0))throw Error('Invalid exclusion')
  const threshold={clean:0,used:8,worn:20}[wear]
  const inferred=state.stickers===undefined&&s<threshold
  const paper=inferred?place(face,fixings):{stickers:state.stickers??[],attempts:[],omissions:0,corner:null}
  const missing=state.missing??[],marks=[...missing,...paper.stickers]
  if(marks.length>maxMarks||marks.reduce((n,p)=>n+p.contour.length,0)>maxEdges)throw Error('Mark budget exceeded')
  const ids=new Set<string>()
  for(const p of marks){
    if(!p.id||ids.has(p.id)||!face.layout.sides.some(r=>r.side===p.side)||
      !Number.isFinite(p.rotation)||!Number.isSafeInteger(p.order)||p.contour.length<3||
      p.contour.some(q=>q.length!==2||!q.every(Number.isFinite)))throw Error('Invalid panel mark')
    ids.add(p.id)
  }
  if(paper.stickers.some(p=>!/^#[a-f0-9]{6}$/i.test(p.ink)))throw Error('Invalid sticker ink')
  const stickers=[...paper.stickers].sort((a,b)=>a.order-b.order||(a.id<b.id?-1:1))
  return {...paper,seed,revision,wear,fade,damage:unit(state.damage??0),stickers,missing,inferred}
}
export type Surface=ReturnType<typeof condition>
