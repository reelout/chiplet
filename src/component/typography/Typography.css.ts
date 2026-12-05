import { style } from '@vanilla-extract/css'
import { font } from '../../theme/font'
import { theme } from '../../theme/theme.css'

export const heading1Class = style({ font: font(theme.typography.heading[1]) })
export const heading2Class = style({ font: font(theme.typography.heading[2]) })
export const heading3Class = style({ font: font(theme.typography.heading[3]) })
export const heading4Class = style({ font: font(theme.typography.heading[4]) })
export const body1Class = style({ font: font(theme.typography.body.large) })
export const body2Class = style({ font: font(theme.typography.body.medium) })
export const body3Class = style({ font: font(theme.typography.body.small) })
export const caption1Class = style({ font: font(theme.typography.caption.medium) })
export const caption2Class = style({ font: font(theme.typography.caption.small) })
