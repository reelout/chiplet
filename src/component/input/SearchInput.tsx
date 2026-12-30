'use client'
import clsx from 'clsx'
import { useCallback } from 'react'
import type { ChangeCallback } from '../../hook/form/useDefault'
import { isEnterKey } from '../../util/document/event'
import { Search24Regular } from '../icon'
import { Input, type InputProps } from './Input'
import { inputBeforeClass, searchInputBeforeClass } from './Input.css'

export interface SearchInputProps extends InputProps {
  onSearch?: ChangeCallback<React.KeyboardEvent<HTMLInputElement>, string> | undefined
}

export function SearchInput(props: SearchInputProps) {
  const { onSearch, onKeyDown, ...attrs } = props

  attrs.role ||= 'searchbox'

  if (attrs.before === undefined) {
    attrs.before = <Search24Regular className={clsx(inputBeforeClass, searchInputBeforeClass)} />
  }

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

  return <Input {...attrs} onKeyDown={handleKeyDown} />
}
