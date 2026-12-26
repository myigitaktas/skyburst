import { useEffect, useState } from 'react'

export interface Resource<T> {
  data: T | null
  error: string | null
}

/**
 * Loads data when `load` changes and again whenever `version` does. The previous data stays visible while
 * reloading. `load` must be stable between renders.
 */
export function useResource<T>(load: () => Promise<T>, version: number): Resource<T> {
  const [resource, setResource] = useState<Resource<T>>({ data: null, error: null })

  useEffect(() => {
    let current = true
    load().then(
      (data) => {
        if (current) setResource({ data, error: null })
      },
      (error: unknown) => {
        if (!current) return
        const message = error instanceof Error ? error.message : 'Request failed'
        setResource((previous) => ({ data: previous.data, error: message }))
      },
    )
    return () => {
      current = false
    }
  }, [load, version])

  return resource
}
