import test from 'node:test'
import assert from 'node:assert/strict'
import {threadView} from '../src/things/messaging-backend/thread-view.ts'

function setup(t){
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
  const doc={activeElement:null}
  Object.defineProperty(globalThis,'document',{value:doc,configurable:true})
  t.after(()=>{
    if(previous)Object.defineProperty(globalThis,'document',previous)
    else delete globalThis.document
  })
  const panel={querySelector:()=>null,querySelectorAll:()=>buttons}
  let buttons
  function page(rows,keys,top=0){
    const viewport={scrollTop:top,clientHeight:100,scrollHeight:600,getBoundingClientRect:()=>({top:40,bottom:140})}
    const spans=rows.map(([,y])=>({getBoundingClientRect(){
      const top=40+y-viewport.scrollTop
      return {top,bottom:top+60}
    }}))
    buttons=keys.map(()=>({focus(options){assert.equal(options.preventScroll,true);doc.activeElement=this}}))
    doc.activeElement=panel
    const view=threadView(panel,viewport,keys,rows.map(([id])=>({id})),spans)
    return {view,viewport,buttons,spans}
  }
  return {doc,page,panel}
}

test('dirty refresh keeps a surviving visible message at its offset and follows the same control, not its index',t=>{
  const {doc,page}=setup(t)
  const old=page([[7,100],[8,160],[9,220]],['text','older','back'],130)
  doc.activeElement=old.buttons[1]
  const position=old.view.capture()
  const next=page([[8,80],[9,140],[10,260]],['answer/10','text','older','back'])
  next.view.restore(position)
  assert.equal(next.spans[0].getBoundingClientRect().top,old.spans[1].getBoundingClientRect().top)
  assert.ok(next.spans[2].getBoundingClientRect().top>=140)
  assert.equal(doc.activeElement,next.buttons[2])
})

test('refresh follows the bottom, never transfers a reply to a different question or steals new focus',t=>{
  const {doc,page,panel}=setup(t)
  const old=page([[1,200]],['answer/1','text'],499.75)
  doc.activeElement=old.buttons[0]
  const position=old.view.capture()
  const next=page([[1,200],[2,300]],['answer/2','text'])
  next.view.restore(position)
  assert.equal(next.viewport.scrollTop,next.viewport.scrollHeight)
  assert.equal(doc.activeElement,panel)
  next.viewport.scrollTop=120
  doc.activeElement=next.buttons[1]
  const scrolled=next.view.capture()
  const later=page([[3,300]],['answer/3','text'])
  doc.activeElement=later.buttons[0]
  later.view.restore(scrolled)
  assert.equal(later.viewport.scrollTop,120)
  assert.equal(doc.activeElement,later.buttons[0])
})
