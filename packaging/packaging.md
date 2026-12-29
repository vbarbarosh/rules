## Packaging

Take a look at the following lines:

    <script src="https://unpkg.com/vue@2.6.11/dist/vue.js"></script>
    <script src="https://unpkg.com/vue-router@3.1.3/dist/vue-router.js"></script>
    <script src="https://unpkg.com/vuex@3.1.2/dist/vuex.js"></script>
    <script src="https://unpkg.com/jquery@3.4.1/dist/jquery.js"></script>
    <script src="https://unpkg.com/bootstrap@4.4.1/dist/js/bootstrap.js"></script>
    <script src="https://unpkg.com/axios@0.19.1/dist/axios.js"></script>
    <script src="https://unpkg.com/cuid@2.1.8/dist/cuid.js"></script>
    <script src="https://unpkg.com/jsondiffpatch@0.4.1/dist/jsondiffpatch.umd.js"></script>
    <script src="https://unpkg.com/d3@5.15.0/dist/d3.js"></script>
    <script src="https://unpkg.com/zone.js@0.10.2/dist/zone.js"></script>
    <script src="https://unpkg.com/immutable@4.0.0-rc.12/dist/immutable.js"></script>
    <script src="https://unpkg.com/popper.js@1.16.0/dist/umd/popper.js"></script>
    <script src="https://unpkg.com/chart.js@2.9.3/dist/Chart.js"></script>

Vue, VueRouter, Vuex, jQuery, Bootstrap, Axios, Cuid and Jsondiffpatch
among others, uses `dist` directory to distribute their prebuild
packages. This project can do the same. Here is a workflow:

1. Ensure that there are no changes, and that `CHANGELOG.md` has new lines
2. Increase a version, and put it over them
3. Update `dist` directory
4. Make a commit
5. Create a tag

```
# Ensure that there are no changes
test -z "$(git status --porcelain)"
# Ensure that the changelog has a line about this release
test -n "$(sed -n '/^## Unreleased$/,/^## [0-9]/{/^- /p}' CHANGELOG.md)"
# Increase a version without commiting it and making a tag
npm version $1 --no-git-tag-version
version=$(node -p 'require("./package.json").version')
# Put the version and the date over the new lines
sed -i "s,^## Unreleased$,&\n\n## $version · $(date +%Y/%m/%d)," CHANGELOG.md
# Rebuild dist
rm -rf build
npm run build
rm -rf dist
cp -r build dist
git add package.json package-lock.json CHANGELOG.md dist
git commit -m "release: v$version"
# Create a tag
git tag "v$version"
```

For simplicity here is `bin/release major|minor|patch` script which
will do all of this. Feel free to use and tweak it:

    #!/bin/bash

    # http://www.gnu.org/software/bash/manual/bash.html#The-Set-Builtin
    # http://redsymbol.net/articles/unofficial-bash-strict-mode/
    set -o nounset -o errexit -o pipefail

    script=`realpath $0`
    scriptdir=`dirname $script`
    scriptname=`basename $script`

    RED="\e[31m" GREEN="\e[32m" RESET="\e[0m"

    EXIT_MESSAGE="${RED}bin/release failed${RESET}"

    # http://redsymbol.net/articles/bash-exit-traps/
    trap 'echo -e "$EXIT_MESSAGE"' EXIT
    cd $scriptdir/..

    # Prints a step's lines, each with the time since the script started and the
    # name of the part; the time alone closes the part (PROJ-33).
    function part_print
    {
        local line now
        local last_state_regex=$'\r([^\r]+\r*)$'
        while IFS= read -r line || [ -n "$line" ]; do
            now=$SECONDS

            # A progress bar goes back (\r) and draws over its line, and over the
            # time too: only what the line showed last is printed.
            if [[ $line =~ $last_state_regex ]]; then
                line=${BASH_REMATCH[1]}
            fi
            printf '[%02d:%02d %s] %s\n' $((now / 60)) $((now % 60)) "$1" "$line"
        done
        now=$SECONDS
        printf '[%02d:%02d]\n' $((now / 60)) $((now % 60))
    }

    case "${1-}"  in
    major|minor|patch)
        ;;
    *)
        echo usage: release 'major|minor|patch' >&2
        exit 1
        ;;
    esac

    # Ensure that there are no changes
    if [ -n "$(git status --porcelain)" ]; then
        echo release: the working tree has changes >&2
        exit 1
    fi

    # Ensure that the changelog has a line about this release
    if [ -z "$(sed -n '/^## Unreleased$/,/^## [0-9]/{/^- /p}' CHANGELOG.md)" ]; then
        echo release: CHANGELOG.md has no line under Unreleased >&2
        exit 1
    fi

    # Increase a version without commiting it and making a tag
    npm version $1 --no-git-tag-version 2>&1 | part_print version
    version=$(node -p 'require("./package.json").version')
    # Put the version and the date over the new lines
    sed -i "s,^## Unreleased$,&\n\n## $version · $(date +%Y/%m/%d)," CHANGELOG.md
    # Rebuild dist
    rm -rf build
    npm run build 2>&1 | part_print build
    rm -rf dist
    cp -r build dist
    git add package.json package-lock.json CHANGELOG.md dist
    git commit -m "release: v$version" 2>&1 | part_print git
    # Create a tag
    git tag "v$version"

    EXIT_MESSAGE="${GREEN}bin/release succeeded${RESET}"
