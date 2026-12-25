import {loadRoutine} from './routines.ts'
import {footsieTrack} from './footsie-track.ts'
import {loadToeSupport} from '../dynamics/toe-spring.ts'
export {footsie,footsieTrack} from './footsie-track.ts'
export {footsieSolver} from './footsie-solver.ts'

export async function loadFootsie(){
  const {footBinding,footsieJSON,footsieBytes}=await import('../platform/footsie.ts')
  const [meta,bytes,fit,info,loads,idle]=await Promise.all([
    footsieJSON('take01-loop.json'),footsieBytes('take01-loop.bin'),footBinding(),
    footsieJSON('toe-support.json'),footsieBytes('toe-support.bin'),loadRoutine('quiet')
  ])
  if(info.take!==meta.sha256||info.fit!==fit.sha256)throw Error('Footsie 2 support data does not match the installed take.')
  return {...footsieTrack(meta,bytes,idle,fit,loadToeSupport(info,loads)),revision:meta.sha256+':'+info.sha256}
}
