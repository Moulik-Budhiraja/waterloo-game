import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {namespace,message} from './access.mjs'

function identity(){
 if(process.env.WORLD_SIGNING_KEY)return process.env.WORLD_SIGNING_KEY
 const config=execFileSync('ssh',['-G','git@github.com'],{encoding:'utf8',stdio:['ignore','pipe','ignore']})
 const candidates=config.split(/\r?\n/).filter(s=>s.startsWith('identityfile '))
  .map(s=>s.slice(13).replace(/^~\//,homedir()+'/'))
 for(const f of [...candidates,join(homedir(),'.ssh','id_ed25519')]){
  if(!existsSync(f+'.pub')||!/^ssh-(ed25519|rsa) /.test(readFileSync(f+'.pub','utf8')))continue
  return existsSync(f)?f:f+'.pub'
 }
 throw Error('Set WORLD_SIGNING_KEY to the path of your GitHub Ed25519 or RSA SSH identity.')
}
import {readFileSync} from 'node:fs'
export function sign(op,body,file=identity()){
 const time=Date.now(),nonce=crypto.randomUUID()
 let result
 try{
  result=execFileSync('ssh-keygen',['-Y','sign','-n',namespace,'-f',file],{
   input:message(op,time,nonce,body),stdio:['pipe','pipe','ignore'],encoding:'utf8',
   timeout:15000,env:{...process.env,SSH_ASKPASS_REQUIRE:'never'}
  })
 }catch{throw Error('Could not sign with OpenSSH. Unlock your GitHub key in ssh-agent or set WORLD_SIGNING_KEY to its path.')}
 return {'x-world-time':String(time),'x-world-nonce':nonce,'x-world-signature':result.replace(/-----[^\n]+-----|\s/g,'')}
}
