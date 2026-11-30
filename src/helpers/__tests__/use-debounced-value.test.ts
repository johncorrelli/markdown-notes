import {act, renderHook} from '@testing-library/react';
import {vi} from 'vitest';
import {useDebouncedValue} from '../use-debounced-value';

afterEach(() => {
  vi.useRealTimers();
});

it('updates only after the value stops changing for the delay', () => {
  vi.useFakeTimers();
  const {result, rerender} = renderHook(
    ({value}) => useDebouncedValue(value, 2000),
    {initialProps: {value: 'a'}}
  );

  rerender({value: 'ab'});
  act(() => vi.advanceTimersByTime(1500));
  rerender({value: 'abc'});
  act(() => vi.advanceTimersByTime(1500));
  expect(result.current).toBe('a');

  act(() => vi.advanceTimersByTime(500));
  expect(result.current).toBe('abc');
});
