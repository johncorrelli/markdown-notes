import {createElement, memo} from 'react';
import ReactMarkdown, {type Components} from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import CodeBlock from '../renderers/CodeBlock';
import ListItem from '../renderers/ListItem';
import {updateCheckbox} from './checkbox-helpers';

type Props = {
  value: string;
  onChange?: (value: string) => void;
};

const remarkPlugins = [remarkGfm, remarkBreaks];

const SOURCE_LINE_TAGS = [
  'blockquote',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'ol',
  'p',
  'table',
  'ul',
] as const;

const sourceLineComponents: Components = Object.fromEntries(
  SOURCE_LINE_TAGS.map(tag => [
    tag,
    ({node, ...props}: {node?: {position?: {start?: {line?: number}}}}) =>
      createElement(tag, {
        ...props,
        'data-source-line': node?.position?.start?.line,
      }),
  ])
);

const Markdown = ({value, onChange}: Props) => {
  const onChangeCheckbox = (line: number, checked: boolean) => {
    onChange?.(updateCheckbox(value, line, checked));
  };

  const components: Components = {
    ...sourceLineComponents,
    a: ({node, ...props}) => (
      <a {...props} target="_blank" rel="noopener noreferrer" />
    ),
    // Task-list checkboxes are drawn by ListItem, so drop GFM's disabled input.
    input: ({node, ...props}) =>
      props.type === 'checkbox' ? null : <input {...props} />,
    li: ({node, ...props}) => (
      <ListItem
        data-source-line={node?.position?.start?.line}
        node={node}
        onChangeCheckbox={onChangeCheckbox}
        {...props}
      />
    ),
    pre: ({node, ...props}) => (
      <CodeBlock
        data-source-line={node?.position?.start?.line}
        node={node}
        {...props}
      />
    ),
  };

  return (
    <div className="markdown-body">
      <ReactMarkdown components={components} remarkPlugins={remarkPlugins}>
        {value}
      </ReactMarkdown>
    </div>
  );
};

// Memoized so a parent re-render with the same value and onChange (e.g. a
// collapsed preview while typing) skips re-parsing the markdown.
export default memo(Markdown);
