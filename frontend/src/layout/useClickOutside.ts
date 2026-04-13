import { useEffect, type RefObject } from "react"

/**
 * Calls `handler` when a click is detected outside the given `ref` element.
 *
 * Usage:
 *   const ref = useRef<HTMLDivElement>(null)
 *   useClickOutside(ref, () => setIsOpen(false))
 */
const useClickOutside = <T extends HTMLElement>(
  ref: RefObject<T>,
  handler: () => void,
  enabled: boolean = true
): void => {
  useEffect(() => {
    if (!enabled) return

    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) return
      handler()
    }

    document.addEventListener("mousedown", listener)
    document.addEventListener("touchstart", listener)

    return () => {
      document.removeEventListener("mousedown", listener)
      document.removeEventListener("touchstart", listener)
    }
  }, [ref, handler, enabled])
}

export default useClickOutside
