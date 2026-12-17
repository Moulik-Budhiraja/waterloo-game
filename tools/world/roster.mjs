import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {connect} from './client.mjs'

const github=path=>JSON.parse(execFileSync('gh',['api','--hostname','github.com','--paginate','--slurp',path],{encoding:'utf8',timeout:30000})).flat()
export function roster(query=github){
 const members=query('repos/Moulik-Budhiraja/waterloo-game/collaborators?affiliation=all&per_page=100')
 return members.filter(m=>m.permissions?.push).flatMap(m=>query('users/'+encodeURIComponent(m.login)+'/keys?per_page=100')
  .filter(k=>/^ssh-(ed25519|rsa) /.test(k.key)).map(k=>({id:m.id,key:k.key.split(' ')[1]})))
}
export async function sync(call){
 const keys=roster()
 await call('roster',{keys})
 console.log('Verified repository writers:',new Set(keys.map(k=>k.id)).size)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await sync(connect(undefined,process.env.WORLD_KEY_FILE))
