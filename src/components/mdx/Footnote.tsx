/** Numbered reference to the article's Sources list: <Footnote n={2} />. */
export function Footnote({ n }: { n: number }) {
  return (
    <sup className="ml-0.5">
      <a href={`#source-${n}`} className="font-semibold no-underline hover:underline">
        <span aria-hidden>[{n}]</span>
        <span className="sr-only">Source {n}</span>
      </a>
    </sup>
  );
}
