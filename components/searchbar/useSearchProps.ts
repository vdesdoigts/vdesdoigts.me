"use client";

import { useRef, useState } from "react";

export default function useSearchProps() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<boolean>(false);

  return {
    buttonProps: {
      ref: buttonRef,
      onClick() {
        setOpen(true);
      },
    },
    dialogProps: {
      open,
      setOpen(open: boolean) {
        const rect = buttonRef.current?.getBoundingClientRect();
        if (!open || (rect && rect.width !== 0 && rect.height !== 0)) {
          setOpen(open);
        }
      },
    },
  };
}
