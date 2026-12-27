import data from "./delegation.json";

export const articlePath = "/writing/open-weight-coding-delegation/";
export const article = {
  title: data.title,
  description: "Qwen passed two TypeScript tasks on its first try. Both still cost more to delegate. I measured the handoff cost and worked out when I’d try again.",
  date: data.date,
  benchmark: data,
};

const dollars = n => "$" + n.toFixed(4);
const tokens = n => n.toLocaleString("en-US");
const { direct, delegated } = data.totals;
const series = ["direct", "delegated"];

function Comparison({ turns = false }) {
  const rows = turns ? data.types_task_turns.activities : data.tasks;
  const value = (row, key) => turns ? row[key] : row[key].cost * 100;
  const max = turns ? 3 : 30;
  return (
    <figure className="comparison">
      <figcaption>{turns ? "Where Claude’s turns went on the types task" : "Claude cost per finished task, in US cents"}</figcaption>
      <div className="chart-key"><span>Direct</span><span>Delegated</span></div>
      {rows.map(row => (
        <div className="pair" key={row.task}>
          <div className="pair-name">{row.task}
            {!turns && <span className={row.worker_pass ? "pass" : "fail"}>Qwen {row.worker_pass ? "passed" : "failed"}</span>}
          </div>
          {series.map(key => (
            <div className="measure" key={key}>
              <span className="visually-hidden">{key} </span>
              <span className="track"><span style={{ width: (100 * value(row, key) / max) + "%" }} /></span>
              <span>{turns ? row[key] : value(row, key).toFixed(2) + "¢"}</span>
            </div>
          ))}
        </div>
      ))}
      <div className="chart-note">{turns
        ? "Five turns directly, nine with delegation. Six of the nine were shell calls, including blocked attempts. The last shell call accepted the patch and checked the result. The local worker took 16 seconds in this run."
        : "Bars start at zero and include Claude’s repairs. Pass and fail refer to Qwen’s code before those repairs."}</div>
    </figure>
  );
}

function Metrics({ cost, output }) {
  return <td>{(cost * 100).toFixed(2)}¢<br />{tokens(output)}</td>;
}

function Results({ headings, rows }) {
  return (
    <table>
      <thead><tr>{headings.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{rows.map(([name, ...values]) => (
        <tr key={name}><th scope="row">{name}</th>{values.map((v, i) => <td key={headings[i + 1]}>{v}</td>)}</tr>
      ))}</tbody>
    </table>
  );
}

export default function Delegation() {
  return (
    <article className="prose delegation">
      <a href={import.meta.env.BASE_URL + "writing/"}>← All writing</a>
      <header>
        <h1>{article.title}</h1>
        <p className="subtitle">Testing a local Qwen model as a Claude Code helper on a MacBook Pro</p>
        <p className="byline">{data.author} · <time dateTime={data.date}>December 26, 2026</time></p>
      </header>

      <p className="lead">Qwen wrote the correct TypeScript types in 13 seconds on my laptop. Every independent check passed. Claude didn’t have to fix a single line.</p>
      <p>I corrected a mistake in my benchmark and reran the task. Qwen got it right again. Delegating that task still cost me <strong>67% more</strong> than asking Claude to write the code itself.</p>
      <p>I spent three rounds of experiments trying to understand why. I started out wondering whether a local model was good enough to take work off Claude’s plate. I ended up spending most of my time looking at what Claude did before and after the local model ran.</p>
      <p>Even when Qwen got the code right, the cost of preparing, handing off and verifying the work was enough to wipe out the savings.</p>

      <h2>TL;DR</h2>
      <ul>
        <li><strong>The result.</strong> Across five TypeScript tasks, delegation cost 48% more and took 3.8 times as long. Qwen passed two of five tasks on its first attempt.</li>
        <li><strong>The reason.</strong> Claude still had to describe the work, invoke the worker, inspect the result and make repairs when necessary. Even the two successful delegations were more expensive than direct implementation.</li>
        <li><strong>What could change it.</strong> If I can spread the cost of a single handoff across enough work, and the local model can pass independent checks reliably, delegation could become economical. I haven’t demonstrated that yet.</li>
      </ul>

      <h2>The question and my targets</h2>
      <p>I wanted to see how much of my day-to-day coding I could move onto hardware I already owned.</p>
      <p>The idea was fairly straightforward. Claude would handle architecture, understand the codebase and break down the work. A local open-weight model, whose trained parameters I could download and run myself, would handle smaller implementation tasks.</p>
      <p>Claude would then review the result and move on.</p>
      <p>I set two targets before evaluating the setup.</p>
      <ul>
        <li>Reduce Claude’s estimated cost per finished task by at least <strong>40%</strong>.</li>
        <li>Have the local worker pass at least <strong>four out of five tasks</strong> on its first attempt.</li>
      </ul>
      <p>I scored one run per task for each approach. This was a small engineering experiment to decide whether I should use this setup myself.</p>
      <p>For consistency, I measured cost using API-equivalent estimates from Claude Code’s usage logs throughout the experiment.</p>

      <h2>The setup</h2>
      <p>I used my MacBook Pro with 24 GB of unified memory, shared between the CPU and GPU.</p>
      <Results headings={["Component", "Configuration"]} rows={[
        ["Local model", "Qwen3-Coder-30B-A3B-Instruct"],
        ["Model size", "14.7 GB"],
        ["Quantization", "Q3_K_M, approximately 3-bit"],
        ["Context window", "8,192 tokens"],
        ["Local inference", "Ollama"],
        ["Orchestrator", "Claude Code with Sonnet 5.5"],
      ]} />
      <p>Quantization reduces the precision of a model’s stored weights so it takes up less memory. The trade-off is that it can affect accuracy. The context window limits how much information the model can work with at once.</p>
      <p>I initially connected Claude to Ollama through MCP, the Model Context Protocol, which lets an AI assistant call external tools.</p>
      <p>Later, I used Aider, a command-line coding assistant that can edit files directly. I ran the worker in a separate Git worktree, an isolated working directory for the same repository.</p>
      <p>I also used held-out tests. These are checks the worker never sees while writing its solution.</p>

      <h2>Round 1. Who writes the file?</h2>
      <p>I started with five small Python tasks.</p>
      <p>First, I asked Claude to implement them directly. Then I asked Claude to delegate the implementation to Qwen through the Ollama MCP chat tool.</p>
      <p>Both approaches passed every task.</p>
      <Results headings={["Metric", "Direct Claude", "Delegated"]} rows={[
        ["Tasks passed", "5/5", "5/5"],
        ["Claude output tokens", "5,046", "7,642"],
        ["Estimated Claude cost", "$0.266", "$0.286"],
      ]} />
      <p>Delegation increased Claude’s output tokens by 51% and its estimated cost by 7%.</p>
      <p>Looking through the conversation made the problem obvious.</p>
      <p>Qwen generated the code and returned it to Claude as text. Claude then had to reproduce that code through its own file-writing calls.</p>
      <p>I had effectively asked one model to write the solution and another to type it out again.</p>
      <p>I tried a separate local coding agent that could handle the file operations itself. It returned <code>invalid_json</code> on all five tasks.</p>
      <p>I also simulated a perfect worker that already knew the answers. Even with that enormous advantage, the estimated savings were only 29%.</p>
      <p>That was below my target before I had even accounted for the mistakes a real worker would make.</p>

      <h2>Round 2. Green tests, hidden failures</h2>
      <p>For the second round, I built a wrapper around Aider so Qwen could write directly to the filesystem.</p>
      <p>This eliminated the need for Claude to reproduce the generated code.</p>
      <p>I gave it five algorithmic tasks. One of them was an expression evaluator.</p>
      <p>The initial result looked promising. Claude’s output dropped from 6,345 tokens to 714. The local implementation passed all 10 visible tests.</p>
      <p>Then I ran the independent checks.</p>
      <p>It failed four of the 75 held-out tests.</p>
      <p>The broader results were worse.</p>
      <Results headings={["Metric", "Direct Claude", "Delegated"]} rows={[
        ["Accepted solutions", "5/5", "2/5"],
        ["Estimated Claude cost", "$0.628", "$0.555"],
        ["Qwen first-try passes", "—", "0/5"],
      ]} />
      <p>Even after Claude intervened, only two delegated solutions were accepted.</p>
      <p>The delegated approach had spent less money, but it had also delivered less working software.</p>
      <p>I needed to compare the cost of getting the same amount of work finished.</p>

      <h2 id="round-3-cost-per-finished-task">Round 3. Cost per finished task</h2>
      <p>For the third round, I moved closer to the kind of work I actually wanted to delegate.</p>
      <p>I chose five TypeScript tasks and provided reference examples. These were tasks where an existing pattern could guide the implementation.</p>
      <p>I charged both approaches for any repairs needed to pass the independent checks.</p>
      <Comparison />
      <table>
        <caption>Estimated Claude cost in cents, with output tokens below each cost. Both include repairs.</caption>
        <thead><tr><th scope="col">Task</th><th scope="col">Direct</th><th scope="col">Delegated</th><th scope="col">Qwen alone</th></tr></thead>
        <tbody>{data.tasks.map(task => (
          <tr key={task.task}><th scope="row">{task.task}</th><Metrics {...task.direct} /><Metrics {...task.delegated} /><td>{task.worker_pass ? "Pass" : "Fail"}</td></tr>
        ))}</tbody>
      </table>
      <p>Every delegated task cost more.</p>
      <p>That included generating types from JSON and implementing a CRUD endpoint, where Qwen’s initial code passed the independent checks.</p>
      <p>Across the entire round, the difference was substantial.</p>
      <Results headings={["Metric", "Direct", "Delegated", "Change"]} rows={[
        ["Estimated Claude cost", dollars(direct.cost), dollars(delegated.cost), "+48%"],
        ["Claude output tokens", tokens(direct.output), tokens(delegated.output), "+43%"],
        ["Elapsed time", Math.round(direct.wall_s) + " s", Math.round(delegated.wall_s) + " s", "3.8×"],
        ["Claude turns", direct.turns, delegated.turns, "—"],
        ["Cache-read tokens", tokens(direct.cache_read), tokens(delegated.cache_read), "+114%"],
      ]} />
      <p>The prompt cache lets Claude reuse previously processed parts of its input. Reading cached information still contributes to the estimated cost.</p>
      <p>The difference here was only a matter of cents. To put it in perspective, a straight extrapolation to 1,000 tickets with the same mix of tasks would put direct implementation at roughly <strong>$93</strong>, compared with <strong>$137</strong> for delegation.</p>
      <p>That’s an extrapolation from five tickets. It isn’t a forecast of what a larger project would cost.</p>

      <h2>Anatomy of a 13-second job</h2>
      <p>The types task is the one I find most interesting because Qwen did everything I asked of it.</p>
      <p>The local worker took 13 seconds in the original run. In the corrected run, it took 16 seconds. The entire delegated run took about 37 seconds. Claude went through nine turns and six shell calls. Implementing the task directly took five turns.</p>
      <Comparison turns />
      <p>Claude had to prepare the assignment, invoke the worker, inspect what changed and establish that the implementation was correct.</p>
      <p>All of that work has a cost.</p>
      <p>The local model could have generated the same correct answer even faster, and Claude would still have needed to perform those steps.</p>
      <p>This is where my original assumption started to fall apart. I had treated generating the code as the expensive part of the job. For a sufficiently small task, explaining and checking the job can cost more than doing it.</p>

      <h2>What this does not show</h2>
      <p>These results describe one laptop running a heavily quantized model with an 8K context window. Both the quantization and the limited context may have hurt Qwen’s accuracy.</p>
      <p>I can’t tell from this experiment how much either contributed.</p>
      <p>The tasks also changed between rounds. Going from zero first-try passes in Round 2 to two in Round 3 says nothing about whether open-weight models are improving.</p>
      <p>I didn’t test different model generations against the same workload.</p>
      <p>The cost figures have limits, too. They exclude electricity, setup time and abandoned runs. They also tell me nothing about how much of my Claude subscription allowance I would actually save.</p>

      <h2>What would make delegation pay?</h2>
      <p>The two successful first-try delegations give me a starting point.</p>
      <p>Generating types cost about 8.1 cents through the worker. The CRUD endpoint cost about 9.4 cents. Claude handled them directly for about 4.9 and 6.5 cents respectively.</p>
      <p>That suggests a working estimate of roughly 8–9 cents for a successful delegation in this setup, including Claude’s preparation and verification work.</p>
      <p>It’s an observation from two runs. I wouldn’t treat it as a fixed fee.</p>
      <p>Delegation breaks even when the cost of the handoff plus expected repairs equals the cost of having Claude do the work directly. To clear my 40% savings target, I need the following.</p>
      <p className="formula"><code>Direct Claude cost × 0.6 &gt; handoff cost + expected repair cost</code></p>
      <p>With an 8–9 cent handoff and no repairs, I’d need to delegate work that costs roughly 14–16 cents or more for Claude to complete directly.</p>
      <p>Both tasks Qwen successfully completed cost under seven cents directly.</p>
      <p>That leaves me with an interesting problem. The small tasks I feel comfortable handing to a local model may also be the ones where delegation makes the least financial sense.</p>
      <p>The next experiment I’d run is batching.</p>
      <p>Instead of asking Claude to delegate a single file, I’d have it prepare one request covering ten similar files. Both approaches would face the same independent checks.</p>
      <p>I’d turn automatic delegation back on only if repeated runs met both targets.</p>
      <ul>
        <li>Qwen passed at least four out of five batches on its first attempt.</li>
        <li>The estimated Claude cost per finished batch fell by at least 40%.</li>
      </ul>
      <p>The idea is to spread the preparation and verification work across more generated code. I haven’t tested whether it works.</p>

      <h2>What I’m doing now</h2>
      <p>I’ve turned off automatic delegation. I’ve kept the local worker so I can revisit it without rebuilding the setup.</p>
      <p>I still think there’s a practical use for a local model that can follow an existing implementation pattern and write working code on hardware I already own.</p>
      <p>What I need to establish is whether I can give it enough useful work in a single request, with enough reliability, to justify involving Claude in the handoff.</p>
      <p><strong>Qwen has already shown me it can write the code. The next experiment is whether I can make handing it the work cheaper than doing it directly.</strong></p>
      <aside>
        <h2>Appendix</h2>
        <h3>Methods</h3>
        <p>Claude helped me write the benchmark scripts and tests. I found and corrected two faulty test expectations before scoring the worker.</p>
        <p>The direct approach used Claude Code to implement the requested changes. The delegated approach used Claude Code to assign work to the local model and inspect the result.</p>
        <p>For Round 3, I included the cost of repairs on both paths so the comparison reflected finished implementations.</p>
        <p>Cost estimates came from Claude Code usage logs. Output token counts refer to Claude’s output. Qwen’s local generation was excluded from the API-equivalent dollar figures. I calculated totals before rounding individual costs for display.</p>
        <h3>Data</h3>
        <p><a href="./results.json">Round 3 results and usage data (JSON)</a> · <a href="./index.md">Full article (Markdown)</a></p>
        <h3>Correction to an earlier version</h3>
        <p>An earlier version of this article reported that delegating the types task cost 9.1 cents, an increase of 88%, and required 14 Claude turns and nine shell calls.</p>
        <p>I traced the discrepancy to a mistake in my benchmark prompt template. It supplied Claude with an invalid task file containing <code>tests: [[]]</code>. The worker’s wrapper rejected it, introducing unnecessary work into the run.</p>
        <p>The corrected run cost approximately 8.1 cents, an increase of 67%, and required nine Claude turns and six shell calls.</p>
        <p>I’ve updated the Round 3 totals and comparisons accordingly.</p>
      </aside>
    </article>
  );
}
