import {readFileSync} from 'node:fs'
const fixture=JSON.parse(readFileSync(new URL('../../world/findings/spec-grt-network-and-timetables/calls.json',import.meta.url)))
const seconds=value=>value.split(':').reduce((n,v)=>n*60+Number(v),0)
export function sample(){
  const patterns=[],templates=[],records=[]
  for(const [id,t] of Object.entries(fixture.trips)){
    const i=patterns.length
    patterns.push([t.route,t.direction,t.headsign,t.shape,t.calls.map(c=>c[1])])
    templates.push(t.calls.map(([seq,,a,b,p,d])=>[+seq,seconds(a),seconds(b),+p,+d,'','']))
    records.push([id,id,t.block,i,i,0,0,0])
  }
  return {meta:{revision:fixture.sha256,source:fixture.source,first:'2026-12-15',last:'2026-12-20'},
    patterns,templates,records,dates:{'2026-12-17':Object.keys(fixture.trips)},stops:{},routes:{},shapes:{}}
}
