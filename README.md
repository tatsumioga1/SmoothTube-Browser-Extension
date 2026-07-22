# SmoothTube Browser Extension

This Chromium extension sends YouTube video, Short, and livestream links to the
installed SmoothTube Windows app. Other YouTube pages continue to open normally.
YouTube Music links (`music.youtube.com`) are never redirected.

## Install in Microsoft Edge

1. Install or deploy the packaged SmoothTube app once so Windows registers the
   `smoothtube:` link protocol.
2. Download and extract this repository using **Code → Download ZIP**.
3. Open `edge://extensions`.
4. Turn on **Developer mode**.
5. Choose **Load unpacked** and select the extracted folder containing `manifest.json`.
6. Open a YouTube video link and approve the browser's **Open SmoothTube** prompt.

Chrome uses the same steps at `chrome://extensions`.

The toolbar button pauses or resumes link redirection. The extension asks for
access to pages solely so it can recognize YouTube video links before the browser
opens them; it does not collect or transmit browsing data.
