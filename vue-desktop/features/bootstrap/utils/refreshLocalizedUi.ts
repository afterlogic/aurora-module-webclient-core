/**
 * Re-sync store-driven UI that still snapshots resolved strings.
 * Header tab labels use `linkTextKey` + `t()` at render and do not need re-registration.
 */
export function refreshLocalizedUi(): void {
  // Intentionally empty: extend here if other Pinia registries still store resolved `t()` strings.
}
