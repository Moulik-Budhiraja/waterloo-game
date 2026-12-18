import assert from 'node:assert/strict'
import {copyFile,mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createCanvas,loadImage} from '@napi-rs/canvas'

export async function loadMask(file){
  return loadImage(await readFile(file))
}

export async function checkMaskCopy(t,tile){
  const dir=await mkdtemp(join(tmpdir(),'café #50% '))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const copy=pathToFileURL(join(dir,'mask.png'))
  await copyFile(tile,copy)
  function pixels(image){
    assert.deepEqual([image.width,image.height],[1540,1540])
    const g=createCanvas(1540,1540).getContext('2d')
    g.drawImage(image,0,0)
    return g.getImageData(0,0,1540,1540).data
  }
  const original=await loadImage(await readFile(tile))
  assert.deepEqual(pixels(await loadMask(copy)),pixels(original))
}
