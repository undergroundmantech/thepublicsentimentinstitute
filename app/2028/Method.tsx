// How the 2028 numbers add up, shown under every 2028 page.
export default function Method() {
  return (
    <section className="card x28-method">
      <div className="card-h"><h3>How the numbers add up</h3><span className="eye">Method</span></div>
      <div className="x28-mcols">
        <p><b>Built from individual voters.</b> Every pairing starts with how each respondent in the On Point database votes: the Democrat, the Republican or undecided. The model learns that choice from 83,745 head to head answers, each person&apos;s 2024 vote, political outlook and answers to about 600 other questions, and from each candidate&apos;s profile: name recognition, ideology, time in office, background, home state and positions on six issues set against that person&apos;s own views. The respondents are then reweighted to every county&apos;s 2024 result and its voters, which gives each county a margin in all 1,326 pairings. A state is the sum of its counties, so the map, the tooltips and the tables always agree. On the county map a pairing&apos;s counties move with their state from the generic Democrat against Vance.</p>
        <p><b>Simulations.</b> General election odds come from 4,000 simulations of every pairing, with a national error with fat tails, a regional error and each state&apos;s own error. The tipping point is the state that decides the most simulations. Pick a ticket runs the same engine in your browser: every county, then 4,000 simulations. The primaries are the official full field run: every candidate on every ballot at once, 4,000 runs with a fat tailed national error per candidate, a regional error and a state error, as in the 2026 model. Who votes follows each state&apos;s closed, semi open or open rules and each voter&apos;s turnout propensity; each state&apos;s counties are fitted to add up exactly to its result.</p>
        <p><b>Alaska and Connecticut.</b> Both now have county maps. The model forecasts each statewide, then builds Connecticut&apos;s eight counties and Alaska&apos;s boroughs like every other county, from their 2024 presidential result, taken from Pew&apos;s county file because both report by town or district, and the modeled move of their own voters. Their primary counties borrow the county pattern of the most similar counties in nearby states. Margins are two party, Republican minus Democrat.</p>
      </div>
    </section>
  );
}
