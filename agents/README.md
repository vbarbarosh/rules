# Instructions for agents

What is expected of an agent: how it does the work, without the author having
to say it each time. Handed to an agent as it is, "work like this". Kept apart
from the rules, which say how the code looks.

- [consequences_first.md](consequences_first.md) — before the first edit, picture what the change leads to, "what if this, what if that"; the entries below follow from it
- [one_example_all_cases.md](one_example_all_cases.md) — one example stands for all cases like it: find them, change them all, say the consequences first
- [every_state_before_done.md](every_state_before_done.md) — a UI is tried in every state (long, empty, one letter, absurd) before it is called done; its layout holds them all; the reply says what was decided and asks what is ambiguous
- [every_point_of_view.md](every_point_of_view.md) — one task is several stories: the user's, the implementation's, the attacker's (and the operator's, the next developer's, the newcomer's); tell each before done; the screen follows the user's story
- [data_as_a_picture.md](data_as_a_picture.md) — a reply that carries data shows it as a picture: ask what the data answers, take the kind of diagram the chooser gives, draw it as its page says, check it; no shape, no picture
- [fixing.md](fixing.md) — a failure is made to happen on demand before a line of fix is written; the change goes to the cause, not to where it hurts; muting the report or loosening the test fixes nothing
- [review_before_commit.md](review_before_commit.md) — before every commit the diff is read against the rules of its files, `bin/review` printing them; every finding is named by its rule's code and fixed
- [keep_the_changelog.md](keep_the_changelog.md) — a change its users notice brings its line in `CHANGELOG.md`, in the same commit and in their words; nobody has to ask, and the release finds it written
