import {useEffect, useId, useRef, useState, type KeyboardEvent} from 'react';
import classNames from 'classnames';

type Props = {
  blankOption?: string;
  categories: Array<string | null>;
  onChange: (selectedCategory: string | null) => void;
  value?: string | null;
  variant?: 'sidebar' | 'header';
};

type Option = {
  label: string;
  value: string;
};

const CategorySelector = ({
  blankOption,
  categories,
  onChange,
  value,
  variant = 'sidebar',
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const options: Option[] = [
    ...(blankOption ? [{label: blankOption, value: ''}] : []),
    ...categories
      .filter((c): c is string => c !== null)
      .sort()
      .map(category => ({label: category, value: category})),
  ];

  const currentValue = value || '';
  const selectedIndex = options.findIndex(opt => opt.value === currentValue);
  const selectedLabel =
    selectedIndex >= 0
      ? options[selectedIndex].label
      : currentValue || blankOption || '';

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [isOpen]);

  const openMenu = (initialIndex?: number) => {
    setIsOpen(true);
    setHighlightedIndex(
      initialIndex ?? (selectedIndex >= 0 ? selectedIndex : 0)
    );
  };

  const selectOption = (optionValue: string) => {
    setIsOpen(false);
    onChange(optionValue !== '' ? optionValue : null);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (options.length === 0) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!isOpen) {
          openMenu(selectedIndex >= 0 ? selectedIndex : 0);
        } else {
          setHighlightedIndex(prev => (prev + 1) % options.length);
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (!isOpen) {
          openMenu(selectedIndex >= 0 ? selectedIndex : options.length - 1);
        } else {
          setHighlightedIndex(prev =>
            prev <= 0 ? options.length - 1 : prev - 1
          );
        }
        break;
      }
      case 'Home': {
        if (isOpen) {
          event.preventDefault();
          setHighlightedIndex(0);
        }
        break;
      }
      case 'End': {
        if (isOpen) {
          event.preventDefault();
          setHighlightedIndex(options.length - 1);
        }
        break;
      }
      case 'Enter':
      case ' ': {
        if (isOpen) {
          event.preventDefault();
          const option = options[highlightedIndex];
          if (option) {
            selectOption(option.value);
          }
        }
        break;
      }
      case 'Escape': {
        if (isOpen) {
          event.preventDefault();
          setIsOpen(false);
          triggerRef.current?.focus();
        }
        break;
      }
      case 'Tab': {
        setIsOpen(false);
        break;
      }
    }
  };

  return (
    <div className="relative" onKeyDown={handleKeyDown} ref={rootRef}>
      <button
        aria-activedescendant={
          isOpen && highlightedIndex >= 0
            ? `${listboxId}-option-${highlightedIndex}`
            : undefined
        }
        aria-controls={listboxId}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={classNames(
          'flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm border text-left focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-btn',
          variant === 'header'
            ? classNames(
                '-ml-2 px-2 py-1 text-text hover:border-divider hover:bg-secondary-btn',
                isOpen
                  ? 'border-divider bg-secondary-btn'
                  : 'border-transparent bg-header'
              )
            : 'border-divider bg-secondary-btn px-2 py-2 text-secondary-btn-text hover:bg-secondary-btn-hover'
        )}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        ref={triggerRef}
        type="button"
      >
        <span className="truncate">{selectedLabel}</span>
        <svg
          aria-hidden="true"
          className={classNames(
            'shrink-0 transition-transform duration-150',
            isOpen && 'rotate-180'
          )}
          height="6"
          viewBox="0 0 10 6"
          width="10"
        >
          <path
            d="M1 1l4 4 4-4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
      </button>

      {isOpen && (
        <ul
          className="scrollbar-editor absolute inset-x-0 top-full z-20 mt-1 max-h-60 list-none overflow-y-auto rounded-sm border border-secondary-btn bg-editor py-1 shadow-lg shadow-black/35"
          id={listboxId}
          role="listbox"
        >
          {options.map((option, index) => {
            const isSelected = option.value === currentValue;
            const isActive = index === highlightedIndex;

            return (
              <li
                aria-selected={isSelected}
                className={classNames(
                  'cursor-pointer truncate px-2 py-2',
                  isSelected
                    ? 'bg-btn text-btn-text'
                    : isActive
                      ? 'bg-secondary-btn text-secondary-btn-text'
                      : 'text-text'
                )}
                id={`${listboxId}-option-${index}`}
                key={`${option.value}-${index}`}
                onClick={() => selectOption(option.value)}
                onMouseEnter={() => setHighlightedIndex(index)}
                role="option"
              >
                {option.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default CategorySelector;
