import {DirectionalLight,HemisphereLight} from 'three'
import {Air} from '../../horizon.ts'
import {outlook,waterlooSun} from '../../weather.ts'
import {createClock} from '../game-clock/index.ts'
import {createEnvironment} from '../environment-state/service.ts'
import {createEphemeris} from '../sun-moon-ephemeris/index.ts'
import {atmosphere} from '../sky-and-atmosphere/service.ts'
import {bindLights,type Lights} from './binding.ts'
import type {Inputs} from './index.ts'

export function input(h:number):Inputs{
  const angle=h*Math.PI/180,x=Math.cos(angle),y=Math.sin(angle)
  return {instant:Date.UTC(2026,5,21,17,24),point:{x:280.32,y:2.9486,z:-101.35},
    sun:[x,y,0],moonDirection:[-x,-y,0],moonPhase:.5,cloud:0,snowDepthM:0,flash:0,environmentRevision:1,
    skyGeneration:1,horizonRGB:[1,1,1],zenithRGB:[.5,.7,1]}
}

export function fixture(){
  const {instant:t,point:player}=input(0)
  const clock=createClock(t),conditions=outlook(waterlooSun(t),null,'Clear')
  const env=createEnvironment(clock,()=>conditions)
  const orbit=createEphemeris(clock,new AbortController().signal,'test')
  const instant=()=>clock.now().instant
  const world=atmosphere({environment:env,ephemeris:orbit.service,instant,observer:()=>player,
    status:()=>({generation:1,event:'skyReady',mode:'analytic',reason:null})})
  const lights:Lights={sun:new DirectionalLight(0xffefdb,3.36),dome:new HemisphereLight(0xbedaff,0xf1d9cf,1.52),air:new Air()}
  const sky={...world.service}
  const source={environment:env,instant,inside:()=>0,player,sky}
  const binding=bindLights(lights,source)
  const apply=(flash=0)=>lights.lighting!(conditions,flash,player)
  return {lights,source,conditions,apply,...binding,dispose(){binding.stop();world.stop();orbit.stop();env.stop();clock.stop()}}
}
