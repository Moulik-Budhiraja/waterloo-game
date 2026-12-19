// Run from the synchronized source root. Check the source rows and weighting arithmetic.
import {readFileSync, readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import assert from 'node:assert/strict'
const items=load(), users=items.filter(i=>i.deps.includes('weather-system'))
const keys=new Set(JSON.parse(readFileSync('public/assets/campus.json')).tiles)
console.log({items:items.length,direct:users.length,tiles:keys.size,first:[...keys].sort()[0]})
console.log(users.map(i=>i.id).sort().join(', '))
const days=[31,28,31,30,31,30,31,31,30,31,30,31]
// ECCC climate 6144239, 1991-2020, days >=0.2 mm and total liquid equivalent.
const wet=[17.7,12.9,13.2,13.5,13.4,12.7,13.2,11.2,12,14.7,14.8,15]
const total=[66.3,46.1,57,81.2,80.2,80.5,96.2,67.2,75.2,71,74.9,54.9]
// ECCC climate 6149387, 1981-2010, days >=0.2 cm and snowfall.
const snow=[16.1,11.9,9,3.3,.18,0,0,0,0,.91,6.5,14.4]
const cm=[43.7,30.3,26.5,7.3,.4,0,0,0,0,1.4,13,37.2]
const sum=a=>+a.reduce((s,x)=>s+x,0).toFixed(6)
console.log({wet:sum(wet),total:sum(total),snow:sum(snow),cm:sum(cm)})
const historical=[5.6,5,6.9,11.5,12.4,12,10.6,10.7,12.2,13.7,11.6,6.9]
const rain=wet.map((w,i)=>Math.min(w,Math.max(w-snow[i],historical[i])))
const both=wet.map((w,i)=>+(rain[i]+snow[i]-w).toFixed(6))
console.log({both,rainDays:sum(rain),mixedDays:sum(both)})
console.log({liquidOnly:sum(wet.map((w,i)=>w-snow[i]))})
for(let i=0;i<12;i++){
 assert(0<=snow[i]&&snow[i]<wet[i]&&wet[i]<days[i])
 assert(both[i]>=0&&both[i]<=snow[i]&&both[i]<=rain[i])
 const s=snow[i]?cm[i]/snow[i]:0
 const r=(total[i]-cm[i])/rain[i]
 assert(r*.25>=.2&&(!s||s*.25>=.2))
 console.log(i+1,'snow cm/day',s.toFixed(6),'rain mm/day',r.toFixed(6))
}
// Validate the example totals separately from the production planner.
assert.deepEqual([sum(wet),sum(total),sum(snow),sum(cm),sum(rain),sum(both)],[164.3,850.7,62.29,159.8,123.61,21.6])
assert.equal(sum([.45*.25,.35*.75,.15*2.5,.05*5]),1)
const near=(x,y)=>assert(Math.abs(x-y)<1e-6)
for(let i=0;i<12;i++){
 const liquid=total[i]-cm[i]
 const daily=liquid/rain[i]
 near(daily*rain[i]+cm[i],total[i])
 if(i>=5&&i<=8)assert.equal(cm[i]+snow[i],0)
 for(const x of [daily,...(snow[i]?[cm[i]/snow[i]]:[])]){
  for(const low of [.25,.75,2.5,5])for(const high of [.25,.75,2.5,5]){
   const a=low*x,b=high*x,mid=Math.min(a,b)/3.5
   for(const side of [a,b]){
    const peak=(side-.5*mid)/3
    assert(mid>0&&peak+1e-12>=mid&&peak<=side/3)
    near(.5*peak+2*peak+.5*(peak+mid),side)
   }
  }
 }
}
const october=(total[9]-cm[9])/rain[9]*.75
near(october,3.785352)
near(october/3.5,1.081529)
near(.204+.342*Math.sqrt(october/3),.588166)
near(october/3*.09375,.118292)
const match=/\b(?:conditionsPanel|createEnvironment|environmentQA|weatherFeed|waterlooSun|outlook|Waterloo|rainHeight|wetness|snowpack|skyExposure)\b|\bwaterloo\.(?:atmosphere|set|value|choice|tick|report|refresh|status|environment|project|projection|accept)\b|#(?:summary|conditions|weather|skies|autoWeather|source)\b|\.(?:rain|snow|mist|storm|cloud|celsius|reported)\b|(?:conditions|weather|atmosphere)\.(?:ts|mjs)|\/conditions\b/
const paths=['index.html',...['src','tests','tools'].flatMap(root=>readdirSync(root,{recursive:true}).map(f=>root+'/'+f))]
const hits=paths.filter(f=>/\.(?:[cm]?js|ts|html|css|py)$/.test(f)&&!f.includes('/spec-weather-system/')&&match.test(readFileSync(f,'utf8'))).sort()
console.log('Compatibility candidates',hits.length)
console.log(hits.join('\n'))
