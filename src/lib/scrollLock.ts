let locks = 0;
let savedOverflow = "";

/** Reference-counted body scroll lock shared by the preloader and every modal. */
export function lockBodyScroll(): void {
  if (typeof document === "undefined") return;
  if (locks === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  locks += 1;
}

export function unlockBodyScroll(): void {
  if (typeof document === "undefined") return;
  locks = Math.max(0, locks - 1);
  if (locks === 0) document.body.style.overflow = savedOverflow;
}
