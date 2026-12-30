'use client'
import type { Alignment, Placement } from '@floating-ui/utils'
import {
  getAlignment,
  getExpandedPlacements,
  getOppositeAxisPlacements,
  getOppositePlacement,
} from '@floating-ui/utils'
import { useMemo } from 'react'
import { entries } from '../../util/object/entries'
import { fromEntries } from '../../util/object/fromEntries'
import { keys } from '../../util/object/keys'
import type { Prettify } from '../../util/type/prettify'
import { useUniqueId } from '../react/useUniqueId'
import { positionOffsetVar, positionTryId } from './useAnchorPositioning.css'
import type { Positioning, PositioningOptions } from './usePositioning'

export type Side = 'above' | 'below' | 'before' | 'after'
export type Axis = 'block' | 'inline'
export type Position = Prettify<Side | `${Side}-${Alignment}`>

export const Position = [
  'above',
  'below',
  'before',
  'after',
  'above-start',
  'above-end',
  'below-start',
  'below-end',
  'before-start',
  'before-end',
  'after-start',
  'after-end',
] as const

export const positionMap: Record<Position, Placement> = {
  'above': 'top',
  'below': 'bottom',
  'before': 'left',
  'after': 'right',
  'above-start': 'top-start',
  'above-end': 'top-end',
  'below-start': 'bottom-start',
  'below-end': 'bottom-end',
  'before-start': 'left-start',
  'before-end': 'left-end',
  'after-start': 'right-start',
  'after-end': 'right-end',
}

export const placementMap: Record<Placement, Position> = fromEntries(
  entries(positionMap).map(([position, placement]) => [placement, position])
)

export const positionAxisMap: Record<Position, Axis> = {
  'above': 'block',
  'above-start': 'block',
  'above-end': 'block',
  'below': 'block',
  'below-start': 'block',
  'below-end': 'block',
  'before': 'inline',
  'before-start': 'inline',
  'before-end': 'inline',
  'after': 'inline',
  'after-start': 'inline',
  'after-end': 'inline',
}

/**
 * https://developer.mozilla.org/en-US/docs/Web/CSS/position-area_value#logical_grid_keyword_defaults
 */
export const positionAreaMap: Record<Position, string> = {
  'above': 'block-start',
  'below': 'block-end',
  'before': 'inline-start',
  'after': 'inline-end',
  'above-start': 'start span-end',
  'above-end': 'start span-start',
  'below-start': 'end span-end',
  'below-end': 'end span-start',
  'before-start': 'inline-start span-block-end',
  'before-end': 'inline-start span-block-start',
  'after-start': 'inline-end span-block-end',
  'after-end': 'inline-end span-block-start',
}

export const positionInsetMap: Record<Position, keyof React.CSSProperties> = {
  'above': 'insetBlockEnd',
  'above-start': 'insetBlockEnd',
  'above-end': 'insetBlockEnd',
  'below': 'insetBlockStart',
  'below-start': 'insetBlockStart',
  'below-end': 'insetBlockStart',
  'before': 'insetInlineEnd',
  'before-start': 'insetInlineEnd',
  'before-end': 'insetInlineEnd',
  'after': 'insetInlineStart',
  'after-start': 'insetInlineStart',
  'after-end': 'insetInlineStart',
}

export const positionTryOptionMap: Record<Position, string> = fromEntries(
  keys(positionMap).map((position) => [
    position,
    `--position-try-option-${position}-${positionTryId}`,
  ])
)

/**
 * https://developer.mozilla.org/en-US/docs/Web/CSS/position-area
 */
export const isAnchorPositioningSupported =
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('position-area: center')

export function useAnchorPositioning(options: PositioningOptions): Positioning {
  const { disabled, position, fallback, strategy, offset } = usePositioningOptions(options)

  const anchorName = useUniqueId('--anchor-')

  let anchorStyle: React.CSSProperties | undefined

  let positionedStyle: React.CSSProperties | undefined

  if (!disabled) {
    anchorStyle = {
      anchorName,
    }

    positionedStyle = {
      [positionOffsetVar.slice(4, -1)]: `${offset}px`,
      position: strategy,
      positionAnchor: anchorName,
      positionArea: positionAreaMap[position],
      positionTry: fallback.map((position) => positionTryOptionMap[position]).join(', '),
      margin: '0',
      inset: 'auto',
      [positionInsetMap[position]]: positionOffsetVar,
    }

    switch (options.align && positionAxisMap[position]) {
      case 'block':
        positionedStyle.minInlineSize = `min(100vi, 100%, anchor-size(self-inline))`
        break
      case 'inline':
        positionedStyle.minBlockSize = `min(100vb, 100%, anchor-size(self-block))`
        break
    }
  }

  return {
    options: { position, strategy },
    isRTL: undefined,
    position,
    strategy,
    anchorStyle,
    positionedStyle,
  }
}

export function positionTryStyle(position: Position): React.CSSProperties {
  return {
    inset: 'auto',
    [positionInsetMap[position]]: positionOffsetVar,
    positionArea: positionAreaMap[position],
  }
}

/**
 * https://floating-ui.com/docs/flip#fallbackplacements
 *
 * https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position-try
 */
export function positionTry(position: Position, tryCrossAxis?: boolean) {
  const placement = positionMap[position]

  return (
    getAlignment(placement)
      ? getExpandedPlacements(placement).concat(
          tryCrossAxis ? getOppositeAxisPlacements(placement, true, 'end') : []
        )
      : [getOppositePlacement(placement)].concat(
          tryCrossAxis ? getOppositeAxisPlacements(placement, true, 'end') : []
        )
  ).map((placement) => placementMap[placement])
}

export function usePositioningOptions(options: PositioningOptions) {
  const { position = 'below' } = options

  const fallback = useMemo(() => {
    const fallback = options.fallback

    if (typeof fallback === 'string') {
      return [fallback]
    }

    if (fallback == null) {
      return positionTry(position, options.tryCrossAxis)
    }

    return fallback
  }, [options.fallback, options.tryCrossAxis, position])

  return {
    disabled: options.disabled ?? false,
    position,
    fallback,
    strategy: options.strategy ?? 'fixed',
    offset: options.offset ?? 8,
    align: options.align ?? false,
  }
}

declare module 'react' {
  interface CSSProperties {
    anchorName?: string
    positionAnchor?: string
    positionArea?: string
    positionTry?: string
  }
}
