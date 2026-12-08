import Link from "next/link";
import { TrustPage } from "@/components/trust/TrustPage";
import { getArticle } from "@/lib/content/articles";
import { getCorrections, pageMetadata } from "@/lib/content/pages";
import { formatDate } from "@/lib/format";

export const metadata = pageMetadata("corrections");

export default function CorrectionsPage() {
  const log = getCorrections();
  return (
    <TrustPage slug="corrections">
      <section aria-labelledby="log-heading" className="mt-10">
        <h2 id="log-heading" className="text-[1.75rem] leading-tight font-extrabold text-ink">
          Corrections log
        </h2>
        {log.length === 0 ? (
          <p className="mt-4 rounded-card border border-dashed border-border bg-surface p-5 text-ink">
            No corrections yet. When we fix a fact, a number or a conclusion, it will be listed here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-card border border-border bg-surface">
            <table className="w-full text-left text-base">
              <thead className="bg-paper">
                <tr>
                  <th scope="col" className="p-3 font-bold">
                    Date
                  </th>
                  <th scope="col" className="p-3 font-bold">
                    Article
                  </th>
                  <th scope="col" className="p-3 font-bold">
                    What changed
                  </th>
                </tr>
              </thead>
              <tbody>
                {log.map((c) => (
                  <tr key={`${c.date}-${c.article}-${c.change}`} className="border-t border-border align-top">
                    <td className="p-3 whitespace-nowrap">
                      <time dateTime={c.date}>{formatDate(c.date)}</time>
                    </td>
                    <td className="p-3">
                      <Link href={`/articles/${c.article}`}>{getArticle(c.article)!.title}</Link>
                    </td>
                    <td className="p-3">{c.change}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </TrustPage>
  );
}
