import {signals} from '../../../../src/things/events-calendar/signals.ts'
import {orders,streets} from '../../../../src/things/events-calendar/network.ts'
import {serves} from '../../../../src/things/events-calendar/consumers.ts'
// Run from source. Missing community calendars cannot establish an empty programme.
import {execFileSync} from 'node:child_process'
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs'
import {resolve,relative} from 'node:path'
import assert from 'node:assert/strict'
import {edition} from '../../../../src/things/events-calendar/catalogue.ts'
import {load} from '../../wishlist.mjs'
const out=resolve(process.argv[2])
assert(relative('.',out).startsWith('../'))
mkdirSync(out,{recursive:true})
const pages=[],retrieved=new Date().toISOString()
function read(url){
  const file=pages.length+'.html'
  let status
  try{status=execFileSync('curl',['-sSL','--max-time','20','--proto','=https','-o',resolve(out,file),'-w','%{http_code}',url],{encoding:'utf8'})}
  catch{status='failed'}
  pages.push({url,status,file,retrieved})
  return status==='200'?readFileSync(resolve(out,file),'utf8'):''
}
for(const [url,community] of [['https://www.waterloo.ca/arts-culture-and-events/city-events/','https://events.waterloo.ca/'],
  ['https://www.kitchener.ca/arts-culture-and-events/events/','https://calendar.kitchener.ca/']]){
  const html=read(url)
  read(community)
  const children=new Set()
  for(const [,ref] of html.matchAll(/href="([^"]+)"/gi)){
    const child=new URL(ref,url)
    if(child.href.startsWith(url)&&child.pathname!==new URL(url).pathname)children.add(child.origin+child.pathname)
  }
  for(const child of [...children].sort())read(child)
}
const manifest=JSON.parse(readFileSync('public/assets/things/landmark-register/placements/sites/manifest.json'))
const rows=edition(2026)
const groups={}
for(const field of ['city','site','series','category','source','status']){
  groups[field]={}
  for(const r of rows)(groups[field][r[field]]??=[]).push(r.id)
  for(const [k,ids] of Object.entries(groups[field]))groups[field][k]={count:ids.length,ids:ids.sort()}
}
const unmatched=load().filter(t=>t.deps.includes('events-calendar')&&!rows.some(r=>serves(t.id,r))).map(t=>t.id).sort()
const failures=pages.filter(p=>p.status!=='200')
const registrations=signals(2026)
const unexplained=unmatched.filter(id=>!registrations.some(s=>s.owner===id))
const peak=rows.reduce((a,b)=>a.peak>b.peak?a:b)
const peakTrips=orders(peak,streets).inbound
assert.equal(peakTrips,Math.ceil(peak.peak/1000))
for(const r of rows)assert.equal(r.inventory.barrier??0,orders(r,streets).entries.length*2,r.id)
const report={year:2026,registrations,unexplained,peak:peak.peak,peakTrips,pages,failures,landmarkCoverage:manifest.counts,unverifiedSites:[...new Set(rows.filter(r=>!r.parcel).map(r=>r.site))],unmatched,groups,
  rows:rows.map(({id,source,revision,status,evidence,parcel,fixtureId})=>({id,source,revision,status,evidence,parcel,fixtureId}))}
writeFileSync(resolve(out,'audit.json'),JSON.stringify(report,null,2))
console.log({pages:pages.length,failures,landmarkCoverage:manifest.counts,unverifiedSites:report.unverifiedSites,unmatched:unmatched.length})
if(failures.length||unmatched.length||report.unverifiedSites.length)process.exitCode=1
