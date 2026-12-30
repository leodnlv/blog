---
layout: ../../layouts/MarkdownPostLayout.astro
title: "From Reactive to Autonomous Agents"
pubDate: "2026-12-30"
tags: ["software", "ai"]
description: "Your coding agent can do a lot, but only when you ask. What would it take for it to start on its own?"
---

If you use a coding agent, you probably propose changes to it all day. Fix this form. Add a test. Update the dependencies. Review this code.

Now flip it: how often does the agent propose changes to you? "Here's an issue, and here's the fix." "This module had no tests, see the PR."

Imagine starting your morning with a few small pull requests that nobody asked for: missing tests, a corrected page of documentation, a patched dependency, a fix for an error that showed up in production overnight. You read them, merge some, reject others, and get on with your day.

The model you already use may well be capable of all that work. What's missing is everything around it that would let it start without you. This article covers what separates the two kinds of agent, and how to move from one to the other without handing over the keys on day one.

---

## Part 1: The difference

### Reactive: you start the work

A reactive agent waits. You notice a problem, decide it's worth solving, describe it, and the agent gets to work. When it's done, it waits again.

This has little to do with how capable the agent is. You can hand it a large task, and it may spend an hour planning, editing files, running tests and fixing its own mistakes. That's a lot of independence within the task, but the task still came from you. If you go on holiday for two weeks, nothing happens for two weeks.

So the limit on a reactive agent is your attention. It can only work on problems you noticed and had time to write down.

### Autonomous: the agent starts the work

An autonomous agent has a standing responsibility instead of a task. "Fix the null check in the checkout form" is a task. "Keep test coverage of the payment code healthy" is a responsibility. The agent wakes up, looks at the current state of things, decides what's worth doing, does it, and reports back.

| | Reactive | Autonomous |
| --- | --- | --- |
| **Who starts** | You, with a prompt | A schedule or an event |
| **What it's given** | A task | A responsibility and its limits |
| **Who finds the problem** | You | The agent |
| **What it remembers** | The current session | What happened in earlier runs |
| **Your role** | Asking, then supervising | Setting direction, then reviewing |
| **What limits it** | How much you can ask for | How much you can review |

Autonomous doesn't mean unsupervised. An agent that finds its own work but can't merge anything is still autonomous. Initiative and authority are separate settings, and most of the transition consists of raising the first while being careful with the second.

### The parts you need

A reactive agent is a **model** plus a **harness**: the reasoning engine, and the software that lets it read files, run commands and act on the results.

An autonomous agent needs the same two things, but the harness has to cover jobs that you've been doing without noticing:

- **Perception**: reading the environment. Code, open pull requests, issues, error reports, CI results. In a reactive setup, you look at these and paste in what matters.
- **Memory**: short-term for the current run, long-term across runs. In a reactive setup, you're the one who remembers that this idea was already rejected in March.
- **Planning and reflection**: choosing what to do next, then judging whether it worked. In a reactive setup, you pick the task and decide when it's finished.
- **Action space**: the tools it can use to change its environment, such as git, a CLI or an API. In a reactive setup, you're there to approve anything risky.

Similar parts appear in [Generative Agents](https://arxiv.org/abs/2304.03442), a 2023 paper in which simulated characters live in a small virtual town. They observe, store memories, reflect on them and make plans, and from that they organize their days without a user prompting every step. A codebase is a less charming place to live, but the structure carries over.

### A cron job isn't enough

The tempting shortcut is to put your favourite prompt on a schedule and call it autonomy. It does remove you as the trigger, but look at what happens next.

On Monday the agent reports that a function lacks input validation. On Tuesday it reports it again, worded differently. On Wednesday you reject the fix because the caller already validates. On Thursday it opens the same fix.

The schedule gave it a way to start. It still has no idea what it did yesterday or what you thought of it. A scheduled prompt becomes an autonomous agent once the result of one run changes what the next one does.

---

## Part 2: The transition

You can get there in steps, and each step is useful even if you stop at it. The examples are about a codebase, but the order works for other kinds of work too.

### Step 1: Write down what you keep repeating

An unattended agent can't ask you what you meant. Everything you normally correct mid-session has to be written down beforehand: conventions, how to run the tests, which directories are generated, which odd-looking code is odd on purpose.

Put it in the instructions file your agent loads in every session. A good source is your own chat history: any correction you've made twice belongs in there.

Then check that the agent can verify its own work. If the tests are flaky, or the project only builds on your laptop after a manual step, fix that first. While you're watching, a broken check is an annoyance. When nobody is watching, the agent has no reliable way to tell a fix from a new bug.

### Step 2: Give it one narrow responsibility

"Improve the codebase" is a bad first job. It has no boundaries and no definition of done, so you'll get a pile of opinions about naming.

Pick something narrow, where a wrong answer is cheap and a right one is easy to recognize. Compare:

```text
Look for problems in the code and suggest improvements.
```

```text
You look after input validation in the HTTP handlers under src/api.

Each run:
1. Pick one handler that isn't listed under "Already reported".
2. Check whether any user input reaches the database or the file
   system without validation.
3. Report at most one finding: the file, the line, how it could be
   triggered, and a suggested fix.

If you find nothing, say which handler you checked and stop.
Do not report style, naming or performance issues.
```

The second one says what to look at, how much to do, what to ignore, and that finding nothing is a fine result. Don't skip that last part. An agent told to find a problem will usually find one, whether or not it exists.

### Step 3: Let it look, but not touch

Start with an agent that only reads. It finds problems and writes them down, and you decide which ones are real.

This can be very small. Here's a script that runs [Claude Code](https://code.claude.com/docs/en/headless) in non-interactive mode, though any agent with a command-line mode will do:

```bash
#!/usr/bin/env bash
set -euo pipefail

state="$HOME/agents/validation"
mkdir -p "$state"
touch "$state/findings.md"

mkdir "$state/lock" 2>/dev/null || exit 0
trap 'rmdir "$state/lock"' EXIT

cd "$HOME/code/my-app"
git pull --ff-only --quiet

report=$(
  {
    cat "$state/instructions.md"
    printf '\n## Already reported\n\n'
    cat "$state/findings.md"
  } | claude -p --strict-mcp-config --tools "Read,Grep,Glob"
)

printf '\n%s\n' "$report" >> "$state/findings.md"
```

Run it from a scheduler once a day. The instructions are the ones from Step 2. The agent gets tools for reading and searching, and nothing that edits files or runs commands. The lock stops two runs from overlapping, and earlier findings go into the next prompt, which is a crude form of memory.

Use a separate checkout, so the agent isn't reading your half-finished work.

Now read what it produces for a week or two. If most findings are noise, tighten the instructions. An agent whose findings you wouldn't act on isn't ready to act on them itself.

### Step 4: Remember decisions, not just findings

The file above records what the agent said. The more useful half is what you said back.

When you reject a finding, record it with the reason: "Not a problem, the gateway validates this header." Feed that back into later runs. Without it you'll be rejecting the same idea forever, and at some point you'll stop reading the reports.

Two kinds of memory are worth keeping apart:

- **Durable facts**, such as rejected ideas and their reasons. Keep these until they stop being true, and prune them by hand.
- **A log of recent runs**, such as which areas were checked and when. Summarize it or drop old entries, otherwise it grows until it crowds out the actual instructions.

A task tracker works well as the shared part of this memory. Findings come in as proposals, you accept or close them, and the agent sees the status of each one on its next run.

### Step 5: Let it act where you can undo it

Once you accept most of its findings, let an agent implement the ones you've approved. The safest format is one you already have: a branch and a pull request. Nothing reaches users until someone merges it, and rejecting it costs a click.

A few rules keep this manageable:

- **Isolate every run.** Give it a fresh worktree or container, so a failed attempt leaves nothing behind.
- **One problem per pull request.** Small changes get reviewed. A 40-file cleanup sits open until it conflicts with everything.
- **Split finding from fixing.** Use one agent to report and another to implement, with your approval in between. Each needs fewer permissions, and you get to say no before any code is written.
- **Keep bookkeeping in ordinary code.** Claiming a task, creating a branch, opening the pull request and counting retries don't need a model. A script does them the same way every time, and if the agent crashes halfway, the script still knows where things stand.
- **Set a retry limit.** If three attempts at a task have failed, a fourth probably needs a human to look at the task.

### Step 6: Close the loop

At this point the agent finds work and does it, but you still carry the messages. You tell it about review comments, conflicts and failed builds. Connect those too:

- A review comment on its pull request sends the task back to the agent.
- A failed build or a merge conflict does the same.
- A merged pull request marks the task as done. A closed one is recorded as a rejection.
- A new production error starts an investigation, instead of waiting for the next scheduled run.

This is where planning and reflection start to pay off, because the agent now sees the consequences of what it did. You've also stopped being the trigger. What's left for you is approving and rejecting.

### Step 7: Widen it one permission at a time

Only now add more responsibilities, or more authority. Base each decision on the record so far: how many of its pull requests were merged, how many needed rework, how many were closed. If nearly all of its documentation fixes go in untouched, letting those merge automatically is a reasonable next step. That says nothing about whether it should be touching your database migrations.

Some things are worth keeping behind a human for much longer, whatever the numbers say: production data, access rights, payments, and anything that sends a message to a customer. The question to ask is how hard a mistake is to undo.

---

## What can go wrong

**Review becomes the bottleneck.** An agent can open pull requests faster than you can read them. Once you start approving without reading, your safety net is gone. Cap the number of open pull requests per agent, and have it skip a run when the cap is reached.

**Untrusted text becomes instructions.** An autonomous agent reads issues, comments and error messages, and some of those are written by strangers. Any of them can contain text meant to steer the agent. A prompt telling it to ignore such text helps, but it isn't a security boundary. Limit what the agent can reach: narrow credentials, no production secrets, and restricted network access where possible.

**It runs up a bill in silence.** A reactive agent costs money while you're using it. An autonomous one costs money while you sleep, including the runs that find nothing. Set a budget, and look at the cost per merged change rather than the cost per run.

**You lose track of your own code.** If changes keep landing that nobody on the team thought about, the team slowly stops understanding the system. Reviewing properly helps. So does keeping some of the interesting work for yourself.

There's also work that should stay reactive. If you're exploring a design, or don't know what you want yet, a conversation is the right tool. Autonomy suits recurring work with a checkable result, the kind everybody agrees is important and nobody gets around to.

---

## Summary

A reactive agent works when you ask. An autonomous one has a responsibility: it notices what needs doing, does it, and learns from what happened. Getting there takes a trigger, a way to see the environment, memory between runs, and a set of permitted actions small enough that you can live with the mistakes.

To start, pick one chore your team keeps postponing. Write down what a good result looks like, give an agent read-only access, and run it every night for a week. By the end of it you'll know whether its findings are worth acting on, and you'll have lost very little if they aren't.
