import {fireEvent, render, screen} from '@testing-library/react';
import {vi} from 'vitest';
import ImportNotes from '../ImportNotes';

describe('ImportNotes', () => {
  it('closes on Escape, wherever focus is', () => {
    const onNotImportingNotes = vi.fn();
    render(
      <ImportNotes
        onNotImportingNotes={onNotImportingNotes}
        onSaveNote={vi.fn()}
      />
    );

    fireEvent.keyDown(screen.getByRole('textbox'), {key: 'Escape'});

    expect(onNotImportingNotes).toHaveBeenCalledTimes(1);
  });

  it('closes on a click outside the modal, not inside it', () => {
    const onNotImportingNotes = vi.fn();
    render(
      <ImportNotes
        onNotImportingNotes={onNotImportingNotes}
        onSaveNote={vi.fn()}
      />
    );

    const textarea = screen.getByRole('textbox');
    fireEvent.mouseDown(textarea);
    fireEvent.mouseDown(screen.getByText(/Importing notes is simple/));
    expect(onNotImportingNotes).not.toHaveBeenCalled();

    // The backdrop is the modal's outermost element.
    const backdrop = textarea.parentElement!.parentElement!;
    fireEvent.mouseDown(backdrop);
    expect(onNotImportingNotes).toHaveBeenCalledTimes(1);
  });

  it('ignores other keys', () => {
    const onNotImportingNotes = vi.fn();
    render(
      <ImportNotes
        onNotImportingNotes={onNotImportingNotes}
        onSaveNote={vi.fn()}
      />
    );

    fireEvent.keyDown(screen.getByRole('textbox'), {key: 'Enter'});

    expect(onNotImportingNotes).not.toHaveBeenCalled();
  });
});
