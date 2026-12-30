import type {WebGLRenderer} from 'three'

// The loopback reference must cover downstream draw adapters as well as
// the registered parts. A second renderer must keep its own policy.
export const referenceDraw=new WeakSet<WebGLRenderer>()
