"use client";

import { useSyncExternalStore } from "react";
import SearchDialog from "./SearchDialog";
import SearchIcon from "./SearchIcon";
import useSearchProps from "./useSearchProps";

function subscribeToNothing() {
  return () => {};
}

function getModifierKey() {
  return /(Mac|iPhone|iPod|iPad)/i.test(navigator.platform) ? "⌘" : "Ctrl ";
}

export function Search() {
  const modifierKey = useSyncExternalStore(
    subscribeToNothing,
    getModifierKey,
    () => undefined
  );
  const { buttonProps, dialogProps } = useSearchProps();

  return (
    <>
      <button
        type="button"
        className="text-md group hidden h-12 w-full items-center gap-2 rounded-full bg-primary-100/10 pl-3 pr-6 font-light text-primary-500 lg:flex focus:[&:not(:focus-visible)]:outline-none"
        {...buttonProps}
      >
        <SearchIcon className="h-6 w-6 stroke-current" />
        <span className="transition-transform group-hover:translate-x-0.5">
          Search a story
        </span>
        <kbd className="text-2xs ml-auto text-zinc-400 dark:text-zinc-500">
          <kbd className="font-sans">{modifierKey}</kbd>
          <kbd className="font-sans">K</kbd>
        </kbd>
      </button>
      <SearchDialog className="hidden lg:block" {...dialogProps} />
    </>
  );
}
