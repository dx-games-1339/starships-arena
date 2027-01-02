## Hard rule: no code bypasses motivation
Anything a craft does, including placing a marker, is a task that won by score
and spent a decision. Never do it from an event hook, a post-step, damage code
or as a side effect of another task.
- Existing exceptions are not precedents.
- This can't be settled as a [DEFAULT]. If a request seems to need an
  exception, or doesn't say who decides, stop and ask before writing code.
- Before coding, list each new behaviour with its goal, task and decision cost.

# Working notes for Claude

* Start with `HANDOFF.md`.
* Work on roles or AI behaviour: read `docs/ai/AI.md` first. It has the highest authority on behaviour.
* Designing, fixing or auditing a role: follow `docs/ai/PROCEDURE.md`. New roles must not repeat its known issues.
* A goal is a self-sufficient type of behaviour (`docs/ai/AI.md` 5.0): more to do on the way is a task inside that goal, not another goal.
* What a craft can know: `docs/ai/SENSING.md`. A new measurement, state record or rule needs the owner's approval first.
* The owner's rules are in `docs/ed/DECISIONS.md`.
* Game rules are in `docs/documentation.md`.
* Tests: `npm test`. Test rules: `docs/TESTING.md`.
