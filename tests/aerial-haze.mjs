// Run with node tests/aerial-haze.mjs. Isolate the flight overlay from
// scenery so a tree or roof edge cannot mask a gradient tile boundary.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const browser=await chromium.launch({executablePath:chromium.executablePath()})
try{
  const page=await browser.newPage()
  await page.setContent('<body class="flying" style="--haze:#b9c9d6;--mist:.42;background:black"><div id="game"></div>')
  await page.addStyleTag({path:'src/main.css'})
  const jumps=[]
  for(const [width,height] of [[1280,720],[390,844]]){
    await page.setViewportSize({width,height})
    const g=createCanvas(width,height).getContext('2d')
    let previous
    for(const [x,y] of [[-4,-4],[-40,-15],[-76,-26],[44,32]]){
      await page.evaluate(d=>document.body.style.setProperty('--drift',d),x+'px '+y+'px')
      g.drawImage(await loadImage(await page.screenshot()),0,0)
      const pixels=g.getImageData(0,0,width,height).data
      let peak=0,change=0
      for(let i=1;i<pixels.length;i+=4){
        peak=Math.max(peak,pixels[i])
        if(previous)change=Math.max(change,Math.abs(previous[i]-pixels[i]))
      }
      assert.ok(peak>20,'haze disappeared')
      if(previous)assert.ok(change>2,'haze no longer drifts')
      previous=pixels
      // Scan perpendicular to both former seams, allowing for rounding.
      const jump=(start,stride,n,step)=>{
        let max=0
        for(let i=0;i<n;i++,start+=stride)for(let k=-1;k<=1;k++){
          const j=4*(start+k*step)+1
          max=Math.max(max,Math.abs(pixels[j]-pixels[j-4*step]))
        }
        return max
      }
      const vertical=jump((width+x)%width,width,height,1)
      const horizontal=jump((height+y)%height*width,1,width,width)
      console.log({width,height,x,y,vertical,horizontal})
      jumps.push(vertical,horizontal)
    }
  }
  assert.ok(Math.max(...jumps)<=2,'flight haze has an abrupt brightness step')
}finally{await browser.close()}
