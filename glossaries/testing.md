# Testing (TEST)

Words for failures, and for the tests that find them.

- [Happy Path](https://en.wikipedia.org/wiki/Happy_path) – the ideal scenario
  without errors
- [Smoke Tests](https://en.wikipedia.org/wiki/Smoke_testing_(software)) – a
  small set of basic tests that verify whether the most critical parts of a
  system work at all.  They answer one question: Does the application run
  without immediately breaking? If smoke tests fail, deeper testing is usually
  pointless. (Why "smoke"? From hardware: Power it on – if smoke comes out,
  something is seriously broken.)
- [Edge Case](https://en.wikipedia.org/wiki/Edge_case) – a situation at an
  extreme of the input – an empty list, the first or the last item, the
  maximum size – where code written for the usual case breaks
- Transient Error – temporary issues that resolve quickly
- Intermittent Failure – a failure that happens sometimes, unpredictably
- Error Flood – scenario with 75% errors (?)
- Flaky Test – tests that produce inconsistent results, sometimes passing and
  sometimes failing, without any changes to the code or test being tested
- Showstopper Bug – a defect so severe that it prevents the system from
  functioning or blocks further progress (development, testing, or release).
  Work cannot reasonably continue until it is fixed.
- Self-check – the application's own check that it is fit to work, as a
  car checks itself on the dashboard: one lamp per thing it needs, the
  programs it calls, the variables, the folders, what its build produced,
  each dark when the thing is there and works, lit when it is not. It reads
  and reports, changes nothing; one lit lamp names what to fix and stops it
- Safety net – a second, independent catch under the first way: when the
  usual mechanism fails or is forgotten, the net limits the damage. Not the
  plan, but what holds when the plan does not
- [Robustness](https://en.wikipedia.org/wiki/Robustness_(computer_science)) – how
  well a program keeps behaving right off the happy path: wrong input, a
  failed call, empty data, an odd order of events
- Hardening – the work on robustness, done once the happy path runs: the
  result first, then the ways off it
- [Fault Tolerance](https://en.wikipedia.org/wiki/Fault_tolerance) – a part
  breaks (a server, a disk) and the whole keeps running; one kind of
  robustness
- Verification – the check, before calling the work done, that it does what
  was asked: run it, look at the result, try every state. The step after
  hardening; a command started is not a check passed

**Audits** (AUDIT)

The whole project checked at one moment, and the faults that check finds in
a text of rules.

- Audit – the whole project checked at one moment, not one change: every
  part against its rules and against what it says of itself. Each check that
  ran is named, and each that did not; each problem found is a finding with
  an id and its evidence, in one report. It reads and reports, changes
  nothing; its findings are the work that comes next
- Contradiction – two statements of the same thing that cannot both hold:
  one says always, the other never. One of them has to change
- Impossible condition – a condition no case can meet, so the rule under it
  never applies: "an async function that returns no promise", when every
  async function returns one
- Undefined term – a word a rule turns on that nothing defines, so each
  reader fills it in their own way: "short functions", with no length given
- Conflicting definition – one term defined two ways in two places: each
  rule built on it reads right alone, and together they disagree

## Intermittent failures

A failure of the application that happens sometimes, unpredictably, and
usually cannot be reproduced consistently. Request #1 works, request #2
fails, request #3 works again — even though nothing was changed. A test
that fails this way is a flaky test.

Common causes: timing issues and race conditions, network instability,
concurrency issues (threads or processes interfering), uninitialized values,
hardware flakiness (bad RAM, overheating), resource limits hit sometimes (a
connection pool exhausted).

Painful because it does not fail every time, logs often do not show a clear
cause, and "works on my machine" happens a lot.

![Intermittent failure: six requests to the same code, two of them failing, nothing changed](../img/testing/intermittent-failure.svg)

## Self-check

The application checks, by itself, that it is fit to work, as a car checks
itself on the dashboard: one lamp per thing it needs, dark when that thing is
there and works, lit when it is not. The lamps are the programs it calls, the
environment variables, the folders it writes, the port, the versions, and
what its own build was to produce. A lit lamp is the whole answer: the
application is not fit, and the lamp names what to fix. It changes nothing:
a self-check reads and reports. When every lamp is dark it says one line or
nothing; when one is lit it names it and stops, before any work is half done.

It runs where there is something new to check: the last step of the build
(PROJ-30), so an image that fails it is never shipped; and again as the first
step of the run when the host may differ from the build, so a host that
fails it does no work. One probe per lamp, each in its own strict shell, its
output prefixed with the lamp's name, so the log says which one lit. Present
is not enough: a probe exercises the tool the way the application will use
it (a font subset must come out smaller with zopfli; a time zone the data
uses must be known to the runtime), for the usual failure is a tool that is
there and misconfigured.

Beside its neighbours: `bin/configure` makes the environment, the self-check
tells whether it is as made (PROJ-02). A smoke test asks the same question
from outside, by a test run now and then; the self-check is asked by the
application itself, on every build or start. A health check is the probe of
a running service, asked again and again; the self-check runs once.

Self-check, not self-test: a test is run against the code, by `bin/test`; a
check is what the application does to itself and its surroundings, as a
driver reads the dashboard before setting out. The command is
`bin/self-check`, named for who checks: the application, not a tester from
outside. A script named for one lamp, `check-env` for the environment, is
one lamp of it; the self-check is the whole dashboard, and the build's last
step adds the lamps of its own output, the folders it was to produce.

```bash
# bin/build, the last step (PROJ-30)
bin/self-check

# bin/self-check: one lamp per thing, one shell each
bash -ue -o pipefail << 'EOF' 2>&1 | ts -s '[ffmpeg]'
    ffmpeg -version
EOF

bash -ue -o pipefail << 'EOF' 2>&1 | ts -s '[pyftsubset]'
    pyftsubset font.woff --text=12345 \
        --flavor=woff --with-zopfli --output-file=a
    pyftsubset font.woff --text=12345 \
        --flavor=woff --output-file=b
    test $(stat -c %s a) -ne $(stat -c %s b)
EOF

test -e build/front.d    # what the build was to produce
```

![Self-check: a dashboard of lamps, one lit, naming the port to fix](../img/testing/self-check.svg)

## Safety net

The net under the trapeze: the act is done without it, and nobody falls on
purpose, but when someone does, the net is what holds. In software, a second
mechanism, independent of the first, that catches what the first lets
through and limits the damage: a timeout behind a request that should
return, a cap on a loop that should end, a job that puts back what a step
should have put back. It is not the way things are meant to work; it is what
holds when they do not.

An example: an agent is switched to the strongest model for one message, and
the reply is meant to switch it back. The safety net: if the agent is still
on the strongest model ten minutes after that message's reply, the app
switches it back itself and says so in the log. The switch-back after the
reply is the plan; the ten-minute check is the net.

Beside its neighbours: a self-check asks before the work whether the
application is fit; an integrity check asks after it whether the data is
still whole; a safety net sits under the work itself and acts when the first
mechanism did not. A fallback is a second way to the same result; a safety
net does not finish the job, it stops a miss from spreading. A good net is
simple and independent, so it cannot fail for the same reason as what it
guards, and it says when it caught something: every catch is a sign that
the first way failed, and worth a look.

```js
// the plan: the reply switches the model back
// the net: ten minutes on, the app does it itself
const late = now - reply.at > 10 * MINUTE;
if (late && (agent.model === strongest)) {
    agent.model = agent.default_model;
    log.warn('safety net: switched the model back');
}
```

![Safety net: the plan as a rope across, the miss falling into the net below](../img/testing/safety-net.svg)

## Happy path

![Happy path: the green road of steps, the grey error branches never taken](../img/testing/happy-path.svg)

## Smoke tests

![Smoke tests: power on, does it run at all; the deep tests wait behind](../img/testing/smoke-tests.svg)

## Edge case

![Edge case: the usual range in green, the empty, first, last and maximum in red](../img/testing/edge-case.svg)

## Transient error

![Transient error: two failed tries, a wait, the third answered](../img/testing/transient-error.svg)

## Error flood

Provisional: not defined yet. The author's note reads "a scenario with 75%
errors", a working name kept until the author settles what it means
(MP-62).

![Error flood: forty requests, thirty of them failed](../img/testing/error-flood.svg)

## Flaky test

A test that passes and fails by turns with no change to the code or to the
test. The fault is in the test (a fixed timeout, an order it relies on) or
an intermittent failure under it.

```js
// Sometimes fetch() returns slow, causing timeout.
// Sometimes it's fast. So the test occasionally fails.
test("API returns data", async function () {
    const response = await fetch("/api/data");
    expect(response.ok).toBe(true);
});
```

![Flaky test: one unchanged test, red and green by turns through the week](../img/testing/flaky-test.svg)

## Showstopper bug

![Showstopper bug: the road from development to customers blocked by a barrier](../img/testing/showstopper-bug.svg)

## Robustness

How well a program keeps behaving right off the happy path. The happy path
is the road where everything goes as meant; robustness is what the program
does on every way off it: a field left empty, the network down, the server
saying no, empty data, two clicks where one was expected. A robust program
answers each one with something the person can act on (it names the field,
keeps the text and retries, says why) instead of a crash, a blank screen or
a spinner that never stops.

![Robustness: the happy path's road, each way off it ending in an answer](../img/testing/robustness.svg)

## Hardening

The work on robustness, and its place in the order of work. Build the happy
path first, because the result is what matters: a form that saves, a page
that shows. Once it runs, harden it: take the ways off it one by one and
give each its answer. The urge is to handle every case at once, before
anything works; it leaves nothing working for a long time, and the cases are
guessed before the running result shows which ones really happen.

Then verification (TEST-14): before the word done, the result is run and
looked at, its states tried, beside what was asked.

![Hardening: the happy path works, then hardening, then robust; every case at once leaves nothing working](../img/testing/hardening.svg)

## Fault tolerance

A part of the system breaks and the whole keeps running: one server of
three is down and the requests go to the other two; a disk fails and its
mirror carries on. Fault tolerance is one kind of robustness, the one about
the program's own parts failing; robustness also covers what comes from
outside, the input and the people.

![Fault tolerance: one server of three down, the request still answered](../img/testing/fault-tolerance.svg)

## Verification

The last step of the order of work: the happy path runs, hardening gives
the ways off it their answers, and before the word done the result is
checked against what was asked. Checked by running, not by reading: the
command run to its end and its output read, the page opened and looked at,
every state tried, the request read again beside the result. What was not
run was not verified, and a command started is not a check passed. It ends
in evidence someone else can see: the screenshot, the test that passed,
the output.

Beside its neighbours: a smoke test asks whether it runs at all;
verification asks whether this change does what was asked. Validation, its
usual pair, asks whether what was asked is the right thing: verification,
built right; validation, the right thing built. A self-check is the
application checking itself; verification is whoever did the work checking
it.

![Verification: the happy path, hardening, then verification before done; done said on a command only started leaves the author to find what broke](../img/testing/verification.svg)

## Audit

The whole project looked at as it stands on one day, by someone apart from
the work on it: its code, its docs, its tests, its build and its published
pages, each against its rules and against what it says of itself. A review
reads one change; an audit reads everything, so it finds what no single
change brought in: a link that broke, a rule two files keep two ways, a
test nothing runs.

It reads and reports, and changes nothing: the fixes come after, from its
list. What it hands over is one report, `notes/audit-<YYYY-MM-DD>.md`
(DOC-06): its scope, every check that ran and every one that did not
(DOC-08), the verdict, then the findings. Each finding has an id never
reused, `RULES-12`, and its evidence: the file and line, the quoted lines,
the command run and what it printed (DOC-09). The projects have no issue
tracker: the findings of the newest audit are the list of work, and the
next audit starts from them, each one fixed, still open or withdrawn.

Beside its neighbours: verification is whoever did the work checking that
this change does what was asked; a self-check is the application checking
itself before it works; a smoke test asks whether it runs at all. An audit
asks how the whole stands, and answers with a list.

![Audit: the project as it stands, two parts with a finding and one check not run; one report with its scope, verdict and findings, each with its id](../img/testing/audit.svg)

## Contradiction

Two statements of the same thing that cannot both be true, so whoever
follows one breaks the other. "A function's name starts with its domain"
and "a click's handler is `click_*`" would contradict each other over a
button's handler: `save_click()` breaks the second, `click_save()` the
first. NAME-18 names the click handler as an exception to the first, and
both hold.

A contradiction is ended by changing one of the two, or by scoping one so
they no longer meet; never by following whichever was read last. Finding
them is what a consistency audit of the rules is for: "do the rules
contradict each other?", each one it finds a finding with an id.

![Contradiction: two rules over one handler, either name breaks one of them; the second named as the first's exception, and both hold](../img/testing/contradiction.svg)

## Impossible condition

A condition no case can meet, so what it guards never happens: the rule
under it never applies, the branch never runs. It reads like any other
condition, and nothing shows it is empty until someone asks for one case
that meets it. Every async function returns a promise, so a rule for "an
async function that returns no promise" covers nothing, and whoever wrote
it meant something else.

In code it is a dead branch; in rules it is worse, for a rule that never
applies looks obeyed. The check is one example: a condition comes with a
case that meets it.

```js
// no x is above 5 and below 3 at once
if ((x > 5) && (x < 3)) {
    retry();    // never runs
}
```

![Impossible condition: async functions and functions that return no promise, two circles that never meet; the rule's condition is where they would, and no function is there](../img/testing/impossible-condition.svg)

## Undefined term

A word a rule turns on that nothing defines. Each reader fills it in their
own way, so the rule is followed as many ways as it has readers, each sure
they follow it. "Keep functions short", with no length given: one reader
splits at 20 lines, another at 200, and no linter can check either.

It is found by reading the rule as a stranger: for each word it turns on,
where does it say what it means? A number, a list, an example or a link to
the glossary ends it. A word everyone knows, a file or a line, needs none; a
word the rule turns on, short, small, simple, does.

![Undefined term: "keep functions short", three readers fill short in three ways and judge one function of 120 lines three ways; short defined once, every reader gives one answer](../img/testing/undefined-term.svg)

## Conflicting definition

One term defined twice, two ways, in two places. Each rule built on it
reads right on its own; side by side they disagree, and no sentence shows
it, for the disagreement is in the word. A user is anyone with an account in
one file and one who signed in this month in another: "every user gets the
newsletter" then reaches 1,200 people or 300, by which file was read.

It is ended the way a glossary exists to end it: one definition in one
place, the others replaced by a link to it. A contradiction is two
statements at odds; a conflicting definition is one word at odds with
itself. An undefined term has no definition; a conflicting one has two.

![Conflicting definition: user defined two ways in two files, one rule reaches 1,200 people or 300; one definition in the glossary, both files link to it, one list](../img/testing/conflicting-definition.svg)
