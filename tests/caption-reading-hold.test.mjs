import test from 'node:test'
import assert from 'node:assert/strict'
import {reader} from '../src/things/subtitles-and-captions/layout.ts'

test('repeating a live caption does not renew its completed reading hold',()=>{
  const pages=reader(),row={entry:{token:1,direct:true,channel:'speech'}}
  const lines=[[0,1].map(index=>({row,index,parts:[]}))]
  const select=()=>pages.select([row],lines,1,'portrait').visible[0].index
  pages.account(0)
  assert.equal(select(),0)
  pages.account(1200)
  assert.equal(select(),1)
  pages.account(1700)
  assert.equal(pages.remaining(1),700)
  pages.account(2400)
  assert.equal(pages.remaining(1),0)
  assert.equal(select(),0)
  // On end the band accounts visible time and checks the hold before selecting again.
  row.entry={...row.entry,completed:2500}
  pages.account(2500)
  assert.equal(pages.remaining(1),0)
  pages.clear()
  assert.equal(pages.remaining(1),1200)
})
