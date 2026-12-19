// Emit the compatibility inventory from the synchronized source root.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const groups=[
 ['Feed, projection, controls and replay',/\bwaterloo\.(?:atmosphere|set|choice|tick|value|refresh|status|report|projection)|new Waterloo\(|\b(?:outlook|waterlooSun|lunarDirection|weatherFeed|conditionsPanel)\b|(?:conditions|weather|lunar)\.(?:ts|mjs)|\/conditions\b|#(?:weather|skies|autoWeather|timeOfDay|conditions)\b/],
 ['Sky, shelter and material readers',/\b(?:Atmosphere|Shelter|Air|rainHeight|skyExposure|lobbyWeather|wetness|snowpack|toSun|toMoon|moonPhase|cloudiness|windX|windZ|twilight)\b|\.(?:rain|snow|mist|storm|celsius|altitude)\b/],
 ['Consumer entry points and fixtures',/\b(?:choreTime|Driving|floorType|registerCapture|YardLife|TrailHost)\b|\.(?:foot|weather)\(|\.clockQA\b|\b(?:drive|sound|yardLife|trail|motors)\.(?:tick|step|update|weather)\b/]
]
const files=['src','tests','tools'].flatMap(root=>readdirSync(root,{recursive:true}).map(n=>root+'/'+n))
 .filter(n=>/\.(?:[cm]?js|ts|html|py)$/.test(n)&&!n.includes('/spec-environment-state/')).sort()
const content=files.map(path=>[path,readFileSync(path,'utf8').split('\n')])
const all=load()
console.log('# Environment compatibility inventory\n\n'+all.length+' wishlist entries. Direct readers are '+all.filter(i=>i.deps.includes('environment-state')).map(i=>i.id).join(', ')+'.')
const tiles=JSON.parse(readFileSync('public/assets/campus.json','utf8')).tiles
console.log('\nThe terrain manifest has '+tiles.length+' keys and '+new Set(tiles).size+' distinct tiles.')
for(const [title,pattern] of groups){
 const hits=content.map(([path,lines])=>[path,lines.flatMap((s,i)=>pattern.test(s)?[i+1]:[])]).filter(([,ids])=>ids.length)
 console.log('\n## '+title+'\n\n'+hits.length+' files match the audit, including test doubles and incidental mentions. Line numbers refer to the 19 December 2026 source. The spec gives the compatibility rule for each group.\n')
 for(const [path,ids] of hits)console.log('- `'+path+'` ('+ids.join(', ')+')')
}
