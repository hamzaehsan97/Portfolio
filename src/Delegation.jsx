import data from "./delegation.json";

export const articlePath = "/writing/open-weight-coding-delegation/";
export const article = {
  title: data.title,
  description: "I gave Claude Code five TypeScript tasks, then repeated them with Qwen and Aider on a 24 GB M6 MacBook Pro. Delegation cost 50% more and took 3.8 times as long.",
  date: data.date,
  benchmark: data,
};

const usd = value => "$" + value.toFixed(4);
const total = key => usd(data.tasks.reduce((sum, task) => sum + task[key].cost, 0));

export default function Delegation() {
  return (
    <article className="prose delegation">
      <a href={import.meta.env.BASE_URL + "writing/"}>← All writing</a>
      <header>
        <h1>{article.title}</h1>
        <p className="byline">{data.author} · <time dateTime={data.date}>December 26, 2026</time></p>
      </header>

      <p className="lead">Qwen took 13 seconds to turn a sample JSON payload into TypeScript types. It got them right on the first try. Yet asking Claude to delegate that job cost an estimated 9.1 cents, 88% more than the 4.8 cents it cost to have Claude write the types directly.</p>
      <p>That was the result I kept coming back to. I understood why I’d pay more when a local model made a mistake. What was I paying for when it got everything right?</p>
      <p>In the final round, I ran five TypeScript tasks both ways and included the repairs needed to pass the same tests. Delegating through Aider raised the estimated Claude cost from <strong>$0.465 to $0.696</strong> and took <strong>3.8 times as long</strong>. I turned automatic delegation off.</p>

      <h2>What I wanted my laptop to do</h2>
      <p>I wanted to stretch my Claude Code allowance. My target was a 40% reduction in Claude usage with the local worker passing at least four of five tasks on its first try. Claude would design a feature, break it into tickets and review the results. A local model would write the code and tests. I’d let it work through the queue one ticket at a time while I did something else.</p>
      <p>Before buying a GPU for a dedicated machine, I wanted to see how far I could get with the MacBook Pro I already owned. It has an Apple M6 chip and 24 GB of unified memory. The CPU, GPU and the rest of my applications all share that memory.</p>
      <p>My first choice, Qwen 3.6 27B Coding, missed the available memory budget by about 0.2 GiB. I switched to a 14.7 GB quantized build of Qwen3-Coder-30B-A3B-Instruct (Q3_K_M). It ran through Ollama under the name <code>qwen-coder</code>. Claude Code used Sonnet 5.5.</p>
      <p>Then I typed “Is this model working” in VS Code. Agent mode sent 35,620 tokens to a model configured for 4,096. That error made me rethink what I was asking the local model to carry around. I settled on an 8,192-token context window, one worker and small, self-contained requests.</p>

      <h2>Round 1. Who writes the file?</h2>
      <p>I started with five small Python jobs. I asked for tests, a function, a rename across three files, a bug fix and a documentation pass with type hints. I compared Claude working directly with Claude calling Ollama through the Model Context Protocol (MCP).</p>
      <p>Both paths passed all five tasks. The direct runs used 5,046 Claude output tokens. The delegated runs used 7,642, an increase of 51%. Estimated cost rose 7%, from $0.266 to $0.286.</p>
      <p>The trace for the test-writing task explained why. Claude sent a prompt to Qwen. Qwen returned the code as text. Claude then had to generate a file-writing tool call containing that code. The direct run wrote 1,605 characters. The delegated run still wrote 1,595.</p>
      <p>I tried a separate local coding agent that could edit files. It returned <code>invalid_json</code> on all five jobs, so Claude took over. A simulated worker that applied known-good solutions cut estimated cost by 29%. That gave me a reason to try a real file-writing worker, though the simulation had the considerable advantage of already knowing the answers.</p>

      <h2>Round 2. The cheap solution that failed four tests</h2>
      <p>I had Claude Code build a Python wrapper around Aider and run the benchmarks. Claude wrote a task description and named the files the worker could touch. Aider read those files, called Qwen and wrote changes in a separate Git worktree. The wrapper ran checks, allowed one local retry and sent Claude a short summary. Claude could request a diff or take over.</p>
      <p>I gave it an expression evaluator, a CSV parser, a cron parser, a diff utility and a rate limiter test suite. I kept a second set of checks out of the prompts so I could grade the result independently.</p>
      <p>The evaluator looked like a win. Claude’s output dropped from 6,345 tokens to 714. The worker added 238 lines and returned a 135-character summary. All ten visible tests passed. Then four of the 75 held-out tests failed.</p>
      <p>Across the five tasks, Qwen passed zero independently. With Claude’s interventions, two passed. Claude working directly passed all five. The delegated runs finished at $0.555 versus $0.628, but three jobs were still unfinished. I couldn’t count that as a saving.</p>

      <h2>Round 3. What does finished work cost?</h2>
      <p>I build more forms and API endpoints than expression parsers. For the last round I used TypeScript tasks with examples to follow, and this time I charged both paths for Claude’s repairs until all five results passed. I also graded the worker’s own output separately, before Claude could fix it.</p>
      <table>
        <caption>Estimated Claude cost in USD, including repairs</caption>
        <thead><tr><th scope="col">Task</th><th scope="col">Direct</th><th scope="col">Delegated</th><th scope="col">Qwen alone</th></tr></thead>
        <tbody>{data.tasks.map(task => (
          <tr key={task.task}><th scope="row">{task.task}</th><td>{usd(task.direct.cost)}</td><td>{usd(task.delegated.cost)}</td><td>{task.worker_pass ? "Pass" : "Fail"}</td></tr>
        ))}</tbody>
        <tfoot><tr><th scope="row">Total</th><td>{total("direct")}</td><td>{total("delegated")}</td><td>2 of 5</td></tr></tfoot>
      </table>
      <p>Every delegated task cost more. Claude generated 21,899 output tokens with the worker versus 15,127 on its own. Elapsed time went from 106 seconds to 402. Even the CRUD endpoint, which Qwen got right, cost 43% more to delegate.</p>

      <h2>Why a 13-second job took 34 seconds</h2>
      <p>I went back to the TypeScript types. The local worker had done its part in 13 seconds. The whole job took 34. Claude inspected the sample, wrote the task file, corrected its format, invoked the wrapper, accepted the patch, read the generated file and ran the compiler. The trace showed nine shell calls and 14 Claude turns for 64 lines of additions.</p>
      <p>I’d solved the problem of Claude retyping Qwen’s work. I’d also given Claude a second job managing the handoff. Across the five tasks, the number of turns rose from 44 to 72. Tokens read from Claude’s prompt cache more than doubled, from 482,635 to 1,076,796.</p>

      <h2>What I’d keep</h2>
      <p>I kept the worker and disabled automatic delegation. I can still ask Qwen directly when I want to run something locally. For everyday feature work, I let Claude finish the task.</p>
      <p>The experiment I’d run next is one request for a batch of similar files. If a single handoff produces ten useful outputs, the cost of preparing the task gets spread across all ten. I’d judge it by the cost and time to get the entire batch through independent checks.</p>
      <p>That’s the number I’d want before spending money on another machine. A faster GPU might shorten Qwen’s 13 seconds. It wouldn’t fix the malformed task file.</p>

      <aside>
        <h2>How to read the numbers</h2>
        <p>I ran each comparison once per task on one laptop. In the JSON, input and output count Claude tokens, cache_create and cache_read count cache tokens, wall_s measures elapsed seconds and cost is in US dollars. The costs are API-equivalent estimates from Claude Code’s usage logs. They exclude electricity, setup, benchmark development and abandoned runs. They don’t measure a change in my subscription bill. Cache warmth, retries and task selection matter, especially with samples this small.</p>
        <p>In round two I corrected two faulty test expectations, rechecked the CSV result and reran the direct diff task. I also capped local output at 4,096 tokens after a timeout and used the rerun for the rate limiter. The round-three data below includes repairs. A worker pass means its own output passed independent checks before Claude intervened.</p>
        <p><a href="./results.json">Round 3 data (JSON)</a> · <a href="./index.md">Article (Markdown)</a> · <a href="https://aider.chat/docs/scripting.html">Aider scripting</a> · <a href="https://aider.chat/docs/llms/ollama.html">Ollama configuration</a></p>
      </aside>
    </article>
  );
}
