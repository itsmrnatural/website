import CodeBlock from "../CodeBlock";
import FileDownload from "../FileDownload";
import Note from "./Note";

/**
 * Tables scroll inside their own box, so a wide one never widens the page. The box is
 * focusable so the keyboard can scroll it.
 */
function Table(props) {
  return (
    <div className="table-wrap" tabIndex={0}>
      <table {...props} />
    </div>
  );
}

/**
 * Components available to MDX posts. Links, lists, headings and the rest are plain elements,
 * styled by `.post-body` in prose.css.
 *
 * In a post:  <Note>an aside</Note>   and   <FileDownload fileName="..." fileUrl="..." />
 */
export const mdxComponents = {
  // The post header owns the page's h1, so a "# Title" inside a post is an h2.
  h1: (props) => <h2 {...props} />,
  pre: CodeBlock,
  table: Table,
  Note,
  FileDownload,
};
