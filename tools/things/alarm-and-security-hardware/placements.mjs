import {mkdirSync,writeFileSync} from 'node:fs'
import {run,readFamily} from '../placement-data/cli.mjs'
const owner='alarm-and-security-hardware'
for(const family of ['fire','intrusion','gates']){
  const dir='tools/things/'+owner+'/placements/'+family
  mkdirSync(dir,{recursive:true})
  // Training hardware has no permanent placement row. Retain both real openings for the city audit.
  const config={version:1,owner,family,sources:{},coverage:[],inputs:[],decisions:{}}
  if(family==='fire'){
    config.sources.plan={kind:'owner',publisher:'Waterloo Walk',credit:'Waterloo Walk',
      url:'https://github.com/Moulik-Budhiraja/waterloo-game/blob/main/public/assets/campus.json',
      locator:'43250626 LIB mapped entrances',date:'2026-12-13',meaning:'snapshot',retrieved:'2026-12-26'}
    config.review=[[-14.16623,48.902994],[-11.484433,47.562858]].map(([x,z],i)=>({
      id:'lib-entry-'+i,reason:'Opening at '+x+', '+z+' is not a surveyed alarm mount',sources:['plan']}))
    config.coverage.push({city:'Waterloo',state:'unsurveyed',date:'2026-12-26',sources:['plan'],
      gaps:['No permanent mounts verified. Temporary equipment excluded.'],
      geometry:{type:'Polygon',coordinates:[[[-25,37],[-10,37],[-10,50],[-25,50],[-25,37]]]}})
  }
  writeFileSync(dir+'/family.json',JSON.stringify(config,null,2)+'\n')
  run('build',owner,family)
  const {revision}=run('check',owner,family)
  const data=readFamily(owner,family)
  if(data.revision!==revision||data.rows().length)throw Error('Unexpected fixture publication')
  console.log(family,revision)
}
