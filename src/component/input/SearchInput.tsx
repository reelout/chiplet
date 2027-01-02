'use client'
import clsx from 'clsx'
import { useCallback } from 'react'
import type { ChangeCallback } from '../../hook/form/useDefault'
import { useInput } from '../../hook/form/useInput'
import { isEnterKey } from '../../util/document/event'
import { Search24Regular } from '../icon'
import { inputBeforeClass, searchInputBeforeClass } from './Input.css'
import { renderInput, type InputProps } from './renderInput'

export interface SearchInputProps extends InputProps {
  onSearch?: ChangeCallback<React.KeyboardEvent<HTMLInputElement>, string> | undefined
}

export function SearchInput(props: SearchInputProps) {
  const input = useInput(props)

  const { onSearch, onKeyDown, role, before, ...attrs } = input.props

  const handleKeyDown = useCallback<NonNullable<typeof onKeyDown>>(
    (ev) => {
      onKeyDown?.(ev)

      // Ignore the 'Enter' key that confirms an in-progress IME composition.
      if (!ev.defaultPrevented && isEnterKey(ev) && !ev.nativeEvent.isComposing) {
        onSearch?.(ev, ev.currentTarget.value)
      }
    },
    [onKeyDown, onSearch]
  )

  return renderInput({
    ...attrs,
    role: role || 'searchbox',
    before:
      before === undefined ? (
        <Search24Regular className={clsx(inputBeforeClass, searchInputBeforeClass)} />
      ) : (
        before
      ),
    onKeyDown: handleKeyDown,
  })
}
