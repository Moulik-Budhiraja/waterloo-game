// The large Ontario extract stays in the private work directory. Validate
// the download against the dated publisher's checksum before processing it.
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {hash} from '../placement-data/records.mjs'
const dir=process.argv[2],sources=[]
const dated='https://download.geofabrik.de/north-america/canada/ontario/ontario-261228.osm.pbf'
const pbf=join(dir,'ontario.osm.pbf')
execFileSync('curl',['-fsSL','--retry','2','-C','-','-o',pbf,dated])
execFileSync('md5sum',['-c','-'],{input:'2eeecb4950f6f192d7ccac8033813bbc  '+pbf+'\n'})
function capture(file,date,query){
 const data='[out:json][timeout:180][date:"'+date+'"];'+query
 const url='https://overpass-api.de/api/interpreter?data='+encodeURIComponent(data)
 const path=join(dir,file+'.json')
 execFileSync('curl',['-fsSL','--compressed','--retry','2','-A','WaterlooWalk-DataCheck/1.0 (https://world.moulik.dev)','-o',path,url])
 sources.push({file,url,date,digest:hash(readFileSync(path))})
}
const now='2026-12-28T00:00:00Z'
capture('boundaries',now,'rel(id:2062154,2062153);out meta geom;')
for(const id of ['3602062154','3602062153']){
 const query='area('+id+')->.a;(wr[building](area.a);wr["building:part"](area.a););out '
 capture(id,now,query+'meta geom;')
 capture('old-'+id,'2026-12-19T12:00:00Z',query+'tags;')
}
writeFileSync(join(dir,'sources.json'),JSON.stringify({dated,sources}))
