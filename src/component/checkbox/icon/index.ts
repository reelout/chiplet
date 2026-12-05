// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="../../../types/svg.d.ts" />
import { fromSVG } from '../../icon/Icon'
import { ReactComponent as CheckboxCheckedSVG } from './CheckboxChecked.svg'
import { ReactComponent as CheckboxIndeterminateSVG } from './CheckboxIndeterminate.svg'
import { ReactComponent as CheckboxUncheckedSVG } from './CheckboxUnchecked.svg'
import { ReactComponent as RadioCheckedSVG } from './RadioChecked.svg'
import { ReactComponent as RadioUncheckedSVG } from './RadioUnchecked.svg'

export const CheckboxChecked = fromSVG(CheckboxCheckedSVG)
export const CheckboxIndeterminate = fromSVG(CheckboxIndeterminateSVG)
export const CheckboxUnchecked = fromSVG(CheckboxUncheckedSVG)
export const RadioChecked = fromSVG(RadioCheckedSVG)
export const RadioUnchecked = fromSVG(RadioUncheckedSVG)
