import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {repository} from './repository.mjs'
import {connect} from './client.mjs'

export async function mirror(call,repo){
 const {head,mirror}=await repo.pull(call)
 const {git,text}=repo
 git(['fetch','--no-tags','origin','refs/heads/main:refs/remotes/origin/main'])
 const upstream=text('rev-parse','refs/remotes/origin/main')
 let next=head
 if(upstream!==head){
  const common=text('merge-base',head,upstream)
  if(common===head)next=upstream
  else if(common!==upstream){
   // A GitHub edit raced the board. Only accept a clean three-way merge.
   const tree=text('merge-tree','--write-tree',head,upstream)
   next=text('commit-tree',tree,'-p',head,'-p',upstream,'-m','Merge GitHub changes into the shared world')
  }
  if(next!==upstream)git(['push','origin',next+':refs/heads/main'])
 }
 if(next!==head)await call('upstream',{base:head,head:next})
 else if(mirror!==head)await call('checkpoint',{base:mirror,head})
 if(text('branch','--show-current')==='main'&&!text('status','--porcelain')&&
    text('merge-base','HEAD',next)===text('rev-parse','HEAD')&&text('rev-parse','HEAD')!==next)
  git(['merge','--ff-only',next])
 return next
}

// The game service swaps builds only after its checks and browser replay pass.
// Run separately so a long replay never delays the next Git checkpoint.
export async function release(call,repo,home){
 const {mirror:head}=await call('revision')
 const file=join(home,'served-revision')
 const last=existsSync(file)?readFileSync(file,'utf8').trim():null
 if(last===head)return
 const changed=!last||repo.text('diff','--name-only',last,head,'--','src','public','tools/build.mjs','tools/build-stages.mjs','tools/things/performance-budget','tools/things/capture-harness','tools/things/movement-test-courses','tools/things/player-controller','design/specs/performance-budget.md','tools/server.mjs','tools/conditions.mjs','index.html','REFERENCES.md','package.json','package-lock.json')
 if(changed){
  const cwd=mkdtempSync(join(home,'build-'))
  try{
   repo.materialize(head,cwd)
   const {PATH,HOME,TMPDIR,USER}=process.env
   execFileSync('npm',['run','deploy'],{cwd,env:{PATH,HOME,TMPDIR,USER},stdio:'inherit'})
  }finally{rmSync(cwd,{recursive:true,force:true})}
 }
 writeFileSync(file,head+'\n')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const call=connect(process.env.WORLD_URL,process.env.WORLD_KEY_FILE)
 const repo=repository()
 if(process.argv.includes('--release'))await release(call,repo,process.env.WORLD_HOME)
 else console.log('Mirrored',await mirror(call,repo))
}
