import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import clsx from "clsx";
import { allWritings } from "content-collections";
import { Fragment, useEffect, useRef } from "react";
import SearchInput from "./SearchInput";
import SearchResults from "./SearchResults";
import useAutocomplete from "./useAutocomplete";

interface SearchDialogProps {
  className?: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function SearchDialog({
  className,
  open,
  setOpen,
}: SearchDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { query, setQuery } = useAutocomplete();

  useEffect(() => {
    if (open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen(true);
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, setOpen]);

  return (
    <Transition show={open} as={Fragment} afterLeave={() => setQuery("")}>
      <Dialog
        onClose={setOpen}
        className={clsx("fixed inset-0 z-50", className)}
      >
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-zinc-400/25 backdrop-blur-sm dark:bg-black/40" />
        </TransitionChild>

        <div className="fixed inset-0 overflow-y-auto px-4 py-4 sm:px-6 sm:py-20 md:py-32 lg:px-8 lg:py-[15vh]">
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <DialogPanel className="ring-zinc-900/7.5 mx-auto overflow-hidden rounded-lg bg-zinc-50 shadow-xl ring-1 sm:max-w-xl dark:bg-zinc-900 dark:ring-zinc-800">
              <div>
                <form>
                  <SearchInput
                    ref={inputRef}
                    isOpen={open}
                    query={query}
                    onClose={() => setOpen(false)}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                  <div className="dark:bg-white/2.5 border-t border-zinc-200 bg-white empty:hidden dark:border-zinc-100/5">
                    {open && query?.length > 0 && (
                      <SearchResults query={query} items={allWritings} />
                    )}
                  </div>
                </form>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
