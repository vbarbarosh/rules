- What is this kind of diagram called, and do we have it? (of a status
  overview of a site's tutorials)
- Draw such a diagram in our style, and think of a name for it, to add it
  to the diagrams.
- About the name: maybe the word cards could go into it somehow, status
  dashboard cards or so. Just an idea.

# Status cards: where each item of a long list stands

Every item of a long list as a row coloured by its state, in a card per
section; the whole as one bar on top. A [status dashboard](dashboard.md)
for more items than it has tiles for: a site's pages, a course's lessons,
a release's tests. Drawn under the site's name, it is a site map coloured
by status.

![The help centre's 27 articles: 13 rewritten, 10 old, 4 to merge or retire, as one bar and its key; under the help centre a card per section, Orders, Payments, Shipping, Account, Gift cards and Returns, each with its own bar and a row per article: a green dot and the date it was rewritten, an amber dot and old, a grey one struck through to merge or retire; three dashed blue rows in progress, not live yet](../img/diagrams/statuscards_help_articles.svg)

## Fits when

- **Many items, a few states:** dozens to a hundred or more, each done,
  old or on its way out; too many for a tile each.
- **The items fall into sections** the reader already knows: a site's
  sections, a course's chapters, a product's areas.
- **The question is how much is left, and where:** the bar says how much,
  the cards which section lags, the rows which item.
- **Some items are not live yet,** or are leaving: in progress, to merge
  or to retire, beside the live ones.

## Not when

- **A dozen parts or fewer, each with its own word:** a
  [status dashboard](dashboard.md), a tile each, the gaps gathered at the
  end.
- **Work moving through stages, and who holds it:** a
  [kanban board](kanban.md).
- **When each piece is due:** a [roadmap](roadmap.md).
- **A whole and its parts, with no state:** a
  [breakdown tree](breakdown.md).

## How it is drawn

1. **The title says the verdict:** how many are done of how many (13 of
   27 rewritten); the line under it says the rest.
2. **The bar:** the live items as one bar, a segment per state as wide as
   its count, the count inside it; the key under it, a count beside each
   colour.
3. **The whole on top:** its name on a pill, a line down to each column of
   cards, as in a [breakdown tree](breakdown.md); left out when the
   sections have no whole worth naming.
4. **A card per section:** its name in bold, done of live at the right (4
   of 5), a thin bar of its rows by state under them; the cards in
   columns, in the order the reader knows them.
5. **A row per item:** a dot in its state's colour, its name, and at the
   right why it has that colour: the date it was done, old, merge, retire.
6. **The colours:** green done; amber old, stale as on the status
   dashboard; grey with the name struck through, to merge into another or
   retire, counted until it is gone.
7. **Not live yet:** a dashed blue row, in progress, at the end of its
   card; it stays out of the bars, its count in the key.
