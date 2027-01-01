import {compile} from '../../../src/things/localized-text-system/catalogue.ts'
import {messages} from '../../../src/things/localized-text-system/messages.ts'
import {literal,resolver} from '../../../src/things/localized-text-system/index.ts'

const samples={instant:1797706800000,day:1797706800000,civil:'2026-12-19',percent:.5,price:4500,cents:-123456,phone:720,minute:721,
  literal:literal('Éloïse <b>{count}</b>','en-CA')}
const categories={one:1,other:4,few:3,two:2,many:1000000}

// Walk every leaf, including nested enum choices. Sample the effective
// language on a declared fallback, exactly as the runtime does.
export function renderCatalogue(rows=messages){
  const compiled=compile(rows),book=resolver(rows),coverage=[]
  for(const [id,entry] of compiled){
    const {params,status}=entry.row
    const args=Object.fromEntries(Object.entries(params).map(([key,type])=>
      [key,Array.isArray(type)?type[0]:samples[type]??1]))
    for(const requested of ['en-CA','fr-CA']){
      const locale=requested==='fr-CA'&&status==='untranslated'?'en-CA':requested
      function visit(tree,path,values){
        if(Array.isArray(tree)){
          const result=book.resolve({key:id,args:values},requested)
          if(!result.text.trim()||result.locale!==locale||result.fallback!==(locale===requested?undefined:'translation'))
            throw Error([id,requested,path,result.fallback].join(' '))
          coverage.push({id,requested,locale,path,text:result.text})
          return
        }
        for(const [key,branch] of Object.entries(tree.branches)){
          const field=tree.select,type=params[field]
          const value=Array.isArray(type)?key:categories[key]
          if(!Array.isArray(type)&&book.forLocale(locale).plural(type,value)!==key)throw Error(id+' '+key)
          visit(branch,path+'/'+key,{...values,[field]:value})
        }
      }
      visit(entry[locale],'root',args)
    }
  }
  const untranslated=rows.filter(r=>r.status==='untranslated').map(r=>r.id).sort()
  return {total:rows.length,translated:rows.length-untranslated.length,untranslated,failed:0,coverage}
}
