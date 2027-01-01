import {readFileSync,readdirSync,existsSync,writeFileSync} from 'node:fs'
import {basename,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import ts from 'typescript'
import {messages} from '../../../src/things/localized-text-system/messages.ts'
import {renderCatalogue} from './branches.mjs'
import {verifyShell} from './shell.mjs'
import {rawText,spoken} from './raw.mjs'

const read=file=>readFileSync(file,'utf8')
const relative=name=>new URL(name,import.meta.url)
const ids=new Map(messages.map(m=>[m.id,m]))
const reviewers=relative('./writers.json')
const pending=relative('./fr-CA-pending.json')
const keyCall=/^(?:boardText|fixed|ref|copy|lineKey|lineRef|words|label|promptText|action|actionText)$/
const targets=/\.(?:textContent|innerText|innerHTML|ariaLabel|title|alt|placeholder|label)\s*[+?]?=[^=]|\b(?:createTextNode|insertAdjacentHTML|setAttribute|fillText|strokeText|show|notify|record|serve|interact|counter|bindLines|relabel|present|choice|actionChoice|option)\s*\(|\b(?:label|textKey)\s*:/
const writers=new Set(['textContent','innerText','innerHTML','ariaLabel','title','alt','placeholder','label'])
const calls=new Map(Object.entries({fillText:0,strokeText:0,createTextNode:0,insertAdjacentHTML:1,show:0,notify:0,record:0,
  interact:3,serve:3,counter:0,bindLines:1,relabel:1,present:0,choice:0,actionChoice:0,option:0}))
const location=(file,line,field)=>({file,line,field,owner:file.split('/')[1]==='things'?file.split('/')[2]:basename(file).split('.')[0]})
const keyPattern=/['"]([a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*){2,})['"]/g
const keys=text=>[...text.matchAll(keyPattern)].map(m=>m[1]).filter(k=>ids.has(k))
const direct=node=>ts.isStringLiteralLike(node)||ts.isTemplateExpression(node)
const excerpt=text=>text.replace(/\s+/g,' ').trim()
const literalText=node=>ts.isStringLiteralLike(node)?node.text:undefined
const fieldName=node=>ts.isPropertyAccessExpression(node)?node.name.text:ts.isIdentifier(node)?node.text:undefined

// Use actual syntax for writer arguments. A reviewed relay is tied to its
// expression, file, field and occurrence count, never to a city or directory.
export function inspect(file,source,add){
  if(file.endsWith('/localized-text-system/messages.ts'))return
  const lines=source.split('\n')
  for(const [i,line] of lines.entries())for(const key of keys(line))
    add({...location(file,i+1,'descriptor'),key,owner:ids.get(key).owner})
  if(!targets.test(source)&&!/\b(?:ref|fixed|lineRef|lineKey|words|copy|boardText|action|label|promptText|original)\s*\(|\bpromptText:/.test(source))return
  const root=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true)
  const at=(node,field)=>location(file,root.getLineAndCharacterOfPosition(node.getStart(root)).line+1,field)
  function fail(node,reason){throw Error(file+':'+at(node,'').line+' '+reason)}
  function field(node,kind,arg){
    if(!arg)return
    const text=excerpt(arg.getText(root)),matched=keys(text)
    const hit=at(node,kind)
    if(kind==='textKey'){
      const key=literalText(arg)
      if(!key||!['speech','sound'].includes(ids.get(key)?.channel))fail(arg,'missing caption key')
    }
    if(matched.length&&!direct(arg)){
      add({...hit,keys:matched})
      return
    }
    const value=literalText(arg)
    if(kind==='textKey'&&matched.length){add({...hit,key:value});return}
    if(value===''||value==='×'||value==='✓'||value==='\n'||value===' '){
      add({...hit,classification:'decoration'})
      return
    }
    if((direct(arg)||ts.isBinaryExpression(arg)&&arg.operatorToken.kind===ts.SyntaxKind.PlusToken&&
      [arg.left,arg.right].some(n=>direct(n)&&/[a-z]/i.test(n.getText(root))))&&
      /^(textContent|ariaLabel|innerText|fillText|strokeText|createTextNode|aria-label|aria-description|aria-valuetext|placeholder)$/.test(kind))
      fail(arg,'direct UI text '+kind)
    add({...hit,relay:text})
  }
  function visit(node){
    if(ts.isCallExpression(node)){
      const method=fieldName(node.expression),args=node.arguments
      if(keyCall.test(method)&&ts.isIdentifier(node.expression)&&args[0]){
        const key=literalText(args[0])
        if(key&&key.includes('.')&&!ids.has(key))fail(node,'unknown key '+key)
      }
      if(method==='setAttribute'&&args[0]&&/^aria-(label|valuetext|description)$|^(title|placeholder|alt)$/.test(literalText(args[0])))
        field(node,literalText(args[0]),args[1])
      if(calls.has(method))field(node,method,args[calls.get(method)])
      if(method==='show'&&args.length>=3)field(node,'body',args[1])
    }else if(ts.isBinaryExpression(node)&&ts.isPropertyAccessExpression(node.left)&&writers.has(node.left.name.text)&&
      [ts.SyntaxKind.EqualsToken,ts.SyntaxKind.PlusEqualsToken,ts.SyntaxKind.QuestionQuestionEqualsToken].includes(node.operatorToken.kind)){
      field(node,node.left.name.text,node.right)
    }else if(ts.isPropertyAssignment(node)&&['textKey','label'].includes(node.name.text)){
      field(node,node.name.text,node.initializer)
    }
    ts.forEachChild(node,visit)
  }
  visit(root)
  if(!spoken.some(path=>file.startsWith(path)))for(const node of rawText(root))fail(node,'words without a key '+excerpt(node.getText(root)))
}

function paths(root){return readdirSync(root,{recursive:true}).map(file=>join(root,file).replaceAll('\\','/')).sort()}
// The only authored static HTML is a generated projection. Bindings and
// decorative close glyphs carry no translatable wording.
function inspectShell(html,add){
  const markup=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,block=>block.replace(/[^\n]/g,''))
  for(const match of markup.matchAll(/(<[^>]+>)([^<]*)/g)){
    const [,tag,body]=match,line=markup.slice(0,match.index).split('\n').length
    const text=body.trim()
    if(text&&!/\bdata-(copy|boot)=/.test(tag)){
      if(!(tag==='<kbd>'&&['M','W A S D'].includes(text))&&text!=='×')throw Error('index.html:'+line+' unkeyed label')
      add({...location('index.html',line,'text'),classification:text==='×'?'decoration':'binding'})
    }
    for(const [,attribute] of tag.matchAll(/\s(aria-label|aria-description|title|placeholder|alt)="[^"]+"/g)){
      const marker=attribute==='aria-label'?'name':attribute==='title'?'tip':undefined
      if(!marker||!tag.includes('data-'+marker+'='))throw Error('index.html:'+line+' unkeyed '+attribute)
    }
    for(const [,field,key] of tag.matchAll(/data-(name|tip|copy|boot)="([^"]+)"/g))
      add({...location('index.html',line,field),key,owner:ids.get(key).owner})
  }
}
function collect(){
  verifyShell()
  const records=[],add=entry=>records.push(entry)
  for(const file of paths('src')){
    if(file.endsWith('.ts'))inspect(file,read(file),add)
    if(file.endsWith('.css'))for(const [i,line] of read(file).split('\n').entries()){
      for(const [,value] of line.matchAll(/(?:^|[;{])\s*content:\s*([^;}]+)/g)){
        if(!/^(['"])✓?\1$/.test(value))throw Error(file+':'+(i+1)+' unkeyed CSS')
        add({...location(file,i+1,'content'),classification:'decoration'})
      }
    }
  }
  inspectShell(read('index.html'),add)
  for(const file of paths('tools')){
    if(!/\.(mjs|js|ts)$/.test(file)||file.startsWith('tools/world/')||file.includes('/localized-text-system/'))continue
    const source=read(file)
    if(!/\.(fill|stroke)Text\(/.test(source))continue
    for(const [i,line] of source.split('\n').entries())if(/\.(fill|stroke)Text\(/.test(line))
      add({...location(file,i+1,'generator'),relay:excerpt(line)})
  }
  for(const [name,classification] of Object.entries({'assembly.json':'scene-geometry','campus.json':'place-names',
    'population.json':'resident-data','signs.json':'scene-lettering','signs.webp':'scene-lettering'})){
    const file='public/assets/'+name
    if(!existsSync(file))throw Error('Missing source '+file)
    add({...location(file,1,'asset'),classification})
  }
  return records
}
const signature=({file,field,relay})=>[file,field,relay].join(' | ')
export function review(){
  const rows=collect().filter(row=>row.relay).map(signature)
  return rows.sort()
}

const unchanged=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export function audit(){
  const catalogue=renderCatalogue()
  const known=JSON.parse(read(pending))
  if(!unchanged(catalogue.untranslated,known))throw Error('Review fr-CA-pending.json with the catalogue')
  const allow=new Map()
  for(const [classification,entries] of Object.entries(JSON.parse(read(reviewers)))){
    for(const entry of entries){
      const values=allow.get(entry)??[]
      values.push(classification);allow.set(entry,values)
    }
  }
  const records=collect()
  for(const row of records){
    if(!row.relay)continue
    const key=signature(row),kind=allow.get(key)?.pop()
    if(!kind)throw Error('Unclassified writer at '+row.line+' '+key)
    row.classification=kind
  }
  for(const [key,list] of allow)if(list.length)throw Error('Stale writer '+key)
  const {total,translated,untranslated,failed,coverage}=catalogue
  const perLocale=(requested,translated)=>({total,translated,fallback:total-translated,failed,
    leaves:coverage.filter(c=>c.requested===requested).length})
  const locales={'en-CA':perLocale('en-CA',total),'fr-CA':perLocale('fr-CA',translated)}
  const verbatim=records.filter(r=>r.classification==='verbatim-data'||r.key&&
    Object.values(ids.get(r.key).params).includes('literal')).length
  return {version:1,locales,verbatim,untranslated,records,coverage,
    future:['Recorded voice and live caption eligibility','Language settings controls','Screen reader narration']}
}

export function injections(){
  const rejected={}
  for(const [name,input] of Object.entries({
    label:"b.setAttribute('aria-label','Bad label')",
    cue:"play({textKey:'subtitles-and-captions.sound.absent'})",
    canvas:"pen.fillText('Bad copy',1,1)",
    composed:"p.textContent='Total '+amount",
    html:'<button>Unkeyed</button>',
    lookup:"ref('city.dialog.unknown')",
    dialog:"city.show(ref('city.dialog.original',{value:verbatim('Bad title')}),body)",
    prompt:"const verb=open?'Close':'Open';action(id,'door',{...ref('interaction.action.original',{action:literal(verb)})},1,run)",
    offer:"action(id,'door','Bad label',1,run)",
    handed:"function offer(text){return action(id,'door',original(text),1,run)};offer('Bad label')",
    bilingual:"original(this.words('Stop','Arrêter'))",
    notice:"this.city.notify('Bad notice')",
    loose:"service.register(issuer,1,[{promptText:'Pick up mug'}])"
  })){
    try{
      if(name==='html')inspectShell(input,()=>{})
      else inspect('src/probe.ts',input,()=>{})
    }catch(error){rejected[name]=error.message}
    if(!rejected[name])throw Error('Audit accepted '+name)
  }
  return rejected
}
export function report(out){
  const result=audit()
  console.log('Catalogue',JSON.stringify(result.locales),'verbatim fields',result.verbatim,
    'French gaps listed in tools/things/localized-text-system/fr-CA-pending.json')
  if(out)writeFileSync(join(out,'inventory.json'),JSON.stringify({...result,rejected:injections()},null,2))
  return result
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=report(process.argv[2])
  console.log(result.untranslated.join('\n'))
}
