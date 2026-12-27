/** Short vibrations on phones that support it (Android). Elsewhere every call does nothing. */
const PATTERNS = { tap: 10, success: 25, warning: [20, 60, 20] };

export const canVibrate = () => typeof navigator !== "undefined" && "vibrate" in navigator && matchMedia("(pointer: coarse)").matches;

export const hapticsEnabled = () => localStorage.getItem("haptics") !== "off";

export function setHaptics(on: boolean) {
  localStorage.setItem("haptics", on ? "on" : "off");
}

export function haptic(kind: keyof typeof PATTERNS = "tap") {
  if (canVibrate() && hapticsEnabled()) navigator.vibrate(PATTERNS[kind]);
}
