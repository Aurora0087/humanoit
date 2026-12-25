import {builtInBodies} from '../content/body-presets.ts'
// Keep the saved ID stable. The launcher reads this without loading either rig.
export const names=Object.freeze(Object.fromEntries(builtInBodies.map(({id,name})=>[id,name])))
export const order=Object.freeze(Object.keys(names))
export const bodyPreset=(id:string)=>builtInBodies.find(p=>p.id===id)
export const presetsFor=(engine:string)=>engine==='epic'?order:[]
// Blend sources use the base solver without post-fit contours or posing.
// Keep derived cards in the gallery and Compare, out of this donor list.
export const donorsFor=(engine:string)=>presetsFor(engine).filter(id=>!(bodyPreset(id) as any).base)
export const defaultPresetFor=(engine:string)=>presetsFor(engine)[0]
export const engines={epic:'MetaHuman',momentum:'Momentum'}
