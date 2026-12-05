// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="../../types/svg.d.ts" />
import { fromSVG } from './Icon'
import { ReactComponent as Checkmark24FilledSVG } from './set/Checkmark24Filled.svg'
import { ReactComponent as Checkmark24RegularSVG } from './set/Checkmark24Regular.svg'
import { ReactComponent as ChevronDown24FilledSVG } from './set/ChevronDown24Filled.svg'
import { ReactComponent as ChevronDown24RegularSVG } from './set/ChevronDown24Regular.svg'
import { ReactComponent as Dismiss24FilledSVG } from './set/Dismiss24Filled.svg'
import { ReactComponent as Dismiss24RegularSVG } from './set/Dismiss24Regular.svg'
import { ReactComponent as Search24FilledSVG } from './set/Search24Filled.svg'
import { ReactComponent as Search24RegularSVG } from './set/Search24Regular.svg'

export * from './Icon'
export const Checkmark24Filled = fromSVG(Checkmark24FilledSVG)
export const Checkmark24Regular = fromSVG(Checkmark24RegularSVG)
export const ChevronDown24Filled = fromSVG(ChevronDown24FilledSVG)
export const ChevronDown24Regular = fromSVG(ChevronDown24RegularSVG)
export const Dismiss24Filled = fromSVG(Dismiss24FilledSVG)
export const Dismiss24Regular = fromSVG(Dismiss24RegularSVG)
export const Search24Filled = fromSVG(Search24FilledSVG)
export const Search24Regular = fromSVG(Search24RegularSVG)
