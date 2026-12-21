- In this view there is something very handy too: think of a name for it
  and draw it, with the same data the status cards show now, orders,
  payments, shipping, account, all of it in another view. (of a grid of
  areas by actions, each cell a tile coloured by its state)
- This one came out too overloaded, it does not fit; try another variant.
- That is better. Put it in the repository too.

# Status grid: what each section has for each task

Every item of a list in a grid: a row per section, a column per task, and
in each cell a dot and a name per item. The same items as
[status cards](statuscards.md), sorted on two sides: a column reads
across every section, and an empty cell shows a task that no item covers.

![The help centre's 27 articles as a grid: a row per section, Orders, Payments, Shipping, Account, Gift cards and Returns, and a column per task, Start, Change, Check and Rules; in each cell a dot and a name per article, green rewritten, amber old, grey and struck through to merge or retire, a hollow blue dot in progress; Orders has nothing under Start, Account nothing under Check or Rules, and the Change column is mostly amber](../img/diagrams/statusgrid_help_articles.svg)

## Fits when

- **Each item answers two questions:** where it belongs, a section, and
  what it is for, a task; each with a few answers.
- **The question is what is missing:** a task with no item in a section,
  an empty cell; a task that lags in every section, a column of amber.
- **The tasks repeat across the sections,** so one read down a column
  compares them all.

## Not when

- **The items have no second side:** [status cards](statuscards.md), a
  card per section, a row per item with its date.
- **A dozen parts or fewer, each with its own word:** a
  [status dashboard](dashboard.md).
- **A cell for each link between two parts:** a
  [dependency matrix](matrix.md).
- **More than about five tasks:** the names no longer fit their columns;
  status cards.

## How it is drawn

1. **The title says the verdict:** how many are done of how many; the
   line under it says how to read the grid.
2. **The key:** a dot per state and its count, in one line.
3. **Columns:** a task each, four or five, its name in bold on top.
4. **Rows:** a section each, its name in bold at the left, a thin line
   between rows.
5. **Cells:** a line per item, a dot in its state's colour and its name;
   an empty cell left blank.
6. **The colours:** green done; amber old; grey with the name struck
   through, to merge or retire; a hollow blue dot, in progress, not live
   yet.
7. **Nothing more in the cells:** tiles, bars and dates make a full grid
   too heavy to read; when each item was done is for the status cards.
