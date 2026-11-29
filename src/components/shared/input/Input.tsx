import {useRef, type KeyboardEvent, type RefObject} from 'react';
import {handleKeyDown} from '../../../helpers/keyboard-events/keyboard-events';

type Props = {
  className?: string;
  keyListeners: string[];
  name: string;
  onChange: (value: string) => void;
  onCursorChange?: () => void;
  onSave: (value: string) => void;
  onScroll?: () => void;
  placeholderText?: string;
  tagName?: 'input' | 'textarea';
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  value: string | null | undefined;
};

type Field = HTMLInputElement | HTMLTextAreaElement;

const Input = ({
  className,
  keyListeners,
  name,
  onChange,
  onCursorChange,
  onSave,
  onScroll,
  placeholderText,
  tagName,
  textareaRef,
  value,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const internalTextareaRef = useRef<HTMLTextAreaElement>(null);
  const activeTextareaRef = textareaRef ?? internalTextareaRef;

  const onKeyDown = (event: KeyboardEvent<Field>) => {
    const {newValue, selectionPosition, isHandled} = handleKeyDown(
      {
        target: event.currentTarget,
        ctrlKey: event.ctrlKey,
        keyCode: event.keyCode,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey,
      },
      keyListeners
    );
    const element = inputRef.current ?? activeTextareaRef.current;

    onChange(newValue);

    if (isHandled) {
      window.setTimeout(() => {
        element?.setSelectionRange(selectionPosition, selectionPosition);
      }, 1);
      event.preventDefault();
    }
  };

  const fieldProps = {
    className,
    name,
    onBlur: (e: {target: Field}) => onSave(e.target.value),
    onChange: (e: {target: Field}) => onChange(e.target.value),
    onKeyDown,
    placeholder: placeholderText,
    value: value || '',
  };

  return tagName === 'textarea' ? (
    <textarea
      ref={activeTextareaRef}
      onClick={onCursorChange}
      onKeyUp={onCursorChange}
      onScroll={onScroll}
      {...fieldProps}
    />
  ) : (
    <input ref={inputRef} {...fieldProps} />
  );
};

export default Input;
