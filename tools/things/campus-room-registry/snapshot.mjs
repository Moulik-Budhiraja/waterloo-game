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
  'This draft identifies '+r.numbered+' numbered rooms and '+r.operatorOnly+' additional study resources. '+
  'A blank count means unknown. All door marks are unverified. No counts imply current availability or permission.','',
  '## Classroom inventory','',
  o.classrooms+' records cover '+o.places+' listed places. '+o.matches.equal+' match the game, '+
  o.matches.different+' differ and '+o.matches.unmatched+' have no matched seats.','']
 function table(head,rows){
  const line=fields=>'| '+fields.map(s=>s??'').join(' | ')+' |'
  lines.push(line(head),line(head.map(()=>'---')),...rows.map(line),'')
 }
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
