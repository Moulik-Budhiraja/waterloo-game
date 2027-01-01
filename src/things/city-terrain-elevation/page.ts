import {overlap} from './register.ts'
// One 256 m sheet with the streamer's two vertex halo: heights in centimetres,
// a validity bit for each vertex, and the flight tile that supplied it.
export const SIDE=133,COUNT=SIDE*SIDE,MASK=Math.ceil(COUNT/8),BYTES=COUNT*3+MASK
const INFERRED=128
export type SurveyPage={height:Int16Array,mask:Uint8Array,source:Uint8Array}
export const held=(p:SurveyPage,k:number)=>!!(p.mask[k>>3]&1<<(k&7))
export const inferred=(p:SurveyPage,k:number)=>!!(p.source[k]&INFERRED)
export const origin=(p:SurveyPage,k:number)=>p.source[k]&~INFERRED
// The slope of the land repeats from row to row. Keep how far each vertex
// departs from its neighbours, with the sign in the lowest bit and low bytes
// before high ones, so the files compress to a fifth.
function guess(a:Int16Array,k:number){
  const west=k%SIDE?a[k-1]:0,north=k>=SIDE?a[k-SIDE]:0
  return k%SIDE&&k>=SIDE?(3*west+3*north-2*a[k-SIDE-1])>>2:west||north
}
export function encodePage(heights:ArrayLike<number>,tiles:ArrayLike<number>,guessed:ArrayLike<number>){
  const out=new Uint8Array(BYTES),height=new Int16Array(COUNT)
  for(let k=0;k<COUNT;k++){
    const valid=Number.isFinite(heights[k])
    height[k]=valid?heights[k]:guess(height,k)
    const d=(height[k]-guess(height,k))<<16>>16,n=d<<1^d>>15
    out[k]=n;out[COUNT+k]=n>>8
    if(valid)out[2*COUNT+(k>>3)]|=1<<(k&7)
    out[2*COUNT+MASK+k]=tiles[k]|(guessed[k]?INFERRED:0)
  }
  return out
}
export function decodePage(bytes:Uint8Array,tiles:number):SurveyPage{
  if(bytes.length!==BYTES)throw Error('Survey page length')
  const height=new Int16Array(COUNT),mask=bytes.slice(2*COUNT,2*COUNT+MASK),source=bytes.slice(2*COUNT+MASK)
  for(let k=0;k<COUNT;k++){
    const n=bytes[k]|bytes[COUNT+k]<<8
    height[k]=guess(height,k)+(n>>>1^-(n&1))
    if((source[k]&~INFERRED)>=tiles)throw Error('Survey page source')
  }
  if(mask[MASK-1]>>(COUNT&7))throw Error('Survey page mask')
  return {height,mask,source}
}
// How far the shipped ground sits above the survey over a sheet's own cells.
export function residual(base:Int16Array,page:SurveyPage){
  const list:number[]=[]
  for(let j=2;j<SIDE-3;j++)for(let i=2;i<SIDE-3;i++){
    const k=j*SIDE+i
    if(held(page,k))list.push(base[k]-page.height[k])
  }
  return overlap(list)
}
