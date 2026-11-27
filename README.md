# SmoothTube Browser Extension 1.0.2

Open YouTube videos, Shorts and live streams in the installed SmoothTube Windows app. Manual mode is the default. Right-click a video link, or open the toolbar popup on a video page, then choose Open SmoothTube. A browser fallback is always available on the manual launch page. Automatic redirection is optional and requires granting HTTP/HTTPS website access; reload existing pages after enabling. Pausing it revokes that access. YouTube Music and ordinary non-video links remain in the browser. Modified clicks and links opening a new tab are left alone.

## Local installation

- Chromium (Chrome / Edge): use the root folder containing manifest.json (or extract the Chromium ZIP). Open chrome://extensions or edge://extensions, enable Developer mode, and select Load unpacked.
- Firefox: use the generated firefox folder or extracted Firefox ZIP. In about:debugging#/runtime/this-firefox choose Load Temporary Add-on and select its manifest.json. Temporary add-ons disappear when Firefox restarts. Permanent distribution requires Mozilla signing.
- Install SmoothTube from https://smoothtube.northwindlab.website/ first. Windows must register the smoothtube protocol. The extension sends only a validated video ID to the local application. Browser prompts are controlled by the browser and cannot be reliably detected or bypassed.
- If the app is unavailable, use Continue in YouTube. Playlist and timestamp context are not supported by the current desktop activation handler.
- The Firefox build uses a separate, stable Gecko ID and targets Firefox 140 or newer. No telemetry or remote code.

## Source and tests

The root is the Chromium build. The Firefox manifest lives in firefox/; the other files there are byte-identical copies of the root runtime files. Run `node --test tests/*.test.cjs` to test URL and event logic. No runtime dependencies or compilation. See PRIVACY.md and RELEASE_NOTES.md.
