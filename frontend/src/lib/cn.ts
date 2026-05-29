/** Concatène des classes conditionnelles (mini utilitaire type clsx). */
export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}
