import test from 'node:test'
import assert from 'node:assert/strict'
import {formats} from './formats.ts'
import {messages} from './messages.ts'

// Habits every line of the catalogue keeps, so a new line cannot bring an old fault back.
const counts=['one','many','other']
function lines(row,locale,single=false){
  const walk=(pattern,path)=>typeof pattern==='string'?[[path,pattern]]:Object.entries(pattern.branches)
    .filter(([k])=>!single||!counts.includes(k)||row.params[pattern.select]!=='count'||k==='one')
    .flatMap(([k,next])=>walk(next,path+'/'+k))
  return row[locale]===null?[]:walk(row[locale],row.id)
}
const french=messages.flatMap(row=>lines(row,'fr-CA'))
// Dating's French is being fixed in its own change. Remove this exception with it.
const spaced=french.filter(([path])=>!path.startsWith('dating-and-romance.'))
const report=list=>assert.deepEqual(list.map(([path,text])=>path+'  '+JSON.stringify(text)),[])

test('French keeps its punctuation on the same line, and only where Canadian French wants a space',()=>{
  // An ordinary space lets a line begin with the mark.
  report(spaced.filter(([,t])=>/[^\S\u00a0][:%$»]|«[^\S\u00a0]/.test(t)))
  report(spaced.filter(([,t])=>/\s[?!;]/.test(t)))
  // The space itself is not optional. 08:30, 3:2 and addresses are not punctuation.
  report(spaced.filter(([,t])=>/«[^\u00a0]|[^\u00a0][%»]|[\p{L}\d})]:(?![\d/{])/u.test(t)))
})

test('a count of one never takes a plural noun in either language',()=>{
  // Singular words that happen to end like a plural.
  const invariable=new Set(['pass'])
  report(messages.flatMap(row=>['en-CA','fr-CA'].flatMap(locale=>lines(row,locale,true)).filter(([,text])=>{
    const shown=text.replace(/\{(\w+)\}/g,(_,name)=>row.params[name]==='count'?'1':'…')
    return [...shown.matchAll(/(?<![\p{L}\d.,:/–-])1[ \u00a0](\p{L}{2,}[sx])(?!\p{L})/gu)].some(([,noun])=>!invariable.has(noun))
  })))
})

test('the first of the month is « 1er », in a date and in a moment, and no other day changes',()=>{
  const {format}=formats('fr-CA'),english=formats('en-CA').format
  for(const day of ['2027-01-01','2026-08-01'])assert.match(format('civil',day),/^1er \p{L}+ 20\d\d$/u)
  assert.equal(format('instant',Date.parse('2027-01-01T17:00:00Z')),'1er janvier 2027')
  assert.equal(format('civil','2027-01-11'),'11 janvier 2027')
  assert.equal(format('civil','2027-01-21'),'21 janvier 2027')
  assert.equal(english('civil','2027-01-01'),'January 1, 2027')
  report(french.filter(([,t])=>/(?<!\d)1[ \u00a0](janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)/.test(t)))
})
