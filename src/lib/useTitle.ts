import { useEffect } from 'react'

import { person } from '../content'

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} / ${person.name}` : `${person.name} / ${person.role.toLowerCase()}`
  }, [title])
}
