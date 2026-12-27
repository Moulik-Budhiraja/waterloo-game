// Detached calibration on dry and wet surfaces. Run with Node 24 from the source root.
// Use a flat patch for central contact and the measured Arts Quad boxes for comparison.
import assert from 'node:assert/strict'
import {PhysicsService} from '../../../../src/things/physics-and-ragdoll/service.ts'
import {SportsEquipment} from '../../../../src/things/sports-equipment-physics/service.ts'

function sample(serve, speed, lift, brush, wet=false, wind=[0,0,0], quad=false) {
  const physics = new PhysicsService()
  const sports = new SportsEquipment(physics, () => ({wind}))
  const material = 'probe-ball'
  assert.ok(physics.material(material, {friction:.5, restitution:.8}).ok)
  function box(id, position, half, restitution, friction, orientation) {
    const pair = {friction, restitution}
    assert.ok(physics.material(id, pair).ok)
    assert.ok(physics.surface(material, id, pair).ok)
    const result = physics.registerBody({
      owner:'probe', id, position, orientation, material:id, mode:orientation ? 'driven' : 'static',
      parts:[{id, shape:{kind:'box', half}}]
    })
    assert.ok(result.ok, result.reason)
    return result.handle
  }
  const bounce = Math.sqrt(23/30) * (wet ? .5 : 1)
  box('top', [0,quad ? .726 : .74,0], quad ? [1.3705,.0335,.7625] : [1.37,.02,.7625], bounce, wet ? .25 : .2)
  if (quad) {
    box('net', [0,.837,0], [.009,.0755,.788], .15, .6)
    box('cord', [0,.913,0], [.011,.008,.7975], .15, .6)
  } else {
    box('net', [0,.83625,0], [.002,.07625,.915], .15, .6)
  }
  // Feed the return one tick before a nominal interception. The service
  // probe instead starts at palm release, with 48 ticks until contact.
  const ball = sports.register({
    owner:'probe', id:'ball', kind:'tennis',
    variant:{mass:.0027, radius:.02, drag:.5, restitution:.8,
      parts:[{id:'ball', material, shape:{kind:'sphere', radius:.02}}]},
    position:serve ? [-1.55,.955,0] : [-1.47175,.90590,0],
    velocity:serve ? [0,2.05,0] : [-3.39628,-.4463,0],
    spin:serve ? [0,0,0] : [0,0,181.94245]
  })
  assert.ok(ball.ok, ball.reason)
  const read = () => sports.read(ball.handle)
  const dt = 1/120
  let peak = 0
  if (serve) for (let i=0; i<47; i++) {
    physics.advance(dt)
    peak = Math.max(peak, read().position[1])
  }
  const [x,y,tilt] = serve ? [-1.55,.9771,0] : [-1.5,.90185,.15]
  const c = Math.cos(tilt), s = Math.sin(tilt)
  const at = t => [x-.026*c+t*(speed*c-lift*s), y-.026*s+t*(speed*s+lift*c), t*brush]
  const face = box('probe-face', at(-dt), [.006,.0775,.075], .82, .75, [0,0,Math.sin(tilt/2),Math.cos(tilt/2)])
  const impacts = []
  physics.on('impact', e => impacts.push([e.time,e.a.id==='ball' ? e.b.id : e.a.id,...e.point]))
  let spin, strikeCentre
  for (let i=0; i<120; i++) {
    if (i===4) physics.remove(face)
    if (i<4) {
      const from = physics.read(face)
      const to = {position:at(i*dt), orientation:from.orientation}
      assert.ok(physics.drive(face, from, to, (physics.tick+1)*dt).ok)
    }
    physics.advance(dt)
    if (i===0) strikeCentre = read().position
    if (i===1) spin = read().spin
    if (read().position[0]>=1.5) break
  }
  console.log(JSON.stringify({quad,serve,speed,lift,brush,wet,wind,peak,strikeCentre,impacts,spin},
    (_,v) => typeof v==='number' ? +v.toFixed(5) : v))
  sports.dispose()
  physics.dispose()
}

for (const speed of [2.7,3.9,5.1]) sample(true, speed, -1.88518, 0)
for (const sign of [-1,1]) {
  sample(true, 3.9, -1.88518, 2*sign)
  sample(true, 3.9, -1.88518+2*sign, 0)
}
for (const lift of [-1,1,3]) sample(false, 1.8, lift, 0)
sample(true, 3.9, -1.88518, 0, true)
sample(true, 3.9, -1.88518, 0, false, [0,0,5])

for (const speed of [2.7,3.9,5.1]) sample(true, speed, -1.88518, 0, false, [0,0,0], true)
// Rotate the measured east/south wind into the first end's striker frame.
const yaw = 2.9162163267948964 + Math.PI
const c = Math.cos(yaw), s = Math.sin(yaw)
sample(true, 3.9, -1.88518, 0, false, [-s*2.435925+c*.562378,0,c*2.435925+s*.562378], true)
