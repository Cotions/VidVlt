# Security

VidVlt is a single-user desktop tool. It runs a small HTTP server on
`127.0.0.1` and never listens on the network. The threat it defends against is
the user's own browser: a hostile web page open in another tab that tries to
drive the local API.

## What the app does to protect you

- **No CORS grant.** The server never sends `Access-Control-Allow-*` headers, so
  a cross-origin page cannot read any response.
- **Custom header on every API call.** Requests without `X-VidVlt` are
  refused, whatever the method. A web page cannot attach a custom header
  cross-origin without a preflight the server denies, nor through `<img>`,
  `<iframe>` or a navigation. The dashboard and the Tampermonkey userscript send
  it; nothing else can.
- **Host allowlist.** Only `localhost`, `127.0.0.1` and `[::1]` are accepted as
  the `Host` header, which blocks DNS rebinding.
- **Strict video ids.** Every route and body that takes a YouTube id enforces
  the 11 character URL-safe shape before it reaches the filesystem.
- **Sanitised scraped links.** Creator links captured from a channel's About
  panel keep only `http`/`https`, both when stored and when rendered.
- **Sandboxed effect previews.** Effects are user-supplied HTML. Their previews
  are served with a `sandbox` policy, so they run in an origin of their own and
  can't call the API as the dashboard.
- **Bounded decoders.** Images are size-capped before Pillow decodes them and
  only JPEG, PNG and WebP are accepted (other formats can start helper programs
  such as Ghostscript), and `ffprobe`/`ffmpeg`/`yt-dlp` subprocess calls all carry timeouts.
- **Reproducible releases.** Python dependencies are pinned exactly, GitHub
  Actions are pinned to commit SHAs, and each release ships a build provenance
  attestation you can check with
  `gh attestation verify vidvlt-linux-x86_64 --repo Cotions/VidVlt`.

- **Careful updates.** The app installs a release only when you press the button.
  It downloads from this repository over HTTPS, refuses a file that doesn't match
  the release's `SHA256SUMS.txt`, and keeps the version before as `vidvlt.old`.
  The checksum comes from the same release, so it catches a damaged download, not
  a compromised GitHub account; the provenance attestation above is the check for
  that, by hand.

## What it does not do

- No login. Anyone with a shell on your machine can talk to the port. That is
  the same trust boundary as your home directory.
- No TLS. Traffic never leaves the loopback interface.
- No sandboxing of `yt-dlp`, `ffmpeg` or `ffprobe`. Those tools parse untrusted
  media and are installed from your distribution or pip; keep them updated. They
  are the most exposed code in the stack.

## Reporting a vulnerability

Open a private security advisory on GitHub
(Security tab, "Report a vulnerability") or email the maintainer listed in the
repository profile. Please do not file public issues for security reports.
Expect an acknowledgement within a week.
