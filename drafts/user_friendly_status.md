# User-friendly status

Work that takes longer than a moment says where it stands, in the words of
the person who waits on it. Nothing on the screen for a minute reads as a
hang; one line, "Rendering: 3 of 8 sizes", says the work goes on and how far
it is.

```
Downloading: 12.5 MB of 40 MB
Converting: 41%
Rendering: 3 of 8 sizes
Building: 0:42
```

## A line ready to show

A status line is a string ready to present to the person as it is. It says
what the work does and how far it is, and nothing else: no username, no
password, no signed URL, no path on the server, no internal id. Whatever
carries it, a log, a queue, a record, the page shows it without reading it
first.

## Its own channel: fd 3

A command has three outputs, each for its own reader:

- **stdout** is the result, the data the caller takes;
- **stderr** is the log, for the developer;
- **fd 3** is the status, one line for the person each time it changes.

```bash
echo >&3 'Rendering: 3 of 8 sizes'
```

```js
// fd 3 when the caller opened it; stderr when it did not
function user_friendly_status(status)
{
    const line = `${status}\n`;
    fs.write(3, line, function (error) {
        if (error) {
            process.stderr.write(line);
        }
    });
}
```

With no fd 3 open, the line goes to stderr: a command run by hand still
shows its status in the terminal, and nothing is lost.

## A tool's own progress, made a line

curl, ffmpeg and yt-dlp each report progress their own way: a meter, a
`time=` in a stream of stats, a percent. A wrapper runs the tool, reads its
progress and writes a status line from a template, `{}` where the progress
goes. A step with no progress of its own shows its time.

```bash
user-friendly-status-curl 'Downloading: {}' -o a.mp4 https://example.com/a.mp4
user-friendly-status-ffmpeg 'Converting: {}' -i a.mp4 a.webm
user-friendly-status-timer 'Building: {}' make
```

The wrappers are the commands of
[user-friendly-status](https://github.com/vbarbarosh/user-friendly-status).

## Up to the page

A job runs as a command under a worker:

1. The worker opens a pipe on the command's fd 3 and sends a first status,
   `Started...`.
2. Each line the command writes there goes up as a message,
   `{"uid": "…", "type": "user_friendly_status", "value": "Rendering: 3 of 8 sizes"}`;
   its stdout and stderr go to the log.
3. The job's record keeps the last line, `user_friendly_status`.
4. The page that waits on the job polls the record and shows the line until
   the job ends.

When the job is refused, its record keeps the sentence for the person in
`user_friendly_error`: see [user-friendly errors](user_friendly_errors.md).

This governs new code; existing code is not rewritten for it (CORE-01).
