# AI PagePolish by PageTweaker Current State

**Last verified:** 2026-12-17
**Current release:** `v0.3.0`  
**Release:** <https://github.com/DaneShakespear/page-tweaker/releases/tag/v0.3.0>

**Local development version:** `v0.4.0-dev.4`

## Reset Inspector readback fixed and installed — 2026-12-17

- Fixed `PT-20261217-01` / `OHI-20261217-pagetweaker-reset-display-state`. Reset acknowledgements now include computed style and readable text from the actual restored element. Whole-selector and individual-property reset controls use that response, update the cached selection, and ignore replies for a different selected target. Reset no longer displays the edited snapshot after the DOM has returned to its original value.
- Regression first failed on the old code: DOM font size 22px, slider 25 after reselecting the edited target and resetting. It now passes immediately without reselection. Coverage includes whole-selector reset, property reset preserving an unrelated color edit, current replacement-text readback, and a repeated selector whose first and inspected targets have different original sizes (18px/24px); the Inspector correctly reads the inspected target's 24px.
- Verification: 33/33 contract tests and 12 integration groups pass in source and packaged modes, retaining the hydration/reload/reconnect/freeze-resume/DOM-identity/export/error-retry coverage. Packaged startup gets a separate 30-second deadline and reports early process exits rather than failing silently at five seconds. Evidence is isolated under `out/reset-slider-evidence/`.
- Built and installed `v0.4.0-dev.4` from `out/reset-slider-package/mac-arm64/AI PagePolish by PageTweaker.app`. Strict signature passes. Installed ASAR SHA-256: `057b2121a58b49216dacdcd4c48eb338787b8baefa6ed429d5ac0cdb9c1bd201`. Previous dev.3 app retained for rollback at `/Applications/.PageTweaker-before-slider-dev4.app`; browser profile unchanged. Exported the existing session before quitting (zero pending style/text/note/markup items), copied and hash-verified all 82 saved files to `out/reset-slider-install-2026-12-17/saved-feedback`, and reverified the originals after installation.
- Native installed-app acceptance on the original `http://127.0.0.1:4188/history-of-mobile-advertising`: baseline 22px, increment to 23px, reselect the edited paragraph, whole-selector reset immediately displays 22px. Repeated with Reset font size: immediately displays 22px, no post-reset reselection. Temporary changes removed; page left open at original values. Installation and acceptance receipt: `out/reset-slider-install-2026-12-17/installation.json`.
- Stale-slider issue is **RESOLVED/LOW**; no workaround or required work remains for this fix. Hydration issue `OHI-20261202-pagetweaker-react-preview` remains MITIGATED/LOW with its existing normal-use wake/reconnect monitoring; physical Mac sleep was not exercised. No public release or client-source changes.

## Installed update and original-page acceptance — 2026-12-17

- Dane explicitly authorized preserving feedback, installing the tested build and verifying the original page. Native UI inspection found the old installed `v0.4.0-dev.1` app empty (`about:blank`, no active Handoff), so there was no live edit session to export. Copied and SHA-256 verified all **81** saved feedback files from `Downloads/AI PagePolish by PageTweaker Handoffs` to `out/install-backup-2026-12-17/saved-feedback/`; final verification confirms every original and backup remains unchanged. Earlier unsaved edits cannot be recovered from an already empty app; the November 25 original-page handoff ZIPs are preserved.
- Installed the exact tested artifact at `/Applications/AI PagePolish by PageTweaker.app`. ASAR SHA-256 remains `c4ca42f3dc0cb076ee18aa49769610d97ce3c541541bd7929746d5d780ce1527`; strict signature passes, and native UI now reports `v0.4.0-dev.3`. Previous app retained for rollback at `/Applications/.PageTweaker-before-2026-12-17.app`. Browser profile was not changed. Installation/backup receipts are under `out/install-backup-2026-12-17/`.
- Restarted the documented local preview with `npm run dev -- --hostname 127.0.0.1 --port 4188` from `/Users/daneshakespear/Workspace/Kre8Media/website/website-redesign-2026`. Original URL `http://127.0.0.1:4188/history-of-mobile-advertising` renders in the installed app without the hydration overlay. Image enlargement and close work. A temporary exact-element eyebrow text marker and 23px font edit survived navigation to `/kre8-in-action` and Back; explicit restoration returned both edits. A real handoff ZIP was inspected for the text and 23px style evidence and archived in the backup folder.
- Stopped/restarted only the owned local preview server while those edits were active. The original page reloaded cleanly, paused saved edits, and restored the marker and 23px setting after choosing Restore preview edits, without the error overlay. Removed verification changes, reselected to confirm original text/22px, and performed a final clean same-URL load. App is left open on the original page; loopback preview server remains running. No website source or production/client page was changed; the redesign Git worktree remained clean.
- `OHI-20261202-pagetweaker-react-preview` is **MITIGATED/LOW** after installed original-page navigation/reconnect acceptance. Physical Mac sleep and the exact original weekend sequence remain untested; next check is normal-use wake/reconnect on this installed build. No further installation or original-page test step remains within this request.
- Minor newly observed issue **PT-20261217-01 / OHI-20261217-pagetweaker-reset-display-state (OPEN/LOW):** after reselecting an edited element restored through navigation/reconnect, Reset active selector correctly restored DOM text and 22px size, but the Inspector slider continued showing 23 until the target was selected again. Workaround: reselect the element. Defer the computed-value UI refresh fix to the next app coding session; preserve the tested installed binary. This did not prevent original-page acceptance.

## Isolated packaged recovery verification — 2026-12-02

- Built a separate local `.app` at `out/react-recovery-package/mac-arm64/AI PagePolish by PageTweaker.app` using `npx electron-builder --mac dir --arm64 --config.directories.output=out/react-recovery-package --config.electronDist=node_modules/electron/dist --publish never`. No installation, DMG/public release, deployment, or client-page changes. Existing `dist/` and the running installed app were preserved.
- Actual packaged shell, main process and preload pass **11 React integration groups**, including saved-edit reload, fixture server outage/reconnect, isolated renderer freeze/resume, and server replacement while frozen followed by resume/reload. Active saved feedback survives; hydration is clean before explicit restoration; DOM/listeners, error/retry states and breakpoint behavior pass. Source mode also passes all 11 groups; `npm test` passes 33/33.
- The packaged app created a real handoff ZIP, inspected for saved text/style evidence and annotated PNG entries, then archived under `out/react-recovery-evidence/`. Its generated test ZIP was moved from Downloads; unrelated files were untouched. The fixture reconnect watcher triggers a full reload when its loopback server returns or changes epoch. This models a reconnect/reload path, not every framework's hot-reload implementation.
- Screenshot review caught toolbar crowding at 980 CSS pixels. Moved Restore preview edits beside the status message in the footer, allowed the address field to shrink, rebuilt, and verified no document overflow and visible toolbar/footer controls. Final screenshot: `out/react-recovery-evidence/packaged-paused-980.png`.
- `codesign --verify --deep --strict` passes outside the restricted shell sandbox. ASAR SHA-256: `c4ca42f3dc0cb076ee18aa49769610d97ce3c541541bd7929746d5d780ce1527`. The test compares SHA-256 for six packaged source files, including CSS, against the checkout. Runtime: Electron 39.8.10; fixture: React 19.2.6. Machine-readable evidence: `out/react-recovery-evidence/packaged-check.json` and `source-check.json`. Signature verification inside the sandbox produced a false negative; the same artifact passed direct verification with appropriate process access and needed no signing repair.
- Reproduce packaged checks with `PAGE_TWEAKER_TEST_APP="/absolute/path/to/test.app" npm run test:react`. Test-driver startup now waits for the exact packaged shell and initialized renderer; reports overwrite stale success with failure when a check fails. The driver uses a temporary app profile and loopback fixture, then terminates only its own process.
- **Exact remaining gate / next owner:** the isolated build and recovery request is verified. The installed app remains the earlier build with its live feedback session; replacing it was explicitly excluded. Dane owns timing/authorization of that replacement after preserving work; Codex owns installed-build/original-page acceptance afterward. Physical Mac sleep and the exact original weekend event chain remain untested; only the disposable guest renderer was frozen/resumed. Full broad release smoke and any public release remain separate work. `OHI-20261202-pagetweaker-react-preview` stays OPEN/MEDIUM until installed acceptance. Broader refactors remain deferred.

## Local React restoration repair — 2026-12-02

- Reproduced the hydration failure in an isolated Electron window using server-rendered React 19.2.6: restoring saved text on document load before deliberately delayed hydration produces React's hydration mismatch. This confirms a failure mechanism, not the exact trigger of the original weekend incident.
- Saved preview edits now pause on document load and in-page navigation. A **Restore preview edits** button lets the user restore after the page finishes initializing. No fixed timeout or framework-internal readiness guess is used. Breakpoint changes remain automatic once restoration is acknowledged. Clicking restore or editing before a page actually hydrates can still conflict with that page; this is not a universal React lifecycle detector.
- Style resets retain child nodes. Text resets reattach the original nodes rather than rebuilding HTML, preserving their listeners and React references in the tested fixture.
- Missing selectors and acknowledgement failures are visible, retain feedback, and offer retry. Handoff capture is blocked while restoration is pending/failed so its screenshot is not presented as matching saved preview evidence.
- Verification: `npm test` passes 33/33. `npm run test:react` passes eight integration groups against the actual source shell/preload: delayed hydration, DOM/listener/React control retention, selected reset and breakpoint switching, guest reload and export payload/capture, same-document navigation, missing targets, timeout/retry, and bridge disconnect cleanup. The integration runner uses a temporary profile and a loopback fixture; it does not open the installed app or any client page. React and React DOM are pinned development-only test dependencies.
- Remaining: exact original reconnect/resume event sequence, real-page acceptance, and packaged release verification. No package, installation, public release, live client page, or running installed session was changed. The installed build alignment item and broader backlog remain deferred. Operational issue `OHI-20261202-pagetweaker-react-preview` remains OPEN/MEDIUM pending installed-build acceptance; local mitigation is tested.

## Next app session: open fixes — 2026-12-02

Dane originally deferred these items. A later request authorized the focused local repair above, without installation or release. Canonical queue: Brain Vault `06-PROJECTS/Page-Tweaker.md`, dated 2026-12-02 sections. The entries below retain the original observations; the repair section records current verification.

- [ ] **PT-20261202-01: React preview compatibility.** Installed `v0.4.0-dev.1` displayed a hydration error overlay on `http://127.0.0.1:4188/history-of-mobile-advertising`. The mismatch included preview typography and caption changes. Dismiss exposed the page and left the existing handoff available. Exact trigger is unconfirmed; do not treat dismissal as a fix or assume a fixed delay solves hydration. Reproduce against installed and current builds with active style/text edits, reload/navigation, delayed hydration, and development-server reconnect/resume before choosing a repair. Operational issue: `OHI-20261202-pagetweaker-react-preview`, OPEN/MEDIUM.
- [ ] **PT-20261202-02: Preserve DOM during style resets.** `src/page-preload.cjs` restores `innerHTML` even for style-only targets in `restoreAllEdits` and the `restore` action. Separate style and text restoration; verify child nodes/listeners and page controls survive resets and breakpoint switches. This is a code-review risk, not a proven cause of the reported error.
- [ ] **PT-20261202-03: Report restoration failures.** `src/renderer.js` suppresses some `applyCurrentBreakpoint` failures on load/in-page navigation and can still report the page loaded. Show an actionable failure state and test recovery.
- [ ] **PT-20261202-04: Reconcile installed build.** The running installed app reports `v0.4.0-dev.1`; this repository records tested `v0.4.0-dev.3`. Confirm which local artifact to install when testing next; preserve the active session. No evidence yet that dev.3 fixes this incident.

Acceptance: React regression coverage with active edits across the lifecycle above; no hydration overlay caused by preview restoration; working controls and retained child DOM through style-only resets; accurate preview/export; visible restoration failures; appropriate contract and packaged UI verification. Preserve/export feedback before a clean reload, which intentionally clears work. The local HTTP endpoint was unreachable during diagnosis, so the incident was observed but not reproduced from a fresh load.

Existing follow-ups remain: representative bookmarklet/browser workflow checks, complex real-image merge seam quality, and release validation before any new public download. `PROJECT-COMPASS.md` has stale version statements to reconcile during release preparation. Signing/notarization is an accepted distribution limitation, not newly approved implementation scope.

## Image workspace drop and zoom — 2026-10-02

- Dropping a file on the main Image workspace opens it as a new source image through the normal source-opening flow. The separate sidebar return target continues to accept completed AI renderings for merge.
- Image zoom controls provide 50–400% of the fitted view in 25% steps, with a Fit reset. The workspace scrolls for panning. Change and protection boxes remain in image-relative coordinates while the image and drawing canvas zoom together.
- Local `v0.4.0-dev.3` verification: 33 contract tests and packaged UI smoke pass. The smoke checks zoomed image and canvas geometry, unchanged region metadata, drawing a box at 200%, Fit reset, and dropping a new source over an edited image. DMG integrity and strict packaged-app signature pass. DMG SHA-256: `6c352adcc074ea3177101dd83519d3f1d01d877cfeb3b065998ba22a8b97dd7b`. Public `v0.3.0` is unchanged.

## Image iteration typing, clipboard, and return-size repair — 2026-09-30

- Fixed per-box change text losing spaces: box text now retains the raw value while typing and trims only when validating or exporting.
- `START-HERE.md` now instructs the destination AI to check the actual exported file's pixel width and height against the original, and to disclose when its image tool cannot produce an exact-size file. Chat claims and preview dimensions are not treated as proof.
- The returned-image area has a Paste copied image button. Image clipboard paste on the Image tab also routes to the returned-image merge instead of replacing the source image; text fields continue to receive normal text paste.
- A returned file with different dimensions is identified by its decoded pixel size. For the same aspect ratio within 1%, PageTweaker offers an explicit resize-copy-and-merge action with an alignment warning. Different-shape files remain blocked from merging.
- Local `v0.4.0-dev.2` verification: 33 contract tests and packaged UI smoke pass, including a typed space, exported dimension wording, file drop, clipboard button and paste-event routing, optional resize, protected-pixel merge, and saved PNG. DMG integrity and strict packaged-app signature pass. DMG SHA-256: `a6b4d040c8ae335eb3ebd4bd01f4b0f2a85ed3fcc6648ebf810e6fff6410a4ca`. Public `v0.3.0` is unchanged.

## Image iteration usability update — 2026-09-30

- Each change box now has its own required instruction. An optional overall direction applies across boxes. The numbered instructions appear in `START-HERE.md` and the box records in `handoff.json`.
- The image handoff is disabled until a change box has its instruction. Existing image notes/markup can still use the earlier general feedback handoff when no image iteration box exists.
- The returned-image step is explicitly optional. A visible drop target accepts a returned image; local merge remains available when exact restoration is wanted.
- The Handoff tab explains why instructions may need to be sent beside the ZIP. They can be copied or dragged as plain text into a compatible chat composer. Dragging text into external AI chats depends on the destination app; copying remains the reliable path.
- Local `v0.4.0-dev.1` build verification: 33 contract tests pass; packaged UI smoke verifies distinct instructions in two boxes, handoff gating, visible copy control, prompt text drag data, a returned-image drop, merge, and saved PNG. DMG integrity and packaged app signature verification pass. DMG SHA-256: `5e67a9d8b3e7bef3fe838e29fca41f161e8c667bbd7e11c65d8b692ce30a663e`.

## Unreleased image iteration workflow — 2026-09-29

- Standalone local images now open an Image workspace for rough change and exact-protection boxes. Boxes can be moved, resized, nudged with arrow keys, or removed. A configurable blend width defines where returned pixels transition into the original.
- The image handoff ZIP includes the full-resolution original PNG, an alpha edit mask, a labeled preview, structured regions, existing image notes/markup when present, and destination-AI instructions. The instructions can also be copied directly from the Handoff tab.
- The user can bring a same-dimension AI rendering back into PageTweaker. The app merges the changed region locally, keeps protected and unmarked pixels from the original, offers original/merged comparison, and saves a PNG. Different-size results are rejected with an explanation; users must inspect the join for shifted content or poor blending.
- This is an unreleased local `v0.4.0-dev.0` build. The public `v0.3.0` release was not replaced. Verification: 33 contract tests and the final packaged UI smoke pass. The smoke checks exported original/mask/preview files, prompt content, mask alpha, exact protected and unmarked pixels after merge, and saved PNG output. The local DMG passes `hdiutil verify`; the packaged app passes strict ad-hoc signature verification. DMG SHA-256: `bfd57942cfb5ed219ec0e77cf35d9d88958772dda80c01a7cd3797e928a042c0`.

## Agent Startup

Before continuing work, read this file and the root `AGENTS.md`.

## Local installer improvement — 2026-09-15

- Added branded DMG artwork with a drag-to-Applications arrow, installation steps, and visible System Settings → Privacy & Security → Open Anyway guidance.
- Added offline `Install Help.txt` with first-launch instructions, official links, and a Chrome bookmarklet introduction. No automatic security changes or quarantine-removal launcher is included.
- The 760 × 740 canvas reserves space for Finder tabs and status bars. Native inspection caught and corrected clipping; the final mounted window shows the complete instructions and correctly positioned icons.
- Verification: 31 contract tests, full packaged-app smoke, final DMG integrity, mounted-app strict ad-hoc signature, native Finder visual check, and opening offline help in TextEdit all pass.
- Local artifact: `dist/AI PagePolish by PageTweaker-0.3.0-arm64.dmg`. SHA-256: `8fa8b4057a883aedf460e2e64f018a62adf151e7350c97adc6e10eb5419fecfb`.
- Public v0.3.0 was not replaced. The app remains ad-hoc signed and not Apple notarized. A clean downloaded/quarantined first-launch flow was not exercised; instructions were checked against current Apple documentation.
- Temporary native Computer Use timeout recovered through fresh inventory and app acquisition; recorded as closed `OHI-20260915-codex-native-ui-timeout`.

## Product state

AI PagePolish by PageTweaker is a working public macOS Electron application for previewing visual changes to local HTML artifacts and public web pages. The original artifact remains untouched. The user can select an element, test visual adjustments, attach explanation, and export a portable implementation handoff.

The current interaction model is:

1. Open or drop a local HTML artifact, image, `file://` URL, Safari `.webloc`, public URL, app URL handler target, or Chrome bookmarklet target. Clipboard screenshots can be pasted directly into the workspace.
2. Choose desktop, tablet, or mobile, then click an exact DOM element. Exact-element scope is always the default.
3. Optionally widen visual changes through the bottom selector bar to a repeated CSS class or all matching tags, such as all `h1` elements.
4. Preview typography, spacing, text color, background, and text changes immediately.
5. Reset an individual property or restore the active selector to its original values.
6. Pin an exact-element note or use the separate Markup tab for drawing.
7. Create one AI handoff ZIP, then drag its in-app file icon into an AI chat or copy the selectable full path.

Text replacement and pinned notes remain exact-element actions even when a broader visual selector is active. This prevents one heading's content from being copied across every matching heading.

## Naming decision and rebrand lock

External naming verification:

- Exact match `AI PagePolish` has not surfaced as an established GitHub repository name in indexed discovery results.
- The phrase `PagePolish` is already used by existing products, including RedKernel/Atlassian's `PagePolish` Confluence app and startup concept pages.
- Naming lock: ship public-facing material as `AI PagePolish by PageTweaker` (including app UI and release docs).

Current naming governance:

1. **Public brand:** `AI PagePolish by PageTweaker` is the active name in user-facing docs, product windows, and help surfaces.
2. **Legacy anchor:** retain `PageTweaker` in internal continuity references, migration notes, and technical identifiers until a separate go/no-go decision.
3. **Repository and protocol names:** keep the repository (`page-tweaker`) and URL scheme (`page-tweaker://`) stable for now to avoid migration and install breakage.

## Marketing teaser — 2026-09-10

- Applied the approved `22-50-14-045Z` README handoff: five heading replacements, with “Interations” corrected to “Iterations,” and removal of the duplicated introductory download block. The lower installation/download section and inline teaser remain intact.
- README publication: the approved MP4 and poster are stored in `assets/ai-pagepolish-teaser.mp4` and `assets/ai-pagepolish-teaser-poster.jpg`. A native GitHub video attachment replaces the older concept graphic near the top of the README, with inline playback rather than a download-only file link. Attachment: `https://github.com/user-attachments/assets/036bfd0e-2575-4c0e-8373-a6077cb61a58`. Raw captures remain excluded from Git.
- Produced a local 20-second, 1920 × 1080, 30 fps silent webpage teaser from the real v0.3.0 app. The sequence shows a headline adjustment, saved arrow note, exported handoff, and an editorial transition into a generic AI composer.
- Production source and storyboard: `marketing/teaser/`. Finished video, poster, player, web-assets ZIP, editable-source ZIP, and verification records: `out/teaser/` (local generated output, excluded from Git).
- Verified actual preview values of 64px font size and 22px bottom margin, exported annotation evidence, unchanged 44px demo source, complete browser playback, error-free decoding, and fast-start MP4 metadata. Video is 976,310 bytes.
- Rendered entirely locally. Cloud upload was rejected before transmission because raw captures contain local paths. Final video masks those paths; raw capture files remain local. No website or release was changed.

## v0.2.1 local changes

- Increased the startup gap between the blue drop-target eyebrow and the main headline to match the supplied visual markup.
- Added an image-specific Inspect state. When an image is open, irrelevant element typography and spacing controls are replaced by an overall **Notes for AI** field.
- Overall image notes are stored as page-level feedback and included in the handoff alongside markup.
- Disabled element inspection and the browser's ambiguous zoom cursor for standalone images. A crosshair now appears only while Markup is active.
- Added compact, numbered explanation callouts beside saved markup drawings so their meaning is visible in the preview and annotated screenshots.
- Source evidence: `page-tweaker-handoff-2026-09-10T12-37-26-973Z.zip`.
- Verification: 30 contract tests pass; packaged native smoke passes image input and image-mode notes; strict ad-hoc signature and DMG verification pass.
- Local v0.2.1 DMG SHA-256: `569789318870e9b7fe587b38f30a96545536fb5c37f2644997bd8c4552f2612a`.
- Local v0.2.1 blockmap SHA-256: `4314031e400569235ecdcf9192f1d3ea8c0d570a180a84a656c3cbd20729d251`.

## v0.3.0 changes

- Replaced the raw selected-element HTML shown in the Inspector with readable visible text. Users can edit any portion normally and may still type the supported simple formatting tags, including `<br>`, `<strong>`, and `<em>`.
- Added freehand, straight-line, arrow, rectangle, and circle markup tools. Tool choice is preserved in the AI handoff alongside each mark's coordinates, color, thickness, and explanation.
- Refined the title-bar hierarchy so `AI PagePolish` is primary and `by PageTweaker` is smaller and quieter.
- Tightened the startup promise to “Stop explaining. Show your AI.” and doubled the space before that headline.
- Verification: 31 contract tests pass; packaged native smoke passes readable-text replacement, safe typed formatting, markup tools and exported tool evidence, and the complete handoff workflow.
- Local v0.3.0 DMG SHA-256: `45e81e54ce380b867c890e26b325932b1b74c215c92e71b4fc00984f40c91cb9`.
- Local v0.3.0 blockmap SHA-256: `6d3219c02fd59e733c619fa0f87819323b8bd5b4efd0903cd373c1f6859ab032`.

## v0.2.0 local changes

- Renamed the user-facing app, packaged bundle, product documentation, bookmarklet label, help surfaces, and handoff messaging to `AI PagePolish by PageTweaker`.
- Kept the repository, npm package, application identifier, command, handoff archive prefix, persistent profile, and `page-tweaker://` URL scheme unchanged for compatibility.
- Refocused public copy on the core promise: open any page, show AI what should change, and drag back one complete visual brief.
- Documented the release transition from the previous `PageTweaker` name to `AI PagePolish by PageTweaker`.
- Verification on 2026-09-09: 28 contract tests passed; the packaged UI smoke passed the complete browser, editing, markup, breakpoint, protocol, persistence, and handoff workflow; the app's ad-hoc signature and DMG checksum verified.
- Local v0.2.0 DMG SHA-256: `325ec2328a67ce1c63c2aa0b5c9541f16a820d9e029043373fa86005cc53e9a6`.
- Local v0.2.0 blockmap SHA-256: `51f2da150eb5e3fbeac73070d713de3951e0603adfc03b5d1e144434653fef81`.
- Increased the visual space between the startup drop icon and headline.
- Added direct image input for PNG, JPEG, GIF, WebP, BMP, and SVG through file selection, Finder drop, app-icon opening, local paths, and macOS file associations. Clipboard images and screenshots are written to a temporary local PNG and opened through the same preview workflow.
- Packaged verification confirms both image-file drop and native macOS clipboard-image loading, followed by successful rendering in the embedded preview. The complete UI smoke, strict ad-hoc signature check, and DMG verification pass.

## v0.1.15 changes

- Added a persistent Inspector tip and live status guidance explaining that page controls work normally and Option-click selects them for tweaking.
- Reworked the Chrome bookmarklet into a shortcut-style draggable item with an illustrated Chrome bookmarks-bar target and clearer drag/copy instructions.
- Added Help guidance for interactive controls, protected pages, and the password-manager boundary.
- Added privacy-safe failed-request diagnostics that report only the failing origin and Electron network error, never passwords, request bodies, query strings, or tokens.
- Verified a successful real login at `https://portal.kre8media.com/` inside packaged PageTweaker. The protected session path works without weakening web security.

## v0.1.16 changes

- Made navigation page-aware. Normal links and application navigation create a separate feedback record for each URL; returning to a page restores only that page's edits at the active breakpoint.
- Scoped selectors, text changes, notes, markup, and annotated screenshots by page URL and breakpoint.
- Changed handoff schema to version 6. The ZIP organizes feedback into `pages` records and names annotated screenshots by page and breakpoint.
- Grouped drawing strokes into explicit markup items. A user can draw any number of circles, arrows, or lines under one explanation, then choose **Finish markup and start another**.
- Changing the markup color now automatically finishes the active markup item. The next stroke begins a new item in the selected color with a new explanation.
- Added a live `font-weight` Inspector slider from 100 through 900, including breakpoint/page persistence, handoff evidence, and a property-specific reset that leaves other controls unchanged.
- Replaced the startup overlay with a concise dark onboarding workspace. It presents a large drop target, file chooser, address-bar path, draggable Chrome bookmarklet, and a three-step explanation of dragging the finished handoff ZIP into an AI chat.
- Highlighted each property-specific Reset button only while that property differs from the selected element's original value.
- Tightened font-size, line-height, and letter-spacing slider ranges around practical values while retaining unusual existing page values. Line height is now represented as a unitless ratio rather than computed pixels.
- Applied the first real PageTweaker-to-PageTweaker handoff. The startup headline, explanatory copy, and spacing now reflect the exported evidence; the toolbar file action uses a standard folder icon and a new confirmed clear-page action returns to startup while discarding the loaded page and its feedback.
- Replacement content now safely previews a limited formatting set (`br`, emphasis, code, mark, subscript, and superscript), restores the original HTML correctly, persists across breakpoint changes, and remains visible as markup in the exported AI brief. Scripts, media, links, attributes, and structural tags are not inserted.
- Bare web addresses entered in the URL bar, such as `apple.com` or `www.apple.com/mac`, now open automatically through HTTPS. Explicit HTTP(S), `file://`, absolute/relative local paths, and standalone `.html` filenames retain their existing behavior.
- Added a browser-style Back button. It enables only after in-page navigation, uses the embedded page's real browser history, and restores the prior URL's saved edits and feedback. Opening a new starting target or clearing the workspace starts a new PageTweaker history boundary.
- Repositioned the public README around PageTweaker's actual category: a visual feedback, decision, and AI-handoff workspace rather than a CSS editor. The new narrative leads with the communication problem, explicitly separates what the product is and is not, explains the evidence-not-code handoff contract, and preserves the existing icon and primary concept image.
- Sharpened the public README opening around the familiar final-10% loop: stop repeatedly describing “a little bigger,” preview the desired result, and complete a clear three-step round trip from page to visual feedback to AI handoff.
- Added real startup, Chrome-shortcut, and handoff screenshots supplied from the packaged v0.1.16 app. Third-party Apple page screenshots were deliberately excluded from the public repository because they weakened the product positioning and added unnecessary third-party imagery.
- Improved packaged smoke isolation so an already-running installed PageTweaker window cannot be mistaken for the test window.
- Verification: 27 contract tests pass. Packaged smoke verifies safe formatted replacement content, the confirmed clear-page workflow, startup guidance and bookmarklet, practical slider ranges, modified-property reset highlighting, two-page navigation/restoration, grouped markup, live font-weight editing, and the complete version 6 handoff ZIP.

## Unreleased v0.2.0 changes

- Split margin and padding into independent top, right, bottom, and left controls. Each side previews, persists, exports, highlights, and resets without changing the other sides.
- Kept fixed breakpoint widths when the preview area is narrower, allowing the stage to scroll horizontally instead of shrinking wide pages to fit.
- Explicitly enabled native window resizing, maximizing, and full-screen expansion so more of a wide desktop preview can be exposed when the display allows it.
- Added the PageTweaker app icon beside the product name and version in the draggable header.
- Reduced the public README to one plain-language promise, one three-step workflow, the core visual-feedback capabilities, the draggable AI handoff, and essential installation/privacy boundaries. Developer detail is collapsed below the main product story.
- Added `.agents/product-marketing.md` as the durable positioning source: PageTweaker is a visual feedback tool for AI-built websites; the core promise is “Stop explaining. Show your AI.”

## v0.1.14 changes

- Changed the preview webview partition from `page-tweaker-public` to `persist:page-tweaker-public`, so PageTweaker has a durable Electron browser profile and can retain cookies after a user logs into a site inside PageTweaker.
- Updated the injected page bridge so common interactive controls pass through normally: links, buttons, inputs, textareas, selects, options, labels, summaries, contenteditable elements, and common ARIA controls.
- Added Option-click behavior for interactive controls: a normal click uses the page, while Option-click selects the control for PageTweaker inspection/tweaking.
- Added a draggable Chrome bookmarklet in the Help panel. Users can drag `Open in PageTweaker` to Chrome's bookmarks bar, then click it on any page to launch PageTweaker with that tab's URL.
- Added a click fallback that copies the bookmarklet launcher code for manual bookmark creation.
- Updated install/troubleshooting docs for authenticated pages and login-form behavior.
- Added regression tests covering the persistent partition, interactive-control pass-through, and bookmarklet markup.
- Verified `npm test`: 21 of 21 tests passing.

## Chrome Interaction Decision

Do not implement direct Chrome cookie copying into Electron. It is fragile, security-sensitive, profile-dependent, and likely to break across Chrome/macOS updates.

The chosen near-term direction is bookmarklet-first:

- PageTweaker exposes a draggable bookmarklet in the Help panel.
- The bookmarklet URL is `javascript:location.href='page-tweaker://open?url='+encodeURIComponent(location.href)`.
- The bookmarklet uses the existing `page-tweaker://` handler to launch the app from Chrome's current tab.
- This removes most copy/paste, drag-to-app, and "remember to open the Mac app" friction without asking users to install a Chrome extension.

A Chrome extension remains the later power-user path only if richer authenticated capture is needed:

- Chrome extension toolbar action: open the active Chrome tab in PageTweaker.
- Chrome context menu action: open or capture the current page in PageTweaker.
- Launch mechanism: use the existing `page-tweaker://` URL handler, with the current page URL encoded as a parameter.
- Authenticated capture mode: run in the already logged-in Chrome tab and package page context for PageTweaker instead of requiring PageTweaker to load the URL with Chrome's cookies.

This solves two user problems:

- Users do not need to remember to open PageTweaker separately or drag/copy URLs from Chrome.
- Users get a no-extension path now, while keeping the door open to a deeper Chrome integration later.

## Planned Chrome/Browser Work

Near-term bookmarklet follow-up:

- Manually verify dragging the bookmarklet from PageTweaker Help to Chrome's bookmarks bar.
- Manually verify clicking the bookmarklet on `https://example.com` opens PageTweaker through `page-tweaker://open?url=...`.
- Manually verify clicking the bookmarklet on a logged-in page opens the matching URL in PageTweaker and uses PageTweaker's own persistent session if that site has already been logged into there.
- Consider adding a click fallback that copies the bookmarklet code if clicking the link inside Electron is confusing.

Later capture-package behavior:

- Add a content script or injected script that captures URL, title, viewport, screenshot, selected DOM snapshot, and needed style evidence from the logged-in Chrome tab.
- Send that package to PageTweaker through a local/native channel or a temporary file opened by PageTweaker.
- Keep credentials, cookies, and auth tokens out of the package.

## Completed repair sequence

- Repaired the initial macOS app bundle and ad-hoc signing path.
- Removed the empty-state overlay after a page loads so the preview is interactive.
- Added direct local paths, `file://`, public URLs, Enter-to-open, address-bar drop, preview-space drop, and whole-window drop.
- Replaced reconstructed selector execution with exact clicked-node markers through the Electron webview preload bridge.
- Restored immediate live visual changes for sliders, colors, spacing, and typography.
- Restored text changes, pinned notes, freehand annotation, screenshot capture fallback, and portable export.
- Added page-change and reload confirmation with session clearing.
- Made pinned note markers follow their selected element while the preview scrolls.
- Added individual property resets and whole-selector restoration.
- Split Inspect and Markup into explicit tabs.
- Added markup colors, thickness, undo, individual stroke removal, and clear all.
- Added an exact-versus-repeated selector bar with visible affected-element counts.
- Added a visible runtime version and icon tooltips.
- Added `.webloc`, custom app-link, and app-icon opening support.
- Restored native macOS window dragging while keeping the browser-style controls interactive.
- Simplified the top bar to reload, address, file selection, and export; Enter loads the typed target.
- Added a concise How it works tab and a production application icon.
- Added a markup explanation that travels with `handoff.json` and `prompt.md`.
- Registered the installed app as an alternate HTTP, HTTPS, file, and PageTweaker URL handler without changing the system default browser.
- Replaced the screenshot-dependent export dialog with an automatic single-file handoff saved under `Downloads/PageTweaker Handoffs`.
- Added a Handoff tab with a native draggable file icon, selectable full path, Copy Path, and Show in Finder.
- Added `START-HERE.md` so the receiving AI understands that the ZIP is the complete brief, including previewed values, locators, notes, markup meaning, and drawing data.
- Added desktop, tablet, and mobile preview controls. Edits, text outcomes, pinned notes, and markup are stored and reapplied only at their recorded breakpoint.
- Attached each markup line to its own explanation, breakpoint, document coordinates, and nearby element locator; drawings now move with the page while scrolling.
- Rebuilt Inspector control rows so every Reset button explicitly names and restores one property without appearing attached to a neighboring control.
- Added native right-click Copy, Cut, Paste, and Select All context menus.
- Rewrote beginner-facing Help and the AI brief. Selectors and preview values are explicitly outcome evidence, not instructions to paste code or replace the real system architecture.
- Replaced breakpoint glyphs with standard monitor, tablet, and smartphone SVG icons.
- Made property reset refresh only its own Inspector control while leaving every other slider, color, and preview change untouched.
- Replaced breakpoint reloads with an acknowledged in-place restore/apply cycle. Exact-element and repeated-selector changes now remain isolated and persistent across size switches.
- Fixed exact locators that incorrectly began with `html:nth-of-type(0)` and therefore could not be restored.
- Replaced context-free markup overlays with full annotated page screenshots for each visited breakpoint.
- Standardized the visible product name and packaged app name as `PageTweaker`.
- Replaced the opaque square icon canvas with a real-alpha transparent master used by the app, DMG, Help, and handoff surfaces.
- Added synchronized hex fields beside the text and background color pickers. Pasted 3- or 6-digit hex values update the preview immediately.
- Made replacement text update in the preview while the user types; the separate Apply button is no longer required.

## Verification evidence

- `npm test`: 27 of 27 tests passing for v0.1.16.
- Packaged Electron smoke: interactive-control pass-through, Option-click selection, bookmarklet copying and protocol launch, persistent preview storage across a complete app relaunch, native window drag, breakpoint persistence, property-specific reset, clean reload, markup, local/public/file loading, ZIP inspection, annotated screenshots, and AI handoff passed.
- Local and downloaded GitHub v0.1.16 DMG SHA-256 match: `305a590902c75ba19cc1c106e359efa2c4adfffab10dd1c6d275c74be0e8d94d`.
- Downloaded v0.1.16 blockmap SHA-256: `a1ecb3496114273bc3873e376f817b02eba695ce6d5798451d8fa6e11557d06b`.
- `hdiutil verify`: v0.1.16 DMG valid.
- Mounted-app `codesign --verify --deep --strict`: passed.
- GitHub v0.1.16 is public with the DMG and blockmap assets.

## Architecture that matters

- `src/main.cjs`: Electron lifecycle, file/URL opening, `.webloc` resolution, version bridge, and export writes.
- `src/index.html`: app shell, toolbar, webview, side panels, persistent webview partition, and Chrome bookmarklet UI.
- `src/shell-preload.cjs`: safe shell IPC surface.
- `src/page-preload.cjs`: exact clicked-node markers, interactive-control pass-through, selector-scope discovery, scroll position reporting, live edit application, and original-value restoration inside the loaded page.
- `src/renderer.js`: session state, confirmation-safe loading, selector UI, live controls, notes, markup, screenshot composition, and export handoff.
- `scripts/after-pack.cjs`: ad-hoc signs the packaged macOS app and verifies the signature.
- `scripts/smoke-ui.cjs`: launches the packaged app and validates critical Electron/webview interactions through the Chromium debugging protocol.

## Current limitations

- The app is intentionally ad-hoc signed, not Developer ID signed or Apple notarized. macOS can warn about or block a downloaded build on first launch. Use only the documented per-app Gatekeeper exception for a trusted download; never disable macOS protections globally. Dane accepted this distribution tradeoff on 2026-09-07.
- PageTweaker does not inherit Chrome/Safari cookies or authenticated browser sessions.
- PageTweaker can now retain its own login cookies after a user signs in inside PageTweaker, but this is separate from Chrome's profile.
- Electron does not provide Chrome or Safari password-manager extension UI inside the PageTweaker webview. Use the password manager's standalone app or menu to copy and paste credentials; PageTweaker must not become a credential vault.
- The bookmarklet sends the current URL only. It does not capture Chrome's logged-in DOM, cookies, localStorage, IndexedDB, or auth tokens.
- Preview changes exist only in the current session and export bundle. They do not modify source code.
- Annotated screenshots capture the visible viewport at each visited breakpoint. Very long content outside that viewport remains represented through selectors, notes, drawing coordinates, and structured evidence rather than a stitched full-page image.
- The repository does not yet grant an open-source license.

## Next-session starting point

Start by reading this file and `AGENTS.md`. Begin with packaged v0.2.0. Manually validate dragging the bookmarklet to Chrome's bookmarks bar on representative public and protected pages. If the bookmarklet is not enough, plan the Chrome extension only for richer authenticated capture. Before publishing another release, run `npm test`, `npm run package:mac`, and `npm run smoke:ui`.

## 2026-09-04 login diagnostic

- The affected page is `https://portal.kre8media.com/`.
- Packaged v0.1.14 submitted the real form with a deliberately invalid diagnostic password and received the expected `Incorrect password` response. This verifies normal form pass-through and production login endpoint reachability from PageTweaker.
- Before final confirmation, the reported failure appeared limited to the successful-login response/session path. Diagnostics were restricted to the origin and Electron network error and never captured credentials or request bodies.
- Web security and portal session protection were left unchanged.
- A subsequent user-entered valid login succeeded in packaged PageTweaker. The login hot issue is resolved; no compatibility workaround or security change was needed.

## 2026-09-10 teaser pacing revision

- Revised the product teaser to 30 seconds: six seconds for the full webpage, click, and Inspector reveal; real text replacement and markup explanation typed character by character.
- Opening title is visible from encoded frame zero; matching poster updated.
- Verified real v0.3.0 export includes 64px headline, replacement “Make room for better ideas.” and arrow explanation “Move the button closer to the text.” Original demo HTML unchanged.
- Local H.264 1920×1080/30fps fast-start video decoded without errors; frame-zero and contact-sheet visual checks passed. Assets and editable production source updated.
- User approved GitHub browser access; the revised 30-second native attachment replaces the prior cut in the README. Attachment: https://github.com/user-attachments/assets/271ebbdb-21de-4a71-93f6-79f5dec65384.
