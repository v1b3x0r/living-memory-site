import { BASE_PATH } from "../lib/base-path";
import { CHATGPT_PLUGIN, landing, type Language } from "../content/landing-copy";
import { CopyPrompt } from "./CopyPrompt";

export function Hero({ lang }: { lang: Language }) {
  const copy = landing[lang];
  return (
    <>
      <section className="storefront" aria-labelledby={lang + "-title"}>
        <div aria-hidden="true" className="scenery top-left" />
        <div aria-hidden="true" className="scenery banana-tree" />
        <div aria-hidden="true" className="scenery bottom-left" />
        <div aria-hidden="true" className="scenery bottom-right" />
        <div className="board">
          <h1 id={lang + "-title"} aria-label={copy.title + " " + copy.endings[0]}>
            {copy.title}
            <span className="endings" aria-hidden="true">
              {copy.endings.map(phrase => <span key={phrase}>{phrase}</span>)}
            </span>
          </h1>
          <p>{copy.description}</p>
          <div className="shop-actions">
            <a href={CHATGPT_PLUGIN} target="_blank" rel="noopener">{copy.chat} ↗</a>
            <a href={"#" + lang + "-pipes"}>{copy.how} ↓</a>
          </div>
        </div>
      </section>
      <section className="counter" id={lang + "-pipes"} aria-labelledby={lang + "-example"}>
        <h2 id={lang + "-example"}>{copy.example}</h2>
        {copy.steps.map(([title, note], i) => (
          <article key={title}>
            <h3><span>{i + 1}</span>{title}</h3>
            <p>{note}</p>
          </article>
        ))}
      </section>
      <section className="pipe-prompt" aria-labelledby={lang + "-prompt"}>
        <h2 id={lang + "-prompt"}>{copy.start}</h2>
        <blockquote>{copy.prompt}</blockquote>
        <div className="shop-actions">
          <CopyPrompt lang={lang} />
          <a href={CHATGPT_PLUGIN} target="_blank" rel="noopener">{copy.chat} ↗</a>
        </div>
        <p>{copy.caution}</p>
        <a className="pricing-preview" href={BASE_PATH + "/pricing/" + (lang === "th" ? "#thai-guide" : "")}>
          <strong>{copy.preview} <span aria-hidden="true">→</span></strong>
          <span>{copy.lifecycle}</span>
        </a>
      </section>
    </>
  );
}
