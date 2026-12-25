import tables from '../../epic/tables.ts'
import {readScanProfile} from '../../character/direct.ts'
import {customFaceCurves as installedCurves} from './curves.ts'
const scan=import.meta.env?.HUMANOIT_PROFILE_ONLY?await readScanProfile():null
export const {faceVertexCount,customKeypoints,customFaceLandmarks,maskNames,controlGroups,pipelines}=scan??tables['conform/custom/presets.js']
export const customFaceCurves=scan?.customFaceCurves??installedCurves
