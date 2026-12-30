import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {reconcile,parents} from './import.mjs'
import {frozen} from './observations.mjs'
import {pack} from './release.mjs'

// The full audit includes every parent level, even if there are no records.
// Keep a compact, human-readable projection beside the frozen inputs.
export function snapshot({revision,manifest,report:r}){
 const o=r.observations
 const lines=['# Campus room survey on '+r.day,'',
  'The test revision is '+revision+'.','',
  'The building revision is '+r.parent+'.','',
  'The full report has SHA-256 digest '+manifest.report+'.','',
  '**Coverage fails.** '+r.buildings.length+' buildings include '+r.unreviewed+
   ' levels without a complete room census. '+r.buildings.filter(b=>!b.floors.length).length+
   ' buildings lack even a level inventory. The parent also lists '+r.outdoors.length+' outdoor places.','',
  'This draft identifies '+r.numbered+' numbered rooms, '+r.operatorOnly+' study resources and '+r.venues+' named exam groups. '+
  'A blank count means unknown. Four rear thresholds match the built halls. The remaining marks are unverified. No counts imply current availability or permission.','']
 function table(head,rows){
  const line=fields=>'| '+fields.map(s=>s??'').join(' | ')+' |'
  lines.push(line(head),line(head.map(()=>'---')),...rows.map(line),'')
 }
 lines.push('## Independent checks','',
  r.audit.facilities.sheets.length+' Facilities links, including roof sheets, were compared with the parent. '+
  r.audit.facilities.linked+' link to parent levels. '+r.audit.facilities.unresolved+' lack a physical match. '+
  'The full audit gives each disposition and every member of a shared sheet.','',
  r.audit.osm.zones.length+' map extracts cover the parent footprints. The survey contains '+r.audit.osm.elements+
  ' unique elements, '+r.audit.osm.relations.length+' relations and '+r.audit.osm.doorNodes+' door-tagged nodes. '+
  'See map-survey.json and indoor.json, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).','',
  r.audit.observations+' additional source observations were reconciled. Both differences are empty for the witnessed set. '+
  r.primary+' of '+r.numbered+' numbered IDs have primary sheets. '+r.unknown+' lack a confirmed floor. '+
  r.secondary+' secondary references add no identities. No zero in this report establishes an empty floor.','')
 table(['Campus','Buildings with records','Listed levels','Numbered rooms'],Object.entries(r.partitionsBySite).map(([site,v])=>
  [site,v.witnessed+' of '+v.buildings,v.levels,v.numbered+' of '+r.numbered]))
 for(const [field,counts] of Object.entries({...r.partitions,booking:r.booking.numbered})){
  if(field==='building')continue
  table([field,'Numbered rooms'],Object.entries(counts).map(([value,count])=>[value,count+' of '+r.numbered]))
 }
 lines.push('## Building and sheet counts','',
  'Each row gives witnessed primary IDs by parent sheet key, followed by IDs without a floor. '+
  'The denominator is the number observed for that building. The full JSON report includes all URLs, parts, primary and secondary IDs, raw evidence keys and gaps.','')
 table(['Campus','Building','Numbered rooms','Primary by sheet','Unplaced'],r.buildings.map(b=>[
  b.site,b.code??b.name,b.numbered+' of '+r.numbered,
  b.floors.map(f=>f.key+' ('+f.primary.length+' of '+b.numbered+')').join(', ')||'Level list missing',b.unknown.length+' of '+b.numbered]))
 lines.push('## Classroom inventory','',
  o.classrooms+' records cover '+o.places+' listed places. '+o.matches.equal+' match the game, '+
  o.matches.different+' differ and '+o.matches.unmatched+' have no matched seats.','')
 table(['Source','ID','Listed','Game','Decision'],r.inventory.map(x=>[x.name,x.roomId,x.expected,x.physical,x.match]))
 lines.push('## Davis indoor features','',
  o.indoor+' game polygons have '+o.distinct+' distinct references. '+o.marked+' referenced polygons have marked entries. '+
  o.decisions.room+' link to rooms, '+o.decisions.feature+' are separate features and '+o.decisions.unresolved+' remain unresolved.','',
  '© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). See indoor.json for the original node and way metadata.','')
 table(['Way','Ref','Wing','Marks','Decision','ID or reason'],r.indoor.map(x=>
  [x.key.slice(8),x.ref,x.wing,x.entries.length,x.kind,x.roomId??x.reason]))
 lines.push('## Additional OSM ways','')
 table(['Way','Outside game polygon set'],r.other.map(x=>[x.id,x.reason]))
 return lines.join('\n')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 writeFileSync(process.argv[2],snapshot(pack(reconcile(await parents(),frozen()))))
