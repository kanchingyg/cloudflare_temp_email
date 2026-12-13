/** Tiny typed surface so flaregate can dogfood fail→pass without the Worker’s pre-existing tsc debt. */
export function dogfoodPing(name: string): string {
  return `ok:${name}`;
}
