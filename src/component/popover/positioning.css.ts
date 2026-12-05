import { globalStyle } from '@vanilla-extract/css'
import {
  Position,
  positionTryOptionMap,
  positionTryStyle,
} from '../../hook/popover/useAnchorPositioning'

for (const position of Position) {
  globalStyle(`@position-try ${positionTryOptionMap[position]}`, positionTryStyle(position))
}
