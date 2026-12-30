import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {base,query,selector,parsePage} from './pages.mjs'

const root=resolve(process.argv[2]),dest=resolve(process.argv[3])
const terms=['1265','1269','1271','1275']
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const pages=[],extracts=new Map(terms.map(t=>[t,[]]))
function get(path,url,level,term=null,subject=null){
  const bytes=readFileSync(path)
  const captured=statSync(path).mtime.toISOString().slice(0,10)
  const meta={url,level,term,subject,captured,date:null,sha256:sha(bytes)}
  pages.push(meta)
  return {html:bytes.toString('latin1'),meta}
}
for(const level of ['under','grad']){
  const {html}=get(resolve(root,level+'.html'),base+level+'.html',level)
  const options=selector(root,level)
  assert.deepEqual(options.terms,terms,'Review new releases and update the crosswalk')
  assert(html.includes('Spring 2027 information is PRELIMINARY'))
  for(const term of terms)for(const subject of options.subjects){
    const url=query(level,term,subject)
    const {html,meta}=get(resolve(root,term,level+'-'+subject+'.html'),url,level,term,subject)
    try{
      const {date,rows}=parsePage(html,level,term,subject)
      Object.assign(meta,{date,sections:rows.length})
      extracts.get(term).push(...rows)
    }catch(e){throw Error(url+' '+e.message)}
  }
}
const files={}
const manifest={schema:1,pages,terms:{}}
for(const [term,rows] of extracts){
  const json='[\n'+rows.map(row=>JSON.stringify(row)).join(',\n')+'\n]\n'
  files[term+'.json']=json
  manifest.terms[term]={sha256:sha(json),sections:rows.length,provisional:term==='1275'}
}
files['manifest.json']=JSON.stringify(manifest)+'\n'
mkdirSync(dest,{recursive:true})
for(const [file,json] of Object.entries(files))writeFileSync(resolve(dest,file),json)
console.log(pages.length,'inputs',manifest.terms)
