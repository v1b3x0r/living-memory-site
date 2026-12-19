import { landing, type Language } from "../content/landing-copy";
import { launcherUrl } from "../lib/launcher";

const stamps = [
  "M1 8h14v2h-1v2h-2v2H4v-2H2v-2H1zM4 2h2v2H5v2H3V4h1zm5 0h2v2h-1v2H8V4h1z",
  "M1 3h2V2h3v1h1v1h2V3h1V2h3v1h2v5h-2v2h-2v2H9v2H7v-2H5v-2H3V8H1z",
  "M7 15V9H4V8H2V6H1V3h3v1h2v2h2V4h2V2h5v4h-2v2h-3v1H9v6z",
];

export function Hero({ lang }: { lang: Language }) {
  const copy = landing[lang];
  const thai = lang === "th";
  return (
    <>
      <section className="storefront" aria-labelledby={lang + "-title"}>
        <div aria-hidden="true" className="scenery top-left" />
        <div aria-hidden="true" className="scenery banana-tree" />
        <div aria-hidden="true" className="scenery bottom-left" />
        <div aria-hidden="true" className="scenery bottom-right" />
        <div className="board">
          <h1 id={lang + "-title"}>{copy.title[0]}<br />{copy.title[1]}</h1>
          <p>{copy.description}</p>
          <div className="shop-actions">
            <a href={launcherUrl(thai ? "viibe-th" : "viibe-write", thai ? "/th" : "/")}>
              <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M1 11h2V9h2V7h2V5h2V3l4 4h-2v2H9v2H7v2H5v2H1zm10-9 2-2 3 3-2 2z" /></svg>
              {copy.write}
            </a>
            <a href={launcherUrl("viibe-chat", thai ? "/th/chatgpt" : "/chatgpt")}>{copy.chat}</a>
          </div>
        </div>
      </section>
      <section className="counter" aria-labelledby={lang + "-entries"}>
        <h2 id={lang + "-entries"}>{copy.samples}</h2>
        {copy.notes.map(([title, note], i) => (
          <article key={title}>
            <h3><svg aria-hidden="true" viewBox="0 0 16 16"><path d={stamps[i]} /></svg>{title}</h3>
            <p>{note}</p>
          </article>
        ))}
      </section>
    </>
  );
}
