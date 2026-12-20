import { useEffect, useRef } from "react";

// Opens a native <dialog> as a modal. The browser provides the focus trap,
// Escape to close, an inert page behind it, and focus restoration on close.
export const useModalDialog = (onClose) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    // Native modals do not lock page scroll on their own.
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return undefined;
    }

    dialog.addEventListener("close", onClose);

    return () => {
      dialog.removeEventListener("close", onClose);
    };
  }, [onClose]);

  return dialogRef;
};
