import { useRef, useEffect, useCallback } from 'react'
import { NativeSyntheticEvent, NativeTouchEvent, ViewInstance } from 'react-native'

interface Layout {
  x: number
  y: number
  width: number
  height: number
}

/**
 * Custom hook to detect touches outside a specific React Native element.
 *
 * This hook requires:
 * 1. A wrapping `Pressable` or `TouchableWithoutFeedback` component that covers the entire
 * interactive area (e.g., the full screen behind a modal). The `onTouchStart` or `onPress`
 * event of this wrapper will trigger the touch detection.
 *
 * @param {() => void} callback - The function to call when an outside touch is detected.
 * @returns {{
 * ref: React.RefObject<ViewInstance>,
 * handleTouch: (event: NativeSyntheticEvent<NativeTouchEvent>) => void
 * }} An object containing:
 * - `ref`: A React ref object that should be attached to the element you want to monitor.
 * - `handleTouch`: A touch handler function that should be attached to the `onTouchStart`
 * or `onPress` prop of the outermost `Pressable` or `TouchableWithoutFeedback`
 * covering the touch area.
 */
function useTouchOutside(callback: () => void) {
  // Create the ref internally within the hook
  const targetRef = useRef<ViewInstance>(null)

  // Store the layout (position and dimensions) of the target element.
  const targetLayout = useRef<Layout | null>(null)

  // Effect to measure the target component's layout once it's mounted.
  useEffect(() => {
    const measureTarget = () => {
      if (targetRef.current) {
        targetRef.current.measure((fx, fy, width, height, px, py) => {
          targetLayout.current = { x: px, y: py, width, height }
        })
      }
    }

    // Measure initially.
    // We also add a small timeout to ensure the component has rendered and laid out
    // before attempting to measure, which can sometimes be an issue with initial mounts.
    const timeoutId = setTimeout(measureTarget, 50)

    // Clean up the timeout if the component unmounts quickly
    return () => clearTimeout(timeoutId)
  }, [targetRef.current]) // Re-measure if the actual ref.current instance changes (e.g., component remounts)

  // The touch handler function. This will be called by the wrapping Pressable/Touchable.
  const handleTouch = useCallback(
    (event: NativeSyntheticEvent<NativeTouchEvent>) => {
      // If the target's layout hasn't been measured yet, ignore the touch.
      if (!targetLayout.current) {
        return
      }

      // Get the absolute page coordinates of the touch event.
      const { pageX, pageY } = event.nativeEvent
      const { x, y, width, height } = targetLayout.current

      // Determine if the touch occurred outside the target element's bounds.
      const isOutside = pageX < x || pageX > x + width || pageY < y || pageY > y + height

      // If the touch was outside, execute the provided callback.
      if (isOutside) {
        callback()
      }
    },
    [callback],
  ) // Memoize the handler; it only changes if the callback changes.

  // Return both the ref and the touch handler
  return { ref: targetRef, handleTouch }
}

export default useTouchOutside
