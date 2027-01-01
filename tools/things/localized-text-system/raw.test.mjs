import test from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
import {inspect} from './inventory.mjs'
import {rawText} from './raw.mjs'

const found=source=>{
  const root=ts.createSourceFile('probe.ts',source,ts.ScriptTarget.Latest,true)
  return rawText(root).map(node=>node.getText(root))
}

test('words written in the code are found wherever a raw helper shows them',()=>{
  assert.deepEqual(found("original('Open')"),["'Open'"])
  assert.deepEqual(found("original(open?'Close':'Open')"),["'Close'","'Open'"])
  assert.deepEqual(found("original('Pay '+amount)"),["'Pay '"])
  assert.deepEqual(found('original(`Pay ${amount}`)'),['`Pay ${amount}`'])
  assert.deepEqual(found("const verbs={open:'Open'};original(verbs.open)"),["'Open'"])
  assert.deepEqual(found("function verb(){return shut?'Open':'Close'}\naction(id,'door',verb(),1,run)"),["'Open'","'Close'"])
  assert.deepEqual(found("function offer(id,text){return action(id,'sit',original(text),1,run)}\noffer(chair,'Sit')"),["'Sit'"])
  assert.deepEqual(found("let line='';function say(){line=yes?'Sure.':'Sorry, no.';original(line)}"),["'Sure.'","'Sorry, no.'"])
  assert.deepEqual(found("ref('interaction.action.original',{action:literal('Sit')})"),["'Sit'"])
  assert.deepEqual(found("this.city.show('Title',lines);city.notify('Done')"),["'Title'","'Done'"])
})

test('names, posts and lines from the catalogue may use a raw helper',()=>{
  for(const source of [
    'original(person.name)',"original(post.title+' · '+post.place)",'ref(\'city.dialog.original\',{value:verbatim(letter.body)})',
    "action(id,'sit',fixed('interaction.prompt.sit'),1,run)","action(id,'sit',ref('interaction.prompt.use',{use:useName(verb)}),1,run)",
    "city.notify(label('connections.notice.steer'))","function words(text){return original(text)}\nwords(person.name)",
    // Another function's parameter of the same name.
    "function a(text){return original(text)}\nfunction b(text){return send(text)}\nb('Sent as data');a(person.name)"
  ])assert.deepEqual(found(source),[],source)
})

test('only the residents’ spoken lines may still hold their own words',()=>{
  const source="original('Want one?')",add=()=>{}
  inspect('src/things/smoking-and-vaping/perform.ts',source,add)
  inspect('src/things/reputation-and-gossip/lines.ts',source,add)
  assert.throws(()=>inspect('src/things/smoking-and-vaping/thing.ts',source,add),/^Error: src\/things\/smoking-and-vaping\/thing\.ts:1 words without a key 'Want one\?'$/)
})
