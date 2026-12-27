# The state of open-weight coding task delegation on a MacBook Pro

Hamza Ehsan · December 26, 2026

Qwen took 13 seconds to turn a sample JSON payload into TypeScript types. It got them right on the first try. Delegating that job still cost an estimated 88% more in Claude usage. The full run came to 9.1 cents, compared with 4.8 cents when Claude wrote the types directly.

That was the result I kept coming back to. I understood why I’d pay more when a local model made a mistake. What was I paying for when it got everything right?

I ran three rounds on one laptop, with one scored run per task and workflow. My measure of savings was **Claude’s estimated API cost per finished task**, including repairs. That gave me a common yardstick. It doesn’t tell me how much longer my subscription allowance would last.

In the final round, both workflows finished all five TypeScript tasks. Delegation cost **50% more** and took **3.8 times as long**. Even a perfect first draft had a cost. Claude still had to prepare the job, collect the changes and check the result.

## What I wanted my laptop to do

I wanted to stretch my Claude Code allowance. My target was a 40% reduction in estimated cost per finished task with the local worker passing at least four of five tasks on its first try. Claude would design a feature, break it into tickets and review the results. A local model would write the code and tests. I’d let it work through the queue one ticket at a time while I did something else.

Before buying a GPU for a dedicated machine, I wanted to see how far I could get with the MacBook Pro I already owned. It has an Apple M6 chip and 24 GB of unified memory. The CPU, GPU and the rest of my applications all share that memory.

My first choice, Qwen 3.6 27B Coding, missed the available memory budget by about 0.2 GiB. I switched to a 14.7 GB build of Qwen3-Coder-30B-A3B-Instruct. It uses Q3_K_M, a roughly 3-bit form of quantization that compresses model weights to save memory at a possible cost in accuracy. It ran through Ollama under the name `qwen-coder`. Claude Code used Sonnet 5.5.

When I typed “Is this model working” in VS Code, I expected a one-word answer. Agent mode sent 35,620 tokens to a model configured for 4,096. That error made me rethink what I was asking the local model to carry around. I gave the local worker a context window of 8,192 tokens, the space it had to fit both a request and an answer. I ran one job at a time.

## Round 1. Who writes the file?

I used Claude Code to write the benchmark scripts and tests. I started with five small Python jobs. I asked for tests, a function, a rename across three files, a bug fix and a documentation pass with type hints. I compared Claude working directly with Claude calling Ollama through the Model Context Protocol (MCP).

Both paths passed all five tasks. The direct runs used 5,046 Claude output tokens. The delegated runs used 7,642, an increase of 51%. Estimated cost rose 7%, from $0.266 to $0.286.

The trace for the test-writing task explained why. Claude sent a prompt to Qwen. Qwen returned the code as text. Claude then had to generate a file-writing tool call containing that code. The direct run wrote 1,605 characters. The delegated run still wrote 1,595.

I tried a separate local coding agent that could edit files. It returned `invalid_json` on all five jobs, so Claude took over. A simulated worker that applied known-good solutions cut estimated cost by 29%. That gave me a reason to try a real file-writing worker, though the simulation had the considerable advantage of already knowing the answers.

## Round 2. The cheap solution that failed four tests

I had Claude Code build a Python wrapper around Aider, a command-line coding assistant that can edit files directly. Claude wrote a task description and named the files the worker could touch. Aider read those files, called Qwen and wrote changes in a Git worktree, a separate checkout where the worker could make changes without disturbing my files. The wrapper ran checks, allowed one local retry and sent Claude a short summary. Claude could request a diff or take over.

I gave it an expression evaluator, a CSV parser, a cron parser, a diff utility and a rate limiter test suite. I also ran held-out tests. These were checks that neither model saw while writing its initial solution.

The evaluator looked like a win. Claude’s output dropped from 6,345 tokens to 714. In the scored run the worker added 238 lines and returned a 135-character summary. All ten visible tests passed. Then four of the 75 held-out tests failed.

Across the five tasks, Qwen passed zero independently. With Claude’s interventions, two passed. Claude working directly passed all five. The delegated runs finished at $0.555 versus $0.628, but three jobs were still unfinished. I couldn’t count that as a saving.

## Round 3. What does finished work cost?

I build more forms and API endpoints than expression parsers. For the last round I used TypeScript tasks with examples to follow, and this time I charged both paths for Claude’s repairs until all five results passed. I also graded the worker’s own output separately, before Claude could fix it.

Claude cost (USD) and output tokens per task, including repairs

| Task | Direct | Delegated | Qwen alone |
|:---|---:|---:|---:|
| Types from JSON | $0.0485 / 1,089 | $0.0911 / 2,546 | Pass |
| Zod validators | $0.0800 / 3,360 | $0.1240 / 4,145 | Fail |
| CRUD endpoint | $0.0653 / 1,792 | $0.0936 / 2,882 | Pass |
| React form | $0.1932 / 6,290 | $0.2590 / 9,746 | Fail |
| Repository methods | $0.0778 / 2,596 | $0.1282 / 2,580 | Fail |
| Total | $0.4647 / 15,127 | $0.6959 / 21,899 | 2 of 5 |


Claude generated 15,127 output tokens on its own and 21,899 with the worker. The five tasks took 106 seconds directly and 402 seconds with delegation. The extra cost was just 23 cents. At the same mix and rates, 1,000 tickets would cost about **$93 directly or $139 delegated**. That’s a straight extrapolation from five tickets.

## Why a 13-second job took 34 seconds

I went back to the order types. Claude had to tell the worker which tests to run. There were none to list, so the task file needed an empty array, `[]`. Claude sent `[[]]`. The worker treated the inner array as a file path and rejected the request before Qwen got a turn.

The trace also showed three shell commands blocked by permission checks. Claude eventually fixed the file, ran the worker, accepted its patch, read the 64 lines it had just added and ran the compiler. The local worker took 13 of those 34 seconds. Qwen needed one try. Claude needed 14 turns, compared with five when it wrote the types itself.

Claude tool calls for the types task (including blocked attempts)

| Activity | Direct | Delegated |
|:---|---:|---:|
| Read task and inputs | 2 | 3 |
| Prepare and correct the handoff | 0 | 5 |
| Write code or run and accept the worker | 1 | 3 |
| Inspect and verify the result | 1 | 2 |

Across all five jobs, Claude went from 44 turns to 72. Its prompt cache lets it reuse earlier parts of a conversation at a reduced price. Those repeated reads still count. They more than doubled, from 482,635 tokens to 1,076,796.

## What these runs can tell me

These results describe one compressed model with an 8K context window. I didn’t hold the tasks constant and change the quantization or the context length. Either could have affected correctness. The move from zero passes in round two to two passes in round three tells me nothing about model improvement because I changed the tasks.

While reviewing the benchmark, Claude and I caught two faulty test expectations. We corrected the CSV delimiter tie rule and a contradictory assertion in the diff test, rechecked the CSV solution and reran the direct diff task before scoring the worker. After a timeout I capped local output at 4,096 tokens and counted the rate limiter rerun. A preliminary check of the evaluator added 236 lines. The scored run added 238.

The estimates come from Claude Code’s usage logs. They exclude electricity, setup, benchmark development and abandoned runs. Cache warmth and retries can move a single result. The JSON reports Claude input, output and cache tokens, elapsed seconds, estimated USD cost and independent test outcomes.

[Round 3 data (JSON)](./results.json) · [Article (Markdown)](./index.md) · [Aider scripting](https://aider.chat/docs/scripting.html) · [Ollama configuration](https://aider.chat/docs/llms/ollama.html)

## When I’d turn delegation back on

There’s a reason I’m still interested in open weights. On SWE-bench Verified, a benchmark built from real software issues, [Qwen’s team reports](https://huggingface.co/Qwen/Qwen3.6-27B#benchmark-results) scores of 75.0 for Qwen3.5-27B and 77.2 for Qwen3.6-27B. That’s progress on their test, with their tools and a 200K context window. For me, better code generation solves only half the problem. Even if Qwen gets every answer right, someone still has to hand it the work.

The two first-try successes give me a starting point. Claude spent an estimated 9.1 cents delegating the types and 9.4 cents delegating the API endpoint. Both passed independently, though Claude still edited the endpoint. Those are two complete runs, including task preparation and verification. I can’t infer a fixed fee from them.

If the next handoff costs about 9 cents, the break-even point for doing the job directly is **9 cents plus expected repairs**. For my 40% savings target, a 9-cent run needs to replace at least 15 cents of direct work, even with zero repairs. Both successful tasks cost less than 7 cents to do directly.

I’ve left automatic delegation off. My next test would be one request for ten similar files, with the same independent checks on both paths. I’d switch it back on for that kind of work if Qwen passes at least four of five batches on the first try and the cost per finished batch falls by 40% across repeated runs.

Qwen already wrote the order types correctly in 13 seconds. I’m betting the better use of that worker is to pay for one handoff and get ten useful files back.
