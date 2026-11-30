import {useState} from 'react';
import Input from '../shared/input/Input';
import LayoutToggle from '../layout-toggle/LayoutToggle';
import CategorySelector from '../category-selector/CategorySelector';
import {LAYOUTS, type Layout} from '../../constants/layout';
import {EMPTY_CATEGORY_NAME} from '../../constants/categories';
import type {NoteDraft} from '../../types';

type Props = {
  category: string | null | undefined;
  layout: Layout;
  noteCategories: Array<string | null>;
  onDelete: () => void;
  onSetLayout: (layout: Layout) => void;
  onUpdateNote: (attributes: NoteDraft) => void;
  title: string | undefined;
};

const NoteHeader = ({
  category,
  layout,
  noteCategories,
  onDelete,
  onSetLayout,
  onUpdateNote,
  title,
}: Props) => {
  const noteCategoryValue = category || EMPTY_CATEGORY_NAME;
  const hasNoteCategories = noteCategories.filter(n => n !== null).length > 0;

  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);
  const [newCategory, setNewCategory] = useState(noteCategoryValue);
  const [noteCategory, setNoteCategory] = useState(noteCategoryValue);
  const [noteTitle, setNoteTitle] = useState(title);

  // Reset the edited title/category whenever the note's saved values change.
  const [prevValues, setPrevValues] = useState({noteCategoryValue, title});
  if (
    prevValues.noteCategoryValue !== noteCategoryValue ||
    prevValues.title !== title
  ) {
    setPrevValues({noteCategoryValue, title});
    setNoteCategory(noteCategoryValue);
    setNoteTitle(title);
  }

  const onDeleteWithConfirmation = () => {
    const confirm = window.confirm(
      'Are you sure you want to delete this note?'
    );

    if (!confirm) {
      return;
    }

    onDelete();
  };

  const onSaveTitle = (nextTitle: string) => {
    setNoteTitle(nextTitle || '');
    onUpdateNote({title: nextTitle});
  };

  const onSaveCategory = (nextCategory: string | null) => {
    if (!nextCategory) {
      setIsAddingNewCategory(true);
      return;
    }

    setNoteCategory(nextCategory);
    onUpdateNote({category: nextCategory});
  };

  const onSaveNewCategory = (newCategory: string) => {
    const updatedCategoryName =
      newCategory !== '' ? newCategory : EMPTY_CATEGORY_NAME;

    setNoteCategory(updatedCategoryName);
    onUpdateNote({category: updatedCategoryName});
    setIsAddingNewCategory(false);
  };

  return (
    <div className="relative border-b border-divider bg-header py-4 pr-37 pl-16 lg:pl-7">
      <div>
        <Input
          className="block w-full border-none bg-header py-px text-3xl/normal font-semibold text-text outline-none"
          keyListeners={['enter', 'meta+s']}
          name="value"
          onChange={value => setNoteTitle(value)}
          onSave={value => onSaveTitle(value)}
          placeholderText="Set Title"
          value={noteTitle}
        />
      </div>
      <div>
        {!isAddingNewCategory && hasNoteCategories ? (
          <CategorySelector
            blankOption="- add new category -"
            categories={noteCategories}
            onChange={nextCategory => onSaveCategory(nextCategory)}
            value={noteCategory}
            variant="header"
          />
        ) : (
          <Input
            className="block w-full border-none bg-header py-px font-light italic text-text outline-none"
            keyListeners={['enter', 'meta+s']}
            name="value"
            onChange={value => setNewCategory(value)}
            onSave={value => onSaveNewCategory(value)}
            placeholderText="enter category"
            value={newCategory}
          />
        )}
      </div>

      <button
        className="absolute right-4 bottom-4 w-20 cursor-pointer rounded-sm border border-dashed border-danger bg-transparent px-1 py-px text-danger opacity-70 hover:border-solid hover:bg-danger hover:text-danger-hover-text"
        onClick={() => onDeleteWithConfirmation()}
      >
        Delete
      </button>

      <LayoutToggle
        options={LAYOUTS}
        onChangeLayout={nextLayout => onSetLayout(nextLayout)}
        selectedLayout={layout}
      />
    </div>
  );
};

export default NoteHeader;
