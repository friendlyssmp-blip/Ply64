import { Link } from "react-router-dom";
import type { LegalSection } from "../../content/legal";
import { PageHeader } from "../PageHeader";
import { en } from "../../strings/en";

export interface LegalDocumentProps {
  title: string;
  sections: LegalSection[];
}

/** Renders one legal document (Terms or Privacy) from editable text. */
export function LegalDocument({ title, sections }: LegalDocumentProps) {
  return (
    <article className="flex max-w-3xl flex-col gap-6">
      <PageHeader title={title} description={en.legal.lastUpdated} />
      {sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-relaxed text-text-2">
              {paragraph}
            </p>
          ))}
          {section.bullets ? (
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed text-text-2">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
      <Link
        to="/"
        className="w-fit text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {en.legal.backHome}
      </Link>
    </article>
  );
}
