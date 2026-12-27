import {distSq,inRing,type Ring} from '../../geo.ts'
import {lotTrials,names,ringTrials,type Regime,type Site,type Trial} from './sites.ts'

type Survey={id:string,date?:string,accuracy?:number|null,municipality:string,regime?:Regime}
type Area=Survey & {kind:'reserve'|'regime'|'vacant'|'seal',p:Ring,holes?:Ring[]}
type Line=Survey & {kind:'opening'|'panel',line:Ring,width:number}
export type Evidence=Site|Area|Line
export type Records=Map<string,{revision:number,sites:Evidence[]}>
function points(p:Ring,n:number){return p.length>=n&&p.every(([x,z])=>Number.isFinite(x)&&Number.isFinite(z))}
export function valid(r:Evidence){
 if(!r.id?.trim()||r.date!==undefined&&!Number.isFinite(Date.parse(r.date))||
    r.accuracy!=null&&(!Number.isFinite(r.accuracy)||r.accuracy<0)||
    r.regime&&!['tended','ordinary','neglected'].includes(r.regime))return false
 if('line' in r)return !!r.municipality&&points(r.line,2)&&Number.isFinite(r.width)&&r.width>=0
 if('p' in r)return !!r.municipality&&points(r.p,3)&&!r.holes?.some(h=>!points(h,3))&&(r.kind!=='regime'||!!r.regime)
 return Number.isFinite(r.x)&&Number.isFinite(r.z)&&(!r.species||names.includes(r.species))&&
  [r.liquidMm,r.irrigationMm,r.snowDepthM].every(v=>v===undefined||Number.isFinite(v)&&v>=0)
}
const date=(r:Evidence)=>r.date?Date.parse(r.date):-Infinity
function contains(area:Area,{x,z}:Site){
 const inside=(p:Ring)=>inRing(x,z,p)||p.some((a,i)=>distSq(x,z,a,p[(i+1)%p.length])<=1e-18)
 return inside(area.p)&&!area.holes?.some(inside)
}
// Site owners submit whole, revisioned surveys. Rebuild from immutable sources
// so a withdrawn exclusion restores the original draws rather than rerolling.
export function merge(rows:Trial[],records:Records){
 const reports=[...records].flatMap(([source,entry])=>entry.sites.map(r=>({source,r})))
 reports.sort((a,b)=>date(b.r)-date(a.r)||(a.r.accuracy??Infinity)-(b.r.accuracy??Infinity)||
  (a.source<b.source?-1:a.source>b.source?1:0))
 const seen=new Set<string>(),areas:{source:string,r:Area}[]=[]
 for(const {source,r} of reports){
  if(seen.has(r.id))continue
  seen.add(r.id)
  if('p' in r&&r.kind!=='vacant'){areas.push({source,r});continue}
  const trials='line' in r?r.kind==='opening'?ringTrials(r.line,17,0,r.municipality,0,r.id,r.width):
   [-1,1].flatMap(side=>ringTrials(r.line,17,side,r.municipality,r.width/2,r.id)):
   'p' in r?lotTrials({...r,vacant:true}):[r]
  for(const trial of trials)rows.push({...trial,owner:source,date:r.date,accuracy:r.accuracy,
   regime:r.regime??trial.regime??'ordinary'})
 }
 for(const row of rows){
  let assigned=false
  for(const {source,r} of areas){
   if(!contains(r,row))continue
   if(r.kind==='regime'&&!assigned){
    row.regime=r.regime;row.owner=source;assigned=true
   }else if(r.kind==='reserve'||r.kind==='seal'&&row.habitat==='crack'&&date(r)>=date(row)){
    row.reason??=r.kind
   }
  }
 }
 return rows
}
