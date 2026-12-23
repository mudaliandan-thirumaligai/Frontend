/** Put the cursor on the first field with a problem. Waits twice: with event coalescing the page draws after the first wait. */
export function focusFirstError() {
  setTimeout(() => setTimeout(() => (document.querySelector('.nms.ad :is([aria-invalid=true], .chips.bad button)') as HTMLElement | null)?.focus()));
}
/** The problems of a form by field name; empty when it can be saved. */
export type Errors = Record<string, string | undefined>;
export const hasErrors = (e: Errors) => Object.values(e).some(Boolean);
