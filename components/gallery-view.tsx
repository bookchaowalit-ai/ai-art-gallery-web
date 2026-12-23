"use client";

import { useEffect, useRef, useState } from "react";
import { EmptyState, ReaderHead, ResultCount, Tags } from "@/components/reader-shell";
import { VIEWS, countWorks, filterWorks, type GalleryWork, type ViewId } from "@/lib/gallery";
import { HUB_URL, SOURCE_URL } from "@/lib/site";

/** The gallery index: head, view chips, a count, then the work cards or an empty state. */
export function GalleryView({ works }: { works: readonly GalleryWork[] }) {
  const [view, setView] = useState<ViewId>("all");
  const shown = filterWorks(works, view);
  const label = VIEWS.find((item) => item.id === view)!.label;
  const allChip = useRef<HTMLButtonElement>(null);
  // "Show all files" unmounts itself when the view changes; once the new view is on screen, focus
  // the "All files" chip so a keyboard user keeps their place next to the filters.
  const focusAll = useRef(false);
  useEffect(() => {
    if (!focusAll.current) return;
    focusAll.current = false;
    allChip.current?.focus();
  }, [view]);

  return (
    <>
      <ReaderHead
        eyebrow="AI Art Gallery"
        title={works.length === 0 ? "A gallery waiting for its first work" : "Works on the wall, provenance on file"}
        lede={
          works.length === 0
            ? "Every work here will carry its provenance: the model or artist, and where it came from. None has been filed yet, and no generation feed is connected."
            : "Each work is shown with its provenance. Generated samples are labelled Synthetic."
        }
      />

      {works.length === 0 ? <EmptyWall /> : null}

      {works.length === 0 ? (
        <EmptyState
          title="No works on file yet"
          action={
            <>
              <a className="rs-button" href={HUB_URL}>See finished projects</a>
              <a className="rs-plain" href={SOURCE_URL}>Follow the source</a>
            </>
          }
        >
          Works appear here once they are filed with an image, alt text and provenance. Until then, the rest of the portfolio is on bookchaowalit.com.
        </EmptyState>
      ) : null}

      {works.length === 0 ? <WhileEmpty /> : (
        <section aria-labelledby="works-title">
          <h2 id="works-title" className="rs-sr">Works</h2>
          <div className="rs-toolbar">
            <div className="rs-chips" role="group" aria-label="Collection view">
              <ul>
                {VIEWS.map((item) => (
                  <li key={item.id}>
                    <button type="button" className="rs-chip" ref={item.id === "all" ? allChip : undefined} aria-pressed={view === item.id} onClick={() => setView(item.id)}>
                      {item.label}<small>{countWorks(works, item.id)}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <ResultCount shown={shown.length} total={works.length} noun="work" filter={view === "all" ? undefined : label} />
          </div>
          {shown.length === 0 ? (
            <EmptyState title={`Nothing in ${label} yet`} headingLevel={3} action={<button type="button" className="rs-plain" onClick={() => { focusAll.current = true; setView("all"); }}>Show all files</button>}>
              Other views have works; this one is empty for now.
            </EmptyState>
          ) : (
            <ul className="ag-grid" role="list">
              {shown.map((work) => (
                <li key={work.id}>
                  <figure className="ag-card">
                    {/* eslint-disable-next-line @next/next/no-img-element -- registry images may be remote; no optimizer config needed */}
                    <img src={work.imageUrl} alt={work.alt} loading="lazy" decoding="async" />
                    <figcaption>
                      <h3>{work.title}</h3>
                      <p className="rs-entry-meta">{work.artist} · {work.year}</p>
                      <p className="ag-provenance">Provenance: {work.provenance}</p>
                      {work.synthetic ? <Tags tags={["Synthetic"]} label="Labels" /> : null}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}

/** The gallery's signature while the registry is empty: frames already hung, each waiting for a work. Decorative. */
function EmptyWall() {
  return (
    <div className="ag-wall" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <div className="ag-frame" key={n}>
          <div className="ag-canvas" />
          <p className="ag-placard-label"><small>Frame {n}</small>Waiting for its first work</p>
        </div>
      ))}
    </div>
  );
}

const STEPS = [
  {
    title: "Filed",
    body: "The original image is kept with a checksum, and its alt text says what is in the picture, so a screen reader user sees it too.",
  },
  {
    title: "Provenance checked",
    body: "The artist or model, how the work was made and who approved showing it are recorded. A work whose source or rights are unclear waits.",
  },
  {
    title: "Labelled",
    body: "Generated samples carry a Synthetic label, so a generated picture is never passed off as a commission or a photograph.",
  },
] as const;

/** What a visitor can still learn while the registry is empty: how works get in, and how tools read them. */
function WhileEmpty() {
  return (
    <>
      <section aria-labelledby="steps-title">
        <div className="rs-section-head"><h2 id="steps-title">How a work gets on the wall</h2></div>
        <ol className="ag-steps" role="list">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span className="ag-step-number" aria-hidden="true">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="tools-title" className="rs-measure">
        <div className="rs-section-head"><h2 id="tools-title">Read it from your tools</h2></div>
        <p className="ag-text">
          The registry is also an MCP server. The <code>list_works</code> tool at <code>POST /api/mcp</code> returns the same works and
          counts as this page, so an assistant never reports a work that is not on the wall. Today it answers with an empty list.
        </p>
      </section>
    </>
  );
}
