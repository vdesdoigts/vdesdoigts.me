"use client";

import clsx from "clsx";
import { forwardRef, type ChangeEventHandler } from "react";
import SearchIcon from "./SearchIcon";

type SearchInputProps = {
  isOpen: boolean;
  query: string;
  onClose: () => void;
  onChange: ChangeEventHandler<HTMLInputElement>;
};

const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput({ isOpen, query, onClose, onChange }, inputRef) {
    return (
      <div className="group relative flex h-12">
        <SearchIcon className="pointer-events-none absolute left-3 top-0 h-full w-5 stroke-zinc-500" />
        <input
          ref={inputRef}
          autoFocus
          className={clsx(
            "flex-auto appearance-none bg-transparent pl-10 text-zinc-900 outline-none placeholder:text-zinc-500 focus:w-full focus:flex-none sm:text-sm dark:text-white [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden [&::-webkit-search-results-button]:hidden [&::-webkit-search-results-decoration]:hidden",
            "pr-4"
          )}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !isOpen && query === "") {
              // In Safari, closing the dialog with the escape key can sometimes cause the scroll position to jump to the
              // bottom of the page. This is a workaround for that until we can figure out a proper fix in Headless UI.
              if (document.activeElement instanceof HTMLElement) {
                document.activeElement.blur();
              }

              onClose();
            }
          }}
          onChange={onChange}
        />
      </div>
    );
  }
);

export default SearchInput;
