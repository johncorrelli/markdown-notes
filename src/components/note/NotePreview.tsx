import classNames from 'classnames';
import type {Note} from '../../types';

type Props = {
  note: Note;
  onClick: (id: string) => void;
  isSelected: boolean;
};

const NotePreview = ({note, onClick, isSelected}: Props) => {
  if (!note.title) {
    return null;
  }

  return (
    <div
      className={classNames(
        'cursor-pointer p-4 hover:bg-note-selected hover:text-note-selected-text',
        isSelected
          ? 'bg-note-selected text-note-selected-text'
          : 'odd:bg-note-stripe'
      )}
      id={note.id}
      onClick={() => onClick(note.id)}
    >
      <div className="font-bold">{note.title}</div>
      <div className="text-xs font-light">{note.category}</div>
    </div>
  );
};

export default NotePreview;
