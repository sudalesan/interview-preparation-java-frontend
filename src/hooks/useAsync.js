import { useEffect, useState } from 'react'

/**
 * Loads data when the dependencies change. Returns { loading, data, error, reload }.
 * Previous data stays available while reloading, so lists do not flash empty.
 */
export function useAsync(fn, deps = []) {
  const [reloadKey, setReloadKey] = useState(0)
  const key = `${JSON.stringify(deps)}:${reloadKey}`
  const [result, setResult] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    let cancelled = false
    fn()
      .then((data) => !cancelled && setResult({ key, data, error: null }))
      .catch((error) => !cancelled && setResult((prev) => ({ key, data: prev.data, error })))
    return () => {
      cancelled = true
    }
    // The key encodes every dependency of fn, so it is the only thing that should retrigger the load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return {
    loading: result.key !== key,
    data: result.data,
    error: result.key === key ? result.error : null,
    reload: () => setReloadKey((k) => k + 1),
  }
}
