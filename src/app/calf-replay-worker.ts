import {buildCage} from '../dynamics/calf-cage.ts'
import {projectCalf} from '../dynamics/calf-projection.ts'

self.onmessage=({data:shape})=>{
  const fit=projectCalf(buildCage(shape),true)
  self.postMessage(fit??null,(fit?fit.modes.map(m=>m.buffer):[]) as any)
}
