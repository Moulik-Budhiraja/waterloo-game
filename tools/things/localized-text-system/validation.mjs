import {exportRows,importRows} from './roundtrip.mjs'

export async function validateImport(){
  const source=await exportRows()
  const current=JSON.stringify(source)
  let next=source
  for(let i=0;i<2;i++){
    next=await exportRows(await importRows(next))
    if(JSON.stringify(next)!==current)throw Error('Translation round trip drifted')
  }
  const rejected={}
  const bad={
    type:(file,row)=>row.params.count='literal',
    selector:(file,row)=>row['fr-CA']='{count} messages',
    branch:(file,row)=>delete row['fr-CA'].branches.many,
    duplicate:(file,row)=>file.rows.push(row),
    stale:file=>file.revision='old',
    variable:(file,row)=>file.rows.find(r=>r.id==='messaging-backend.message.body')['fr-CA']='missing',
    blank:(file,row)=>row['fr-CA'].branches.one=' ',
    locale:file=>file.locale='fr-FR',
    missing:file=>file.rows.pop(),
    orphan:(file,row)=>row.id='messaging-backend.other.key',
    markup:(file,row)=>row['fr-CA'].branches.one='<b>{count}</b>',
    braces:(file,row)=>row['fr-CA'].branches.one='{count',
    extra:(file,row)=>row['fr-CA'].branches.one='{other}',
    metadata:(file,row)=>row.context='unauthorized change',
    source:(file,row)=>row['en-CA'].branches.one='edited'
  }
  for(const [name,mutate] of Object.entries(bad)){
    const file=structuredClone(source)
    mutate(file,file.rows.find(r=>r.id==='messaging-backend.inbox.unread'))
    try{await importRows(file)}catch(e){rejected[name]=e.message}
    if(!rejected[name]||JSON.stringify(await exportRows())!==current)throw Error('Import was not atomic: '+name)
  }
  return {revision:source.revision,rows:source.rows.length,rejected,roundTrips:2,
    untranslated:source.rows.filter(r=>r.status==='untranslated').map(r=>r.id)}
}
