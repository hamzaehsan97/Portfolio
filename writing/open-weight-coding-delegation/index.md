# The state of open-weight coding task delegation on a MacBook Pro

Hamza Ehsan · December 26, 2026

Qwen took 13 seconds to turn a sample JSON payload into TypeScript types. It got them right on the first try. Yet asking Claude to delegate that job cost an estimated 9.1 cents, 88% more than the 4.8 cents it cost to have Claude write the types directly.

That was the result I kept coming back to. I understood why I’d pay more when a local model made a mistake. What was I paying for when it got everything right?

In the final round, I ran five TypeScript tasks both ways and included the repairs needed to pass the same tests. Delegating through Aider raised the estimated Claude cost from **$0.465 to $0.696** and took **3.8 times as long**. I turned automatic delegation off.

## What I wanted my laptop to do

I wanted to stretch my Claude Code allowance. My target was a 40% reduction in Claude usage with the local worker passing at least four of five tasks on its first try. Claude would design a feature, break it into tickets and review the results. A local model would write the code and tests. I’d let it work through the queue one ticket at a time while I did something else.

Before buying a GPU for a dedicated machine, I wanted to see how far I could get with the MacBook Pro I already owned. It has an Apple M6 chip and 24 GB of unified memory. The CPU, GPU and the rest of my applications all share that memory.

My first choice, Qwen 3.6 27B Coding, missed the available memory budget by about 0.2 GiB. I switched to a 14.7 GB quantized build of Qwen3-Coder-30B-A3B-Instruct (Q3_K_M). It ran through Ollama under the name `qwen-coder`. Claude Code used Sonnet 5.5.

Then I typed “Is this model working” in VS Code. Agent mode sent 35,620 tokens to a model configured for 4,096. That error made me rethink what I was asking the local model to carry around. I settled on an 8,192-token context window, one worker and small, self-contained requests.

## Round 1. Who writes the file?

I started with five small Python jobs. I asked for tests, a function, a rename across three files, a bug fix and a documentation pass with type hints. I compared Claude working directly with Claude calling Ollama through the Model Context Protocol (MCP).

Both paths passed all five tasks. The direct runs used 5,046 Claude output tokens. The delegated runs used 7,642, an increase of 51%. Estimated cost rose 7%, from $0.266 to $0.286.

The trace for the test-writing task explained why. Claude sent a prompt to Qwen. Qwen returned the code as text. Claude then had to generate a file-writing tool call containing that code. The direct run wrote 1,605 characters. The delegated run still wrote 1,595.

I tried a separate local coding agent that could edit files. It returned `invalid_json` on all five jobs, so Claude took over. A simulated worker that applied known-good solutions cut estimated cost by 29%. That gave me a reason to try a real file-writing worker, though the simulation had the considerable advantage of already knowing the answers.

## Round 2. The cheap solution that failed four tests

I had Claude Code build a Python wrapper around Aider and run the benchmarks. Claude wrote a task description and named the files the worker could touch. Aider read those files, called Qwen and wrote changes in a separate Git worktree. The wrapper ran checks, allowed one local retry and sent Claude a short summary. Claude could request a diff or take over.

I gave it an expression evaluator, a CSV parser, a cron parser, a diff utility and a rate limiter test suite. I kept a second set of checks out of the prompts so I could grade the result independently.

The evaluator looked like a win. Claude’s output dropped from 6,345 tokens to 714. The worker added 238 lines and returned a 135-character summary. All ten visible tests passed. Then four of the 75 held-out tests failed.

Across the five tasks, Qwen passed zero independently. With Claude’s interventions, two passed. Claude working directly passed all five. The delegated runs finished at $0.555 versus $0.628, but three jobs were still unfinished. I couldn’t count that as a saving.

## Round 3. What does finished work cost?

I build more forms and API endpoints than expression parsers. For the last round I used TypeScript tasks with examples to follow, and this time I charged both paths for Claude’s repairs until all five results passed. I also graded the worker’s own output separately, before Claude could fix it.

Estimated Claude cost in USD, including repairs

| Task | Direct | Delegated | Qwen alone |
|:---|---:|---:|---:|
| Types from JSON | $0.0485 | $0.0911 | Pass |
| Zod validators | $0.0800 | $0.1240 | Fail |
| CRUD endpoint | $0.0653 | $0.0936 | Pass |
| React form | $0.1932 | $0.2590 | Fail |
| Repository methods | $0.0778 | $0.1282 | Fail |
| Total | $0.4647 | $0.6959 | 2 of 5 |


Every delegated task cost more. Claude generated 21,899 output tokens with the worker versus 15,127 on its own. Elapsed time went from 106 seconds to 402. Even the CRUD endpoint, which Qwen got right, cost 43% more to delegate.

## Why a 13-second job took 34 seconds

I went back to the TypeScript types. The local worker had done its part in 13 seconds. The whole job took 34. Claude inspected the sample, wrote the task file, corrected its format, invoked the wrapper, accepted the patch, read the generated file and ran the compiler. The trace showed nine shell calls and 14 Claude turns for 64 lines of additions.

I’d solved the problem of Claude retyping Qwen’s work. I’d also given Claude a second job managing the handoff. Across the five tasks, the number of turns rose from 44 to 72. Tokens read from Claude’s prompt cache more than doubled, from 482,635 to 1,076,796.

## What I’d keep

I kept the worker and disabled automatic delegation. I can still ask Qwen directly when I want to run something locally. For everyday feature work, I let Claude finish the task.

The experiment I’d run next is one request for a batch of similar files. If a single handoff produces ten useful outputs, the cost of preparing the task gets spread across all ten. I’d judge it by the cost and time to get the entire batch through independent checks.

That’s the number I’d want before spending money on another machine. A faster GPU might shorten Qwen’s 13 seconds. It wouldn’t fix the malformed task file.

## How to read the numbers

I ran each comparison once per task on one laptop. In the JSON, input and output count Claude tokens, cache_create and cache_read count cache tokens, wall_s measures elapsed seconds and cost is in US dollars. The costs are API-equivalent estimates from Claude Code’s usage logs. They exclude electricity, setup, benchmark development and abandoned runs. They don’t measure a change in my subscription bill. Cache warmth, retries and task selection matter, especially with samples this small.

In round two I corrected two faulty test expectations, rechecked the CSV result and reran the direct diff task. I also capped local output at 4,096 tokens after a timeout and used the rerun for the rate limiter. The round-three data below includes repairs. A worker pass means its own output passed independent checks before Claude intervened.

[Round 3 data (JSON)](./results.json) · [Article (Markdown)](./index.md) · [Aider scripting](https://aider.chat/docs/scripting.html) · [Ollama configuration](https://aider.chat/docs/llms/ollama.html)
