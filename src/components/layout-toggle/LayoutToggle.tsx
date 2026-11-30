import classNames from 'classnames';
import {
  LAYOUT_EDIT,
  LAYOUT_MARKDOWN,
  LAYOUT_SPLIT,
  type Layout,
} from '../../constants/layout';

type Props = {
  options: readonly Layout[];
  onChangeLayout: (layout: Layout) => void;
  selectedLayout: Layout;
};

const getLayoutIcon = (layout: Layout) => {
  switch (layout) {
    case LAYOUT_EDIT:
      return '_|';
    case LAYOUT_MARKDOWN:
      return '|_';
    case LAYOUT_SPLIT:
    default:
      return '_|_';
  }
};

const LayoutToggle = ({options, onChangeLayout, selectedLayout}: Props) => {
  return (
    <ul className="absolute top-4 right-4 m-0 flex h-8 w-20 list-none p-0">
      {options.map((option, index) => {
        const isSelected = option === selectedLayout;
        const styles = classNames(
          'flex flex-1 cursor-pointer items-center justify-center first:rounded-l-sm last:rounded-r-sm hover:bg-toggle-selected hover:text-toggle-selected-text',
          isSelected
            ? 'bg-toggle-selected text-toggle-selected-text'
            : 'bg-toggle text-toggle-text'
        );

        return (
          <li
            key={index}
            className={styles}
            onClick={() => onChangeLayout(option)}
            title={option}
          >
            {getLayoutIcon(option)}
          </li>
        );
      })}
    </ul>
  );
};

export default LayoutToggle;
