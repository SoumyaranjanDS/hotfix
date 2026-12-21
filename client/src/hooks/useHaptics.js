export function useHaptics() {
  const vibrate = (pattern = 15) => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  };

  return {
    tap: () => vibrate(10),
    success: () => vibrate([12, 30, 18]),
    error: () => vibrate([25, 30, 25]),
    save: () => vibrate([10, 20, 10]),
  };
}
