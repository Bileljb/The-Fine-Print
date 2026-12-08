/**
 * Remark plugin: links the first mention of each glossary term to /glossary/{slug}.
 * Plain JS (not TS) because Turbopack loads remark plugins by path, outside the app bundle,
 * and options must be JSON-serializable (so patterns arrive as regex source strings).
 *
 * options.patterns: [{ slug, title, source, flags }] from src/lib/glossary-patterns.ts
 * options.include:  path fragments of files to process, e.g. ["content/articles"]
 */

/** Never link inside these: headings, existing links, code, and expressions. */
const SKIP_NODES = new Set([
  "heading",
  "link",
  "linkReference",
  "inlineCode",
  "code",
  "definition",
  "yaml",
  "mdxjsEsm",
  "mdxFlowExpression",
  "mdxTextExpression",
]);

/** Components whose text shouldn't become links (math steps, highlights, stats, footnotes). */
const SKIP_COMPONENTS = new Set(["MathBreakdown", "Step", "Mark", "Stat", "Footnote", "Tool", "Compare"]);

export default function remarkGlossaryLinks(options = {}) {
  const patterns = (options.patterns ?? []).map((p) => ({ ...p, regex: new RegExp(p.source, p.flags) }));
  const include = options.include ?? [];

  return (tree, file) => {
    const filePath = String(file?.path ?? file?.history?.[0] ?? "").replace(/\\/g, "/");
    if (include.length && !include.some((fragment) => filePath.includes(fragment))) return;

    // On a glossary page, never link the term to itself.
    const selfSlug = /\/glossary\/([^/]+)\.mdx$/.exec(filePath)?.[1];
    const linked = new Set(selfSlug ? [selfSlug] : []);

    /** Splits one text value into text + a link for the earliest unlinked term (recursively). */
    function linkify(text) {
      let best = null;
      for (const p of patterns) {
        if (linked.has(p.slug)) continue;
        p.regex.lastIndex = 0;
        const m = p.regex.exec(text);
        if (!m) continue;
        // Earliest match wins; at the same position, the longer phrase wins.
        if (!best || m.index < best.m.index || (m.index === best.m.index && m[0].length > best.m[0].length)) {
          best = { p, m };
        }
      }
      if (!best) return null;
      linked.add(best.p.slug);
      const { index } = best.m;
      const match = best.m[0];
      const before = text.slice(0, index);
      const after = text.slice(index + match.length);
      const nodes = [];
      if (before) nodes.push({ type: "text", value: before });
      nodes.push({
        type: "link",
        url: `/glossary/${best.p.slug}`,
        title: best.p.title,
        children: [{ type: "text", value: match }],
      });
      if (after) nodes.push(...(linkify(after) ?? [{ type: "text", value: after }]));
      return nodes;
    }

    function walk(node) {
      if (!node.children || SKIP_NODES.has(node.type)) return;
      if ((node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") && SKIP_COMPONENTS.has(node.name)) {
        return;
      }
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (child.type === "text") {
          const replacement = linkify(child.value);
          if (replacement) {
            node.children.splice(i, 1, ...replacement);
            i += replacement.length - 1;
          }
        } else {
          walk(child);
        }
      }
    }

    walk(tree);
  };
}
