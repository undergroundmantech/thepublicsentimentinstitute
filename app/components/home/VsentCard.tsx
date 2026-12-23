import { VSENT_URL } from "@/app/components/navMenu";

// The home page card for VSENT AI, the answer desk on On Point Polling's own respondent database. One headline, one
// line, one button. The ground stays navy in both themes; gold is the only accent. The gold edge draws across as the
// card scrolls into view where the browser supports scroll timelines, and is simply there everywhere else.
export default function VsentCard() {
  return (
    <section className="op-sec vs-sec" aria-labelledby="vs-h">
      <div className="vs-card">
        <div className="vs-copy">
          <p className="vs-eye">VSENT AI</p>
          <h2 id="vs-h" className="vs-h">Ask what voters think</h2>
          <p className="vs-p">VSENT AI answers questions about American voters from On Point Polling&apos;s own database of 21,625 respondents.</p>
        </div>
        <a className="vs-btn" href={VSENT_URL} data-ev="Home tile" data-ev-d='{"tile":"vsent-ai"}'>Try VSENT AI</a>
      </div>
    </section>
  );
}
