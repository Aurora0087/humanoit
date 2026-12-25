import {makeupTypes} from './makeup.ts'
import {skinMask} from './paint-skin.ts'
import {eyeMask} from './paint-eyes.ts'
import {lipMask} from './paint-lips.ts'

export const maskNames=['Foundation',...Object.values(makeupTypes).flat().filter(id=>id!=='None')]
export function authoredMask(id:string){
  if(makeupTypes.Eyes.includes(id))return eyeMask(id)
  if(makeupTypes.Lips.includes(id))return lipMask(id)
  return skinMask(id)
}
