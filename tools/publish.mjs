// Deploy the verified build under the current macOS account. A single
// symlink move switches the static files without restarting the listener.
import {execFileSync,spawnSync} from 'node:child_process'
import {cpSync,mkdirSync,readFileSync,writeFileSync,renameSync,rmSync,symlinkSync,readlinkSync,existsSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import {createHash} from 'node:crypto'

if(process.platform!=='darwin')throw Error('The login service requires macOS')
const addr=execFileSync('tailscale',['ip','-4'],{encoding:'utf8'}).trim()
if(!/^100\.\d+\.\d+\.\d+$/.test(addr))throw Error('No Tailscale IPv4 address')
const label='dev.moulik.waterloo-walk',domain='gui/'+process.getuid()
const app=join(homedir(),'Library','Application Support','Waterloo Walk')
const agents=join(homedir(),'Library','LaunchAgents'),plist=join(agents,label+'.plist')
const files=join(app,'dist'),script=join(app,'tools/server.mjs')
const oldScript=existsSync(script)?readFileSync(script):null
const old=existsSync(files)?readlinkSync(files):null
const target=old==='build-a'?'build-b':'build-a'
const index=readFileSync('dist/index.html')
const code=readFileSync('tools/server.mjs')
const weather=join(app,'tools/conditions.mjs'),feed=readFileSync('tools/conditions.mjs')
const node=process.env.npm_node_execpath||process.execPath
const exe=node.includes('/Cellar/')&&existsSync('/opt/homebrew/opt/node@24/bin/node')?'/opt/homebrew/opt/node@24/bin/node':node
const xml=str=>str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const spec=`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>${label}</string>
  <key>ProgramArguments</key><array>
    <string>${xml(exe)}</string>
    <string>${xml(script)}</string>
    <string>--tailnet</string>
  </array>
  <key>EnvironmentVariables</key><dict>
    <key>TAILNET_IP</key><string>${addr}</string>
    <key>PORT</key><string>4173</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>ThrottleInterval</key><integer>15</integer>
</dict></plist>
`
const loaded=spawnSync('launchctl',['print',domain+'/'+label],{stdio:'ignore'}).status===0
const changed=!existsSync(weather)||!readFileSync(weather).equals(feed)||!oldScript?.equals(code)||!existsSync(plist)||readFileSync(plist,'utf8')!==spec
const url='http://'+addr+':4173/'
const switchTo=name=>{
  const next=files+'.next-'+process.pid
  symlinkSync(name,next,'dir')
  renameSync(next,files)
}
mkdirSync(agents,{recursive:true})
mkdirSync(join(app,'tools'),{recursive:true})
rmSync(join(app,target),{force:true,recursive:true})
cpSync('dist',join(app,target),{recursive:true})
switchTo(target)
if(changed||!loaded){
  if(loaded)execFileSync('launchctl',['bootout',domain+'/'+label])
  writeFileSync(weather,feed)
  writeFileSync(script,code)
  writeFileSync(plist,spec)
  execFileSync('plutil',['-lint',plist])
  execFileSync('launchctl',['bootstrap',domain,plist])
}
let problem
for(let i=0;i<40;i++){
  try{
    const response=await fetch(url,{signal:AbortSignal.timeout(1500)})
    if(!response.ok||!index.equals(Buffer.from(await response.arrayBuffer())))throw Error('Index differs')
    const js=await fetch(url+'main.js')
    if(!js.ok||!readFileSync('dist/main.js').equals(Buffer.from(await js.arrayBuffer())))throw Error('Bundle differs')
    console.log('Serving',createHash('sha256').update(index).digest('hex').slice(0,10),'at',url)
    process.exit(0)
  }catch(e){problem=e;await delay(250)}
}
if(old)switchTo(old)
throw problem
