- data/ is the project's data: permanent, not deleted on a restart or a migration
- data/ is the place where the project keeps its data
- every project follows this, so it moves into a docker image easily
- to keep the data, mounting data/ is enough: as a volume or an external directory


# data/

`data/` is where the project keeps its data. The data is permanent: a restart,
a redeploy or a migration to another host does not delete it. Only
`bin/clean` does, with everything else that is not committed (PROJ-32,
[clean.md](clean.md)).

Everything the program writes and has to keep lives under `data/`, and
nowhere else. The rest of the checkout can be thrown away and rebuilt from the
repository; `data/` cannot.

## Docker

Because every project keeps its state in one place, it moves into a docker
image without changes. The image carries the code; the data stays outside it,
and one mount is all it takes to keep it:

```bash
docker run -v app-data:/app/data app          # a named volume
docker run -v /srv/app/data:/app/data app     # a host directory
```

Moving the project to another host is moving its `data/`: the environment
goes with it, in `data/env` (PROJ-06).

## Configuration

`config/` is part of the code: it reads the environment variables, may load
files, and gives the application its configuration ready to use.

The environment belongs to whoever runs the application, not to the
application (MP-33). Its file lies in `data/` all the same, `data/env`
(PROJ-06, [layout.md](layout.md)), but the application never writes it. It
holds secrets, so what the application serves is a folder inside `data/`,
never `data/` itself.

A setting the application changes while it runs is data: it is kept in
`data/`, a file such as `data/settings.json`, and survives a restart as the
rest of `data/` does. The code still reads it through `config/`, which loads
it from `data/`, never from `data/` itself: there is one path to every
setting (MP-97).
