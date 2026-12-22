- Other audits too, not only of rules.

# Accessibility audit: the pages for every reader

The pages read as people who do not see them as their author does: with a
screen reader, a keyboard alone, low vision, on a narrow screen. Each check
is a criterion of WCAG, the Web Content Accessibility Guidelines, with a
number to cite and a level, A or AA; a finding names the criterion, the
page and the element.

![Nine pages of the rulebook, each checked in both themes against six criteria: a name for every picture (1.1.1) and every control (4.1.2), the page's language (3.1.1), contrast of text 4.5 to 1 (1.4.3), no sideways scroll at 320 pixels (1.4.10), a visible focus (2.4.7); every check passed, the lowest contrast 5.04 to 1 in light and 6.21 to 1 in dark, two dots between numbers below it, decoration and exempt](../img/audits/accessibility_audit.svg)

## The checks

1. **A name for every picture and control** (1.1.1, 4.1.2): an `alt` on
   each image, words or a label on each button, link and field.
2. **The page's language** (3.1.1): `<html lang="en">`, so a screen reader
   speaks it right.
3. **Contrast** (1.4.3): text at 4.5 to 1 against what is behind it, large
   text at 3 to 1, in every theme.
4. **Reflow** (1.4.10): at 320 pixels wide, no sideways scroll.
5. **The keyboard** (2.1.1, 2.4.7): every control reached by Tab, the
   focus always visible.

## In this rulebook

On 2026/12/10, nine pages, each in light and dark: 2,256 pictures, every
one with its `alt`; every control named; `lang="en"` on each; no sideways
scroll at 320 pixels; the first Tab lands on a visible focus. Of the text,
the lowest contrast is 5.04 to 1 in light and 6.21 to 1 in dark. Below 4.5
to 1 only the dots between the numbers of an index page's header, two on
each of five pages: decoration, which 1.4.3 exempts.

## Fits when

- **Before a page is published,** and after a change to its colours or
  its layout.
- **A new theme:** contrast is measured again in each one.

## Not when

- **What only a person can tell:** whether the words read well aloud, or
  the order makes sense to someone who cannot see the page. A program
  finds the missing `alt`; only a reader finds the one that says nothing.

## Prompt for an agent

Copy it into an agent working in the project:

```
Audit this project's pages for every reader against WCAG 2.2, level AA, and
change nothing in them.
Read the guide first: https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/accessibility_audit.md
- Open each page in a browser, in every theme, at its full width and at 320 pixels.
- Check: an alt on every image (1.1.1); a name on every button, link and field
  (4.1.2); the page's lang (3.1.1); text contrast of 4.5 to 1, large text 3 to 1,
  against what is really behind it (1.4.3); no sideways scroll at 320 pixels
  (1.4.10); every control reached by Tab, its focus visible (2.1.1, 2.4.7).
- Measure, do not guess: a script in the browser, its numbers in the findings.
- Each finding names its criterion, the page and the element.
- If notes/ holds an earlier audit, start from its register and carry every finding
  over: fixed, still open or withdrawn, or as it stood if outside this audit.
Write the findings into notes/audit-<YYYY-MM-DD>.md, its scope saying what ran and
what did not, each finding with an id never reused, its file and line and its
evidence; add to today's note if it is there, never write over it; leave the note
untracked and commit nothing.
```
