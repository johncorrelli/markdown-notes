import type {ReactNode} from 'react';
import checkIcon from '../../../assets/check.svg';
import type {OnChangeCheckbox} from './types';

type Props = {
  checked: boolean;
  children: ReactNode;
  line: number;
  onChange: OnChangeCheckbox;
};

const Checkbox = ({checked, children, line, onChange}: Props) => {
  const toggleCheckbox = () => onChange(line, !checked);

  return (
    <li className="flex list-none items-start">
      <div
        className="mr-1 box-content flex size-3 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-checkbox-border bg-checkbox"
        onClick={toggleCheckbox}
      >
        {checked && (
          <span
            aria-hidden="true"
            className="size-2 bg-checkbox-check mask-contain mask-center mask-no-repeat"
            style={{
              WebkitMaskImage: `url("${checkIcon}")`,
              maskImage: `url("${checkIcon}")`,
            }}
          />
        )}
      </div>
      <div>{children}</div>
    </li>
  );
};

export default Checkbox;
