// From the synchronized source root, count source fixtures before projecting another season.
import {readFileSync, readdirSync} from 'node:fs'
import {varsity} from '../../../../src/things/events-calendar/varsity.ts'
import {convert, intramurals} from '../../../../src/things/sports-rules/fixtures.ts'
import {grounds} from '../../../../src/things/sports-rules/grounds.ts'
const rows = varsity.filter(row => row[0] === 'athletics.uwaterloo.ca')
const venues = Object.groupBy(rows, row => row[4])
const times = venues['Carl Totzke Court (PAC)'].map(row => Date.parse(row[3]+'Z')).sort((a,b)=>a-b)
const fixtures = convert(varsity,2026)
const consumers = readdirSync('design/wishlist').filter(file=>file.endsWith('.json'))
  .flatMap(file=>JSON.parse(readFileSync('design/wishlist/'+file,'utf8')))
  .filter(row=>row.deps?.includes('warriors-athletics-schedule')).map(row=>row.id)
console.log({
  home:rows.length,
  byVenue:Object.fromEntries(Object.entries(venues).map(([name,list])=>[name,list.length])),
  courtPairs90:times.filter((t,i)=>t-times[i-1]===90*60000).length,
  games:fixtures.matches.filter(row=>row.home==='waterloo-warriors').length,
  exceptions:fixtures.rejected.filter(row=>row.id.startsWith('warriors-')).map(row=>row.id),
  leagueTemplates:intramurals.length,
  grounds:grounds.filter(row=>/^(pac-|cif-|playing-field-|warrior-field$|icefield$|field-house$|campus-sand-[345]$)/.test(row.id)).length,
  consumers
})
