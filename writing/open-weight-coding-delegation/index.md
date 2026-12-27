# Open-weight models can write the code. The handoff is what costs money.

Testing a local Qwen model as a Claude Code helper on a MacBook Pro

Hamza Ehsan · December 26, 2026

Qwen wrote the correct TypeScript types in 13 seconds on my laptop. Every independent check passed. Claude didn’t have to fix a single line.

I corrected a mistake in my benchmark and reran the task. Qwen got it right again. Delegating that task still cost me **67% more** than asking Claude to write the code itself.

I spent three rounds of experiments trying to understand why. I started out wondering whether a local model was good enough to take work off Claude’s plate. I ended up spending most of my time looking at what Claude did before and after the local model ran.

Even when Qwen got the code right, the cost of preparing, handing off and verifying the work was enough to wipe out the savings.

## TL;DR

- **The result.** Across five TypeScript tasks, delegation cost 48% more and took 3.8 times as long. Qwen passed two of five tasks on its first attempt.
- **The reason.** Claude still had to describe the work, invoke the worker, inspect the result and make repairs when necessary. Even the two successful delegations were more expensive than direct implementation.
- **What could change it.** If I can spread the cost of a single handoff across enough work, and the local model can pass independent checks reliably, delegation could become economical. I haven’t demonstrated that yet.

## The question and my targets

I wanted to see how much of my day-to-day coding I could move onto hardware I already owned.

The idea was fairly straightforward. Claude would handle architecture, understand the codebase and break down the work. A local open-weight model, whose trained parameters I could download and run myself, would handle smaller implementation tasks.

Claude would then review the result and move on.

I set two targets before evaluating the setup.

- Reduce Claude’s estimated cost per finished task by at least **40%**.
- Have the local worker pass at least **four out of five tasks** on its first attempt.

I scored one run per task for each approach. This was a small engineering experiment to decide whether I should use this setup myself.

For consistency, I measured cost using API-equivalent estimates from Claude Code’s usage logs throughout the experiment.

## The setup

I used my MacBook Pro with 24 GB of unified memory, shared between the CPU and GPU.

| Component | Configuration |
|:---|---:|
| Local model | Qwen3-Coder-30B-A3B-Instruct |
| Model size | 14.7 GB |
| Quantization | Q3_K_M, approximately 3-bit |
| Context window | 8,192 tokens |
| Local inference | Ollama |
| Orchestrator | Claude Code with Sonnet 5.5 |


Quantization reduces the precision of a model’s stored weights so it takes up less memory. The trade-off is that it can affect accuracy. The context window limits how much information the model can work with at once.

I initially connected Claude to Ollama through MCP, the Model Context Protocol, which lets an AI assistant call external tools.

Later, I used Aider, a command-line coding assistant that can edit files directly. I ran the worker in a separate Git worktree, an isolated working directory for the same repository.

I also used held-out tests. These are checks the worker never sees while writing its solution.

## Round 1. Who writes the file?

I started with five small Python tasks.

First, I asked Claude to implement them directly. Then I asked Claude to delegate the implementation to Qwen through the Ollama MCP chat tool.

Both approaches passed every task.

| Metric | Direct Claude | Delegated |
|:---|---:|---:|
| Tasks passed | 5/5 | 5/5 |
| Claude output tokens | 5,046 | 7,642 |
| Estimated Claude cost | $0.266 | $0.286 |


Delegation increased Claude’s output tokens by 51% and its estimated cost by 7%.

Looking through the conversation made the problem obvious.

Qwen generated the code and returned it to Claude as text. Claude then had to reproduce that code through its own file-writing calls.

I had effectively asked one model to write the solution and another to type it out again.

I tried a separate local coding agent that could handle the file operations itself. It returned `invalid_json` on all five tasks.

I also simulated a perfect worker that already knew the answers. Even with that enormous advantage, the estimated savings were only 29%.

That was below my target before I had even accounted for the mistakes a real worker would make.

## Round 2. Green tests, hidden failures

For the second round, I built a wrapper around Aider so Qwen could write directly to the filesystem.

This eliminated the need for Claude to reproduce the generated code.

I gave it five algorithmic tasks. One of them was an expression evaluator.

The initial result looked promising. Claude’s output dropped from 6,345 tokens to 714. The local implementation passed all 10 visible tests.

Then I ran the independent checks.

It failed four of the 75 held-out tests.

The broader results were worse.

| Metric | Direct Claude | Delegated |
|:---|---:|---:|
| Accepted solutions | 5/5 | 2/5 |
| Estimated Claude cost | $0.628 | $0.555 |
| Qwen first-try passes | — | 0/5 |


Even after Claude intervened, only two delegated solutions were accepted.

The delegated approach had spent less money, but it had also delivered less working software.

I needed to compare the cost of getting the same amount of work finished.

## Round 3. Cost per finished task

For the third round, I moved closer to the kind of work I actually wanted to delegate.

I chose five TypeScript tasks and provided reference examples. These were tasks where an existing pattern could guide the implementation.

I charged both approaches for any repairs needed to pass the independent checks.

Estimated Claude cost in cents, with output tokens below each cost. Both include repairs.

| Task | Direct | Delegated | Qwen alone |
|:---|---:|---:|---:|
| Types from JSON | 4.85¢ / 1,089 | 8.09¢ / 2,312 | Pass |
| Zod validators | 8.00¢ / 3,360 | 12.40¢ / 4,145 | Fail |
| CRUD endpoint | 6.53¢ / 1,792 | 9.36¢ / 2,882 | Pass |
| React form | 19.32¢ / 6,290 | 25.90¢ / 9,746 | Fail |
| Repository methods | 7.78¢ / 2,596 | 12.82¢ / 2,580 | Fail |


Every delegated task cost more.

That included generating types from JSON and implementing a CRUD endpoint, where Qwen’s initial code passed the independent checks.

Across the entire round, the difference was substantial.

| Metric | Direct | Delegated | Change |
|:---|---:|---:|---:|
| Estimated Claude cost | $0.4647 | $0.6858 | +48% |
| Claude output tokens | 15,127 | 21,665 | +43% |
| Elapsed time | 106 s | 404 s | 3.8× |
| Claude turns | 44 | 67 | — |
| Cache-read tokens | 482,635 | 1,031,371 | +114% |


The prompt cache lets Claude reuse previously processed parts of its input. Reading cached information still contributes to the estimated cost.

The difference here was only a matter of cents. To put it in perspective, a straight extrapolation to 1,000 tickets with the same mix of tasks would put direct implementation at roughly **$93**, compared with **$137** for delegation.

That’s an extrapolation from five tickets. It isn’t a forecast of what a larger project would cost.

## Anatomy of a 13-second job

The types task is the one I find most interesting because Qwen did everything I asked of it.

The local worker took 13 seconds in the original run. In the corrected run, it took 16 seconds. The entire delegated run took about 37 seconds. Claude went through nine turns and six shell calls. Implementing the task directly took five turns.

Where Claude’s turns went on the types task

| Activity | Direct | Delegated |
|:---|---:|---:|
| Read the task and inputs | 2 | 3 |
| Prepare the handoff | 0 | 2 |
| Write code or invoke the worker | 1 | 2 |
| Check the result and accept any patch | 1 | 1 |
| Report the result | 1 | 1 |

Claude had to prepare the assignment, invoke the worker, inspect what changed and establish that the implementation was correct.

All of that work has a cost.

The local model could have generated the same correct answer even faster, and Claude would still have needed to perform those steps.

This is where my original assumption started to fall apart. I had treated generating the code as the expensive part of the job. For a sufficiently small task, explaining and checking the job can cost more than doing it.

## What this does not show

These results describe one laptop running a heavily quantized model with an 8K context window. Both the quantization and the limited context may have hurt Qwen’s accuracy.

I can’t tell from this experiment how much either contributed.

The tasks also changed between rounds. Going from zero first-try passes in Round 2 to two in Round 3 says nothing about whether open-weight models are improving.

I didn’t test different model generations against the same workload.

The cost figures have limits, too. They exclude electricity, setup time and abandoned runs. They also tell me nothing about how much of my Claude subscription allowance I would actually save.

## What would make delegation pay?

The two successful first-try delegations give me a starting point.

Generating types cost about 8.1 cents through the worker. The CRUD endpoint cost about 9.4 cents. Claude handled them directly for about 4.9 and 6.5 cents respectively.

That suggests a working estimate of roughly 8–9 cents for a successful delegation in this setup, including Claude’s preparation and verification work.

It’s an observation from two runs. I wouldn’t treat it as a fixed fee.

Delegation breaks even when the cost of the handoff plus expected repairs equals the cost of having Claude do the work directly. To clear my 40% savings target, I need the following.

`Direct Claude cost × 0.6 > handoff cost + expected repair cost`

With an 8–9 cent handoff and no repairs, I’d need to delegate work that costs roughly 14–16 cents or more for Claude to complete directly.

Both tasks Qwen successfully completed cost under seven cents directly.

That leaves me with an interesting problem. The small tasks I feel comfortable handing to a local model may also be the ones where delegation makes the least financial sense.

The next experiment I’d run is batching.

Instead of asking Claude to delegate a single file, I’d have it prepare one request covering ten similar files. Both approaches would face the same independent checks.

I’d turn automatic delegation back on only if repeated runs met both targets.

- Qwen passed at least four out of five batches on its first attempt.
- The estimated Claude cost per finished batch fell by at least 40%.

The idea is to spread the preparation and verification work across more generated code. I haven’t tested whether it works.

## What I’m doing now

I’ve turned off automatic delegation. I’ve kept the local worker so I can revisit it without rebuilding the setup.

I still think there’s a practical use for a local model that can follow an existing implementation pattern and write working code on hardware I already own.

What I need to establish is whether I can give it enough useful work in a single request, with enough reliability, to justify involving Claude in the handoff.

**Qwen has already shown me it can write the code. The next experiment is whether I can make handing it the work cheaper than doing it directly.**

## Appendix

### Methods

Claude helped me write the benchmark scripts and tests. I found and corrected two faulty test expectations before scoring the worker.

The direct approach used Claude Code to implement the requested changes. The delegated approach used Claude Code to assign work to the local model and inspect the result.

For Round 3, I included the cost of repairs on both paths so the comparison reflected finished implementations.

Cost estimates came from Claude Code usage logs. Output token counts refer to Claude’s output. Qwen’s local generation was excluded from the API-equivalent dollar figures. I calculated totals before rounding individual costs for display.

### Data

[Round 3 results and usage data (JSON)](./results.json) · [Full article (Markdown)](./index.md)

### Correction to an earlier version

An earlier version of this article reported that delegating the types task cost 9.1 cents, an increase of 88%, and required 14 Claude turns and nine shell calls.

I traced the discrepancy to a mistake in my benchmark prompt template. It supplied Claude with an invalid task file containing `tests: [[]]`. The worker’s wrapper rejected it, introducing unnecessary work into the run.

The corrected run cost approximately 8.1 cents, an increase of 67%, and required nine Claude turns and six shell calls.

I’ve updated the Round 3 totals and comparisons accordingly.
