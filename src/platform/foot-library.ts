import {digitLibrary} from './digit-library.ts'
import {validateFeet} from '../extremities/foot-presets.ts'

export const {list:listFeet,save:saveFeet,rename:renameFeet,remove:deleteFeet}=digitLibrary('foot',validateFeet)
