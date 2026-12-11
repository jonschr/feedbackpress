## Published 0.5.17 — December 11, 2026

[FeedbackPress 0.5.17](https://github.com/jonschr/feedbackpress/releases/tag/0.5.17) is published as normal Latest, tagged source 98ad57dad6b39e169c31925eeef889fcf18998ef. Early activity snapshot additions wait for the first complete issue list, preserving the sidebar scroll position through reload and cross-page ticket navigation. All 154 installable ZIP files match committed source. ZIP SHA256: 3de292cc98ca8d76e14731dec66a13bbbd610e93f0eef5113237e93f582d3a6c. ZIP, manifest and checksum assets downloaded from the draft and anonymously after publication match prepared bytes. All three public requests returned 200 with no observed throttling; assets passed before main advanced the updater feed.

Four controlled-Chromium intercepted suites pass on the release candidate: cross-page-list-position, activity-sync, independent-scroll and sidebar-toggle. PHP/JavaScript syntax, WordPress.Security and native normal/update-AJAX updater checks pass. Main Dev's registered native checker reads the live 0.5.17 offer. The known navigation-continuity back-navigation thread assertion fails identically on unchanged 0.5.16 and is disclosed in the release notes, not counted as passing. Prior live checks in the owner's existing Secure AI Now Chrome tab confirmed stable ticket coordinates. No real feedback writes, packaged update installation, service code/schema/configuration change or hosted deployment. Private build/download/check receipts: ~/Library/Application Support/FeedbackPress/private/release-0.5.17-20261211. Prior 0.5.16 release assets remain available for code rollback.

## Preserve sidebar position through early activity sync — December 11, 2026 (local working source)

Reproduced in the owner's existing Chrome Secure AI Now Cove tab: a saved list scroll near 1905px was replaced with 53px during reload. An activity response arriving before the first filtered list appended newly discovered tickets to an otherwise cold list, temporarily reduced its scroll range and overwrote the saved anchor. Snapshot additions now wait until the first full list is loaded. Existing rows remain eligible for background updates, and the normal initial list supplies the new tickets. The site's plugin resolves to the canonical Main Dev checkout.

Expanded cross-page-list-position fails against the previous handler and passes with the guard, exercising early activity/new IDs during a cold/private-cache handoff, short/tall pages, reload, delayed CSS/data/fonts, manual scrolling during refresh and sort/filter/pagination resets. activity-sync and independent-scroll pass; JS syntax and git diff --check pass. In existing Chrome, ticket 45 remained at y487 through reload and native-click navigation/reload kept ticket 42 at y592. No real feedback writes, preference reset or new browser session. A navigation-continuity failure at its back-navigation thread assertion (undefined versus 350, line 75) reproduces identically against unchanged release HEAD and is not counted as passing. Baseline harness/source: ~/Library/Application Support/FeedbackPress/private/test-sidebar-position-20261211. Screenshot: /tmp/feedbackpress-sidebar-position-fixed.jpg.

Both repositories were fetched without incoming commits. No service code/schema, publication, packaged installation or hosted deployment change.

## Published 0.5.16 — December 11, 2026

[FeedbackPress 0.5.16](https://github.com/jonschr/feedbackpress/releases/tag/0.5.16) is published as normal Latest, tagged source ddff20e15c9815d6802a38383e4737d16aa1adcd. Escape dismisses an open/loading ticket before its sidebar and preserves unsent replies. The shared ticket-close routine clears its matching fragment. All 154 installable ZIP files match committed source. ZIP SHA256: c8714d344c9b31a3434e05f428ddacb22ec29c842a612169cf8660581537f369. ZIP, manifest and checksum assets downloaded from the draft and anonymously after publication match prepared bytes; all public requests returned 200 with no observed throttling. Assets were verified before main advanced the update feed.

All five focused intercepted browser suites pass on the release candidate: sidebar-toggle, issue-keyboard, dock-persistence, comment-edit and mentions. PHP/JavaScript syntax, WordPress.Security and native normal/update-AJAX updater checks pass. Main Dev's registered native checker reads the live 0.5.16 offer. No packaged update was installed, no real feedback was written, and no service code/schema/configuration or deployment changed. Private build/download/check receipts: ~/Library/Application Support/FeedbackPress/private/release-0.5.16-20261211. Prior 0.5.15 assets remain available for code rollback.

## Escape dismisses the ticket before the sidebar — December 11, 2026 (local working source)

Escape now closes the selected/loading issue through the existing ticket-close workflow, preserves/reveals its open sidebar and focuses the sidebar dismiss button. A second Escape dismisses the sidebar. Attachment, mention, action-menu, edit and drag cancellation retain their existing priority. Matching ticket fragments are cleared in the shared close routine, including sidebar toggles. Unsent replies survive reopening.

The expanded sidebar-toggle regression fails against the previous handler and passes with the fix, covering a delayed detail response, undocked/docked/mobile tickets, focus, selection/fragment cleanup, two separate Escape presses and draft retention. Its old reply-count assertion was updated to the existing latest-comment behavior (reply counts open the latest comment rather than toggling the ticket). issue-keyboard, dock-persistence, comment-edit and mentions also pass with intercepted traffic; JavaScript syntax and git diff --check pass. Both repositories were fetched with no incoming commits. No service code/schema, real feedback, publication or deployment change.

# Published 0.5.15 — December 10, 2026

[FeedbackPress 0.5.15](https://github.com/jonschr/feedbackpress/releases/tag/0.5.15) tags a4954df000e3d5076b071cd198f9f83e8870284c. All 154 ZIP files match committed source; draft and anonymous public ZIP/manifest/checksum downloads match byte for byte. ZIP SHA256: 5fa1b5c96561c444a04a4251e99dd6b46f8c490d395505d9a05765768567044b. Public assets passed before main/the updater feed advanced. Native Main Dev and Phillips Foundation checkers read the live 0.5.15 offer.

The physical Git checkout is in Cove Main Dev's wp-content/plugins/feedbackpress. Phillips is active and linked directly to it. No service deployment, migration or real feedback changes. Validation scope and the installed-Chrome screenshot timing limitation are recorded below. Private publication artifacts: ~/Library/Application Support/FeedbackPress/private/release-0.5.15-20261210.

# 0.5.15 release validation — December 10, 2026

All 15 targeted browser suites pass: issue-anchor, issue-peek, issue-window, issue-resize, scroll-sticky, scroll-focus, sticky-notes, page-notes, text-changes, screenshot-pin, dock-persistence, mentions, comment-edit, write-queue and navigation-continuity. Requests/writes are intercepted. The screenshot suite passes all 12 scenarios in controlled Chromium after the installed-Chrome run exceeded the 180-second harness limit. scroll-focus now uses the visible return-number control when the issue is collapsed.

PHP 8.1/JavaScript syntax, WordPress.Security and native normal/update-AJAX updater checks pass; the updater modes also pass after relocating the canonical checkout into Cove Main Dev. Phillips Foundation is active and links directly to that checkout. No service code/schema or production deployment is required. Private artifacts/logs: ~/Library/Application Support/FeedbackPress/private/release-0.5.15-20261210.

# Published 0.5.14 — December 7, 2026

[FeedbackPress 0.5.14](https://github.com/jonschr/feedbackpress/releases/tag/0.5.14), tagged source `4c308a75618eadc4f2231363e93804e369c7d8d1`, packages only the default date view and durable order/view preferences. All 154 ZIP files match committed source. Draft and anonymous public ZIP/manifest/checksum downloads match byte for byte. ZIP SHA256: `24be5ffd2d421f889d5dc4366668633854b84d5b8615bc1798cbf72912b2c110`. The canonical update feed targets 0.5.14. Staged-source list-views, completed-sort and filter-row browser checks pass; PHP sorting and syntax/whitespace checks pass. Unrelated placement-cursor and agent-policy work remains uncommitted and excluded. No service deployment, database migration or installed-site package replacement. Artifacts and download receipts: `/tmp/feedbackpress-release-0.5.14-20261207`.

# Default issue chronology — December 7, 2026

Fresh views use Issues by date with Last edited: newest first. Explicit order/scope/grouping choices persist per site in localStorage; existing session choices remain honored when no durable preference exists. Only those three settings enter durable storage; search, status selection, folds and navigation position retain their existing tab lifetime. Completion ordering restores Done for a new tab without a saved status filter.

PHP list-orders, installed Chrome completed-sort/filter-row, and controlled Chromium list-views/page-groups pass, covering initial chronology, legacy tab settings, reload/new-tab preferences, all six sort orders, date folds and narrow layouts. JS syntax and whitespace checks pass. All browser HTTP is intercepted; no live feedback writes or release publishing.

# Published 0.5.13 — ticket access after page removal, December 4, 2026

[FeedbackPress 0.5.13](https://github.com/jonschr/feedbackpress/releases/tag/0.5.13), tagged source `735063f`, is published. All 154 installable files match committed source; uploaded draft and anonymous public ZIP/manifest/checksum assets match byte for byte. ZIP SHA256: `dc09a8c9dc9d1ad0c265bae8240f93b9d89dbebd49e5532cd74aea7d0caf553e`. Public downloads passed before advancing the canonical update feed.

Shared ticket links use the site root instead of the original page URL. A directly linked ticket stays open after a redirect, with target resolution limited to the original page. Passed `unavailable-pages.cjs`, `issue-review-links.cjs`, `query-navigation.cjs`, `navigation-continuity.cjs`, `anchor-fingerprint.cjs`, native `agent-ticket-links.php`, updater normal/AJAX boot, PHP/JS syntax and WordPress.Security. Browser/service fixtures intercept their traffic; unavailable-page cases include simulated legacy/sidebar redirects, private notes and reload.

Installed the verified ZIP on Phillips Foundation's remote review site (`phillipsfoundation-dev.sitedistrict.com`) through its authenticated WordPress plugin upload/replace flow, and on its local Cove copy using WP-CLI. Remote ticket 9 opens from the site root with the existing conversation/private note; served `review.js` matches the release SHA256. All 154 local plugin files match and the plugin remains active. A new incognito shared-link check stopped at SiteDistrict's human-verification challenge before WordPress; guest acceptance on that host is unverified. No feedback writes, service deployment or database migration were performed. Prior 0.5.12 public assets and a private local plugin backup provide code rollback.

Private receipts: `~/Library/Application Support/FeedbackPress/private/release-0.5.13-20261204T224250Z`.

# Published 0.5.11 — December 4, 2026

Plugin [0.5.11](https://github.com/jonschr/feedbackpress/releases/tag/0.5.11), source `378ce3b43cd8711bbdb1aec1e72e34e27dc30b1f`, adds existing site users to mention suggestions and supports literal `@email@example.com` recipients without prior comments or an account. Companion service 0.1.9 is deployed, passes all 92 production-based Linux checks, and has the refreshed notification functions. Existing table/media/configuration hashes are preserved. The unrelated standalone-client work is excluded.

All 154 ZIP files match committed source; ZIP SHA256 `ccd88c476d33113bf90cf6ebe1fe1d49652ab4cff3bf3c4ac4cc1de0a71e61fd`. Draft and anonymous public downloads match; assets were public/verified before the canonical updater advanced. Desktop/touch mention, comment-edit and write-queue fixtures, isolated PHP recipient validation, PHP 8.1/JS syntax, WordPress.Security and native normal/update-AJAX updater checks pass. The canonical feed and native Main Dev/Harrison checks offer the verified release; both source links load runtime 0.5.11. No real test email was sent. Private release/deployment receipts: `~/Library/Application Support/FeedbackPress/private/mention-release-20261204`.

# 0.5.11 release validation — December 4, 2026

Desktop and touch mention fixtures pass, including keyboard/ranges, retry/draft restoration, private exclusion and narrow-screen positioning. Isolated PHP recipient tests verify server-resolved site users, stripping forged browser recipient fields and mention limits. The development service passes all 93 Linux tests with captured mail, including first-time email/site recipients in both notification modes, retry deduplication and opt-out. The production-branch service candidate is validated separately before activation. No real test email is sent.

# Published 0.5.10 — December 4, 2026

[FeedbackPress 0.5.10](https://github.com/jonschr/feedbackpress/releases/tag/0.5.10) tags source `bf0ba2f9193d6a145e3f0e64dabf60eb20a64d52`. The connection error now advises the site administrator to check for a plugin update, retaining unsaved-work reassurance, retry guidance and HTTP 503 behavior. A simulated DNS failure passes without real HTTP or stored-data writes. PHP 8.1 syntax, WordPress.Security PHPCS and native normal/update-AJAX updater checks pass. This copy-only change did not require a browser-suite rerun.

All 154 ZIP files match committed source; ZIP SHA256 `48b3d818b302f574d31e7ba96e57926be004e264b9d83242010ae240d415497d`. All three draft and anonymous public ZIP/manifest/checksum downloads match byte for byte; public downloads return HTTP 200 without observed throttling. Main advanced only after public assets passed. The canonical feed and native Main Dev/Harrison checks return the verified 0.5.10 release, and both source links retain runtime 0.5.10. No service-domain change, hosted deployment, credential/data migration or packaged-site replacement occurred. Private receipts: `~/Library/Application Support/FeedbackPress/private/release-0.5.10-20261204T065620Z`.

# Published 0.5.9 — December 3, 2026

[FeedbackPress 0.5.9](https://github.com/jonschr/feedbackpress/releases/tag/0.5.9) tags source `020840810d9743080cc1e06081394df3a38633a7`. All 154 installable ZIP files match committed source. ZIP SHA256: `288838ff43bec7448d47e2018fb731e8450e3ef4552615d9b9115ee30b7a0872`. Draft downloads and all three anonymous public ZIP/manifest/checksum downloads match byte for byte. Public assets return HTTP 200; only after those checks was main advanced to the 0.5.9 updater metadata. The canonical feed returns the verified 0.5.9 ZIP URL, and native WordPress checks on Main Dev and Harrison read that live feed successfully. No throttling was observed.

Both source-linked sites load runtime 0.5.9 and retain their existing plugin links. No packaged installation was replaced and no site content, feedback, settings, schema or separate hosted service was changed by this release. Companion service 0.1.8 was already deployed before this publication. Eleven Chromium correctness fixtures, PHP list-orders, native normal/update-AJAX updater checks, first-party PHP 8.1/JavaScript syntax and WordPress security checks pass. Safari/Firefox and the existing installed-Chrome first-open timing limit were not re-certified. Private release artifacts, manifests, downloads and logs: `~/Library/Application Support/FeedbackPress/private/release-0.5.9-20261204T043119Z`.

# 0.5.9 release validation — December 3, 2026

Final versioned source passes eleven intercepted controlled-Chromium fixtures: list-views, completed-sort, filter-row, cross-page-list-position (with a folded date), anchor-confidence, anchor-fingerprint, target-recovery, sticky-notes, page-groups, list-navigation and navigation-continuity. PHP list-orders, all first-party PHP 8.1 and JavaScript syntax, WordPress.Security PHPCS and whitespace checks pass. Native Main Dev updater checks pass in both normal and update-AJAX boot under PHP 8.1; synthetic update data remains in memory and no update was installed. Open/Closed counts use 13px/11px text on tighter 16px lines. No real feedback or provider delivery was used by these fixtures. Safari/Firefox and the documented installed-Chrome first-open timing limit were not re-certified.

# Collapsible date sections — December 3, 2026 (working source)

Date headers now use the same full-header chevron control, animated grid fold, inert hidden rows and reduced-motion behavior as page headers. Tab preferences remember folds by timestamp kind and local calendar day, independently of sort direction and page scope; private-only date keys are excluded. Keyboard issue navigation expands the destination group. Existing page folds use the same state-update function.

Controlled-Chromium `list-views` passes all six orders plus whole-header/Enter/Space interaction, fold persistence after reload, Created/Last edited/Completed isolation, unknown dates, Current page/reverse-order retention, keyboard destination expansion, reversible animation and private-date exclusion. Rendered desktop, 390px and 320px fixtures were inspected. `page-groups` passes unchanged. The expanded `cross-page-list-position` passes with a date already folded through delayed page/style/font/data loading, late growth in an expanded group, manual scrolling and explicit resets. PHP list-orders, JS syntax, whitespace and Impeccable layout detection pass. All fixture requests were intercepted; no real tickets were changed.

# Click-time sidebar handoff and late reflow — December 3, 2026

Cross-page ticket/page-link navigation now persists the list view/cache at click time and freezes further departing-document saves/restores/renders until navigation or new user input. A regression that resets the old scroller in pagehide failed with saved scroll3210 becoming0; the corrected handoff preserves its first painted position. Native scroll anchoring is restored for date lists so late row growth above the viewport does not shift reading context; page-group folds retain their established pixel behavior. Hidden folded rows cannot become saved reading anchors.

Controlled Chromium passes cross-page-list-position (native clicks, late metadata growth, unload reset, delayed CSS/font/data, privacy and held sort/filter/pagination resets), navigation-continuity, list-navigation, page-groups, scroll-focus and job-restore-navigation. Live Harrison checks used Created newest first: native66→65→66 clicks retained scroll762.000061 and identical visible-row offsets, including with the underlying About page scrolled800px. Scrolling the list farther and opening63 on another page retained scroll1262.000122 and the same visible rows/offsets. No real feedback was edited or created.

# Sidebar date/order/navigation changes — December 3, 2026 (working source)

Changing any ticket order switches to Issues by date across the project. Flat and Current page views render local-calendar day sections from the selected created/last-edited/completed timestamp; page grouping stays manually available. Both completion orders enable Done immediately, including its checkbox and summary before delayed responses; other orders retain that selection. The filter row combines search/view/status/order, while the header contains logo, stacked Open/Closed counts and the three issue actions. Geometry and interaction fixtures cover 400px desktop sidebar, 390px and 320px, with compact selected/total status summaries on narrow layouts.

Cross-page navigation preserves the loading scroll range, the latest manual scroll during a populated-list refresh, and public-row reading context through late CSS/font/date-heading reflow. Private issue IDs/content are excluded from the added persistent row anchor. Deliberate order/filter/pagination resets invalidate the old position before queued scroll events can recreate it. A held reverse-order regression reproduced scroll 4662 instead of 0 before the fix; expanded reset and original navigation cases pass afterward.

Two demonstrated false-approximation paths are fixed: stale generated landmark selectors can recover a globally unique exact-text/resource identity within the same landmark kind; exact late recovery clears only that positioning job’s obsolete notice. Duplicate identities, missing-footer versus identical-header cases, hidden nodes and textless positional matches remain conservative. `anchor-confidence`, `anchor-fingerprint` and `target-recovery` pass in controlled Chromium, with no feedback writes.

Combined controlled-Chromium fixtures pass: list-views, completed-sort, filter-row, cross-page-list-position, list-navigation and navigation-continuity. Agent layout checks also cover review-design and status-drawer. PHP list-orders, JS syntax and whitespace checks pass. All fixture feedback writes are intercepted.

Harrison's local `wp-content/plugins/feedbackpress` is symlinked to this checkout at the owner's request. Its former 0.5.8 package is retained under `~/Library/Application Support/FeedbackPress/private/harrison-linked-dev-20261204T034009Z/feedbackpress-package`; activation, settings and connection hashes are unchanged. A real browser check confirms current date-view/filter/header controls load, with no sidebar overflow. This working source has not been published as another plugin release. The separate service change excluding pin-only moves from `updated_at` is now deployed as 0.1.8; see the service-plan deployment receipt. All 89 Linux verification tests and explicit page-note conversion/reattachment checks pass.

# Published 0.5.8 and Harrison installation — December 3, 2026

[FeedbackPress 0.5.8](https://github.com/jonschr/feedbackpress/releases/tag/0.5.8) tags source `7eedfa953089e092518c76e9babbe875a6226725`. All 154 installable ZIP files match committed source. ZIP SHA256: `cf70d09354162dcee6bfa665a45303b52052e4710207b86e2afd881da3395dfc`. Draft downloads and all three anonymous public ZIP/manifest/checksum downloads match byte for byte; public assets and the canonical updater feed return HTTP 200, with the feed advertising 0.5.8. No throttling observed. Main's updater metadata advanced after public assets passed verification.

Harrison Jet Guns received the verified public package through WP-CLI. Its previous 0.5.7 package matched the earlier release and was backed up privately before installation. All 154 installed hashes match 0.5.8; plugin activation, the active-plugin list, site URL and settings/connection hashes are unchanged. Native normal/update-AJAX updater checks pass both on Main Dev and the installed Harrison package. First-party PHP 8.1/JavaScript syntax and the WordPress security profile pass; existing CLI/dependency deprecation notices remain separate from failures. Earlier interaction/JPEG checks are recorded below.

The live Harrison browser loads 0.5.8 assets and numbered dots with no stored marker preference. Switching to sticky notes loads the bundled Nunito and sidebar logo, opens an existing ticket, and preserves its pin coordinates exactly. The check closes the ticket/sidebar, restores dots and the original absent preference, and closes its temporary tab. No feedback was created, edited or deleted. No service deployment or schema migration was needed. Safari/Firefox and the previously documented installed-Chrome timing issue were not re-certified. Private package/download/backup/state/browser receipts: `~/Library/Application Support/FeedbackPress/private/release-0.5.8-20261204T032107Z`.

# Numbered-dot default and main integration — December 3, 2026

Fresh browsers use the original numbered dots; explicit sticky-note and numbered-pin preferences remain stored per site. The sidebar footer still switches between both presentations. `sticky-notes.cjs` now checks the fresh default, opts into sticky notes, reloads to verify persistence, and retains its full sticky interaction coverage. `pin-drag.cjs` explicitly selects sticky mode for its paper-sway assertions; `local-first-work.cjs` exercises the dot default. Page-note dots explicitly receive pointer events inside their non-interactive rail. Usage/product/design documentation and the Unreleased changelog reflect both modes; no plugin version, update feed, or release tag changes.

Fresh checks pass: installed Chrome `sticky-notes.cjs`, `pin-drag.cjs` and `local-first-work.cjs`; controlled Chromium `page-notes.cjs` and `instant-interactions.cjs` (11–17 ms for cached opens/status). The page-note fixture opts into sticky mode only for its final paper-tooltip/text-anchor checks, after exercising the original-dot stack. JS syntax and whitespace checks pass. All API writes were intercepted.

# Local interaction and screenshot simplification — December 3, 2026

Three passes through transport, rendering, and recovery:

- Uploads have a separate request lane from JSON writes, with shared request-start pacing and Retry-After cooldown. Pin-target changes reuse the existing optimistic work queue, including revision checks, failure rollback, retry, and navigation recovery. Visible issues remain usable if their detail-cache entry was evicted.
- Removed redundant marker/layout work when opening issues, retained unchanged presentation controls, reused exact timestamp formatting, and avoided creating offscreen element-marker DOM. Scrolling restores markers; selected markers and page-note stacks remain available.
- Browser storage writes are ordered per job and snapshot file descriptors before reading bytes, preventing an old save from resurrecting removed work. Successful screenshot capture clears its timeout.

Intercepted Chrome checks pass: `local-first-work.cjs` (held upload permits independent pin/status/reply saves; local pin release before target acknowledgment; evicted detail-cache entry; slow file snapshot followed by removal), `screenshot-pin.cjs` (12 desktop/mobile/high-DPI/layout/capture-failure cases), `page-notes.cjs`, `passive-pins.cjs` (including offscreen removal/scroll restoration), `sticky-notes.cjs`, `inline-edit.cjs`, `anchor-fingerprint.cjs`, `pin-drag.cjs`, and `closed-time.cjs`. Queue, navigation, and storage recovery were also exercised with `write-queue.cjs`, `upload-navigation.cjs`, and `job-restore-navigation.cjs` during these passes. Fixture assertions that previously measured an entire sticky paper now measure its numbered pin anchor; queued target assertions wait for acknowledgments separately from immediate local movement.

Automatic screenshots upload as `screenshot.jpg`, MIME `image/jpeg`, with actual JPEG signature bytes, quality 88 and an opaque white background. An actual 15,127-byte browser capture passed through the local service's `processImage` with `screenshot:true`; output remained JPEG (15,209 bytes). No service source change was needed. Existing/manual PNG attachments remain supported.

The full 200-issue/600-section `instant-interactions.cjs` fixture passes with the installed Playwright Chromium headless shell selected through `FEEDBACKPRESS_TEST_BROWSER`: cached opens/status painted in approximately 12–17 ms while detail responses waited 900 ms, and upload failure/retry/navigation did not duplicate text or media. The default installed Chrome 158 executable failed the 100 ms wall-clock limit on this machine (roughly 1–2 seconds for a cold open); one trace showed a 2.2-second handler with about 41 ms of thread CPU. The controlled Chromium result does not establish a Chrome 158 timing pass. All service traffic was intercepted; no live feedback, release, or deployment was changed. Safari and Firefox were not run.

# Published 0.5.7 — December 2, 2026

[FeedbackPress 0.5.7](https://github.com/jonschr/feedbackpress/releases/tag/0.5.7) tags source `21f1633664722e2de58e9e5390ac2bcf4536fb6b`. All 150 installable ZIP files match committed source. ZIP SHA256: `b6d96054e703f26500a0ec4a5e0b96c8dc4392a8878002b393aa7c1ba761e7f0`. Draft assets and all anonymous public ZIP/manifest/checksum downloads match byte for byte; public downloads returned HTTP 200 without observed throttling. Native normal/update-AJAX updater checks pass for 0.5.7 metadata without installing an update. PHP 8.1 runtime syntax and the WordPress security profile pass. No service deployment or database migration is required; no real profile or feedback was changed by release checks. Source-linked sites follow this checkout; packaged sites use the existing update feed. Private artifacts/receipts: `~/Library/Application Support/FeedbackPress/private/release-0.5.7-20261202T213404`.

# Release candidate 0.5.7 — incomplete WordPress profile recovery, December 2, 2026

- `php tests/incomplete-profile.php`: missing/malformed native email, name/email validation, duplicate-email recovery, authorization, current-user-only profile updates, complete-profile refusal and the pre-HTTP service actor guard. Standalone storage/HTTP doubles; no real account, feedback or email changes.
- `NODE_PATH=<test-tools>/node_modules node tests/incomplete-profile.cjs`: desktop/light and mobile/dark rendering, no feedback requests before completion, dismissal/reopening, native email validation, duplicate-email retry with retained input and successful reload. All HTTP intercepted; screenshots inspected.
- Existing `anonymous-review.cjs` passes guest reading, verified contributions, reply/file preservation, private identity guards and mobile layouts. `activity-sync.php`, `rate-limits.php`, `list-orders.php` and `page-titles.php` pass. The rate-limit fixture supplies the new complete-native-profile predicate.
- Pearman native WordPress read-only check: an in-memory missing-email user yields `profile_required`, an incomplete-profile config without private identity, and no remote HTTP. Profile-save permission rejects a missing nonce; the real complete administrator bypasses the prompt. No saved account or feedback changes. PHP/JS syntax and diff whitespace checks pass.
- Cove's local site-specific login preference selects user ID 81 (`jonschroeder`) for Pearman when no user is supplied. The installed CLI is backed up under `~/Cove/Backups/cove-before-pearman-login-20261202.sh`; a Cove upgrade can overwrite this preference. No plugin release or service deployment performed.

# Published 0.5.6 — December 2, 2026

[FeedbackPress 0.5.6](https://github.com/jonschr/feedbackpress/releases/tag/0.5.6) tags source `608388b441773a55c454938b44e7bbed5c162273`. All 150 installable ZIP files match committed source. ZIP SHA256: `ac7dc2c19d8e9901aaab156495a08135d216ef9d0cb8a3a79419484798577544`. Draft downloads and anonymous public ZIP, manifest and checksum assets match byte for byte; all three public downloads returned HTTP 200 without throttling. The source update manifest advertises 0.5.6 and the verified ZIP URL. The Law Spot's full runtime matches the release after a metadata-only update, with settings/feedback preserved. Source-linked sites follow the checkout and other packaged sites receive the existing updater offer. No service deployment or database migration was performed. Private artifacts/receipts: `~/Library/Application Support/FeedbackPress/private/release-0.5.6-20261202T162051`.

# Published 0.5.5 — December 2, 2026

[FeedbackPress 0.5.5](https://github.com/jonschr/feedbackpress/releases/tag/0.5.5) tags source `c04cb5b90d33cfce1526475b50153a461093bb6d`. All 150 installable ZIP files match that committed source. ZIP SHA256: `e8448af08fab57912d13322f751d715c74d7f42c27c007e6ea353ad32acfdf58`. Uploaded draft assets and anonymous public ZIP, per-file manifest and checksum downloads match byte for byte; all public downloads returned HTTP 200 without throttling. The source update manifest advertises 0.5.5 with the verified ZIP URL. Law Spot's 150 runtime files match the release after a metadata-only update; its code was already installed and its settings/feedback were untouched. Source-linked development sites follow the checkout; other packaged sites receive the normal updater offer. No central service deployment or database migration was performed. Private artifacts/receipts: `~/Library/Application Support/FeedbackPress/private/release-0.5.5-20261202T143915`.

# Published 0.5.2 — November 21, 2026

[FeedbackPress 0.5.2](https://github.com/jonschr/feedbackpress/releases/tag/0.5.2) tags source a19ae0b0b54440ba53e379d31c6963deb988899f. The installable 150-file ZIP has SHA256 a3a88b5004613737b90d5150d23d4a357d6558e2f11c33c6721bd687f215c7a4. Downloaded draft assets and all anonymous public ZIP/manifest/checksum assets match byte for byte; every packaged file matches the committed-source manifest. No throttling was observed. Main was pushed only after public downloads passed verification. The canonical JSON updater now returns 0.5.2 with the matching verified ZIP URL. Source-linked development sites follow the checkout, and packaged installations receive the existing updater offer; no physical package replacement or automatic installation is claimed.

Companion service 0.1.6 is pushed/deployed from 3006a92e9543d00b91cbe3df73492753f8620f34. Its 62 isolated checks pass; the guarded migration preserved all original rows/media and protected configuration hashes. API health/readiness/capabilities pass, and the normal notification timer succeeds with Central quiet hours active. Plugin release checks below pass nine intercepted Chrome suites and 17 static/native checks. No deliberate real test email or feedback write was performed. Private build/download/check/deployment evidence: ~/Library/Application Support/FeedbackPress/private/release-0.1.6-0.5.2-20261121.

# Release checks for 0.5.2 — November 21, 2026

The versioned candidate passes nine intercepted Chrome suites: issue-window, issue-resize, latest-comment, list-summary, page-notes, sidebar-layout, thread-reveal, tooltips and private-reply-counts. Coverage includes newest-comment timestamp selection and cross-page opening, manual scroll stability, temporary size reset, pointer/touch/keyboard resizing/cancellation, hover-only corner controls without footer padding/tooltips or Reply interception, pin overlap without auto-moving/shrinking, fixed docking on both sides, mobile bounds/layering, privacy/count isolation, retained drafts and existing navigation. No real feedback/email was written by browser fixtures.

First-party JS syntax, all first-party runtime PHP syntax under PHP 8.1, and the WordPress security profile pass. Main Dev passes native normal/update-AJAX update-checker tests against 0.5.2 metadata, without installing an update. The existing first-open latency limitation remains; Safari/Firefox and a full unrelated PHP/browser rerun are not newly certified. Private logs: ~/Library/Application Support/FeedbackPress/private/release-0.1.6-0.5.2-20261121. Publication and public-asset verification are still pending at this checkpoint.

# Published 0.5.1 — November 20, 2026

[FeedbackPress 0.5.1](https://github.com/jonschr/feedbackpress/releases/tag/0.5.1) tags source `626c5d3679c024e641063bf245ca5e85a5791953`. The installable ZIP contains 150 files built from committed bytes and has SHA256 `666f2b811958c72e4d58ad0822c5dd41234b23f7dcad952548fa0b8a40f74297`. Downloaded draft assets match the committed-source package and every manifest entry. After publication, the ZIP, manifest and checksum assets were downloaded anonymously over HTTP 200 and match byte for byte, with no observed throttling.

Only after the public assets passed verification was main pushed with updater metadata. The actual public JSON feed returns 0.5.1 and its matching installable ZIP URL over HTTP 200. Native normal/update-AJAX updater checks and release checks follow below. No physical WordPress installation was replaced or package installation claimed for this patch; Main Dev and other existing source links follow the working checkout. Hosted installations receive the existing updater offer. No service deployment, schema migration or real feedback/email write was performed by the release checks/publication.

# Release checks for 0.5.1 — November 20, 2026

All 16 selected intercepted Chrome suites pass: bootstrap-loading, review-access, sidebar-startup, environments, overlay-sharing, page-notes, pin-drag, tooltips, text-preview-markup, text-changes, text-controls, status-drawer, review-pause, sidebar-layout, screenshot-pin and security-rendering. These cover the environment drawer and permission boundaries, loading/error handoff, current-state appearance icons/tooltips, attempted-drag-only text hint, native page-note cursor, exact BR markup restoration, immediate selection rings, existing layout/navigation and all ten real screenshot-renderer scenarios.

The first sidebar-layout run failed its obsolete total-SVG count because the hidden environment controls now reside in the footer. Replaced that implementation count with hidden/unauthorized environment checks; the compact-footer geometry and original desktop/mobile layout, navigation, scroll and style-restoration checks remain. The full suite rerun passes. Initial failure and successful rerun are retained privately.

First-party JavaScript syntax and ESLint pass. All 11 first-party runtime PHP files pass syntax checks under supported PHP 8.1, the WordPress security profile passes, and whitespace checks pass. Main Dev passes native WordPress normal and update-AJAX updater tests against matching 0.5.1 metadata; those tests intercept the feed and install no update. Full WPCS style compliance and a fresh full PHP regression run are not claimed for this frontend patch.

No service update or schema migration is required. Browser requests in these release suites are synthetic; no real feedback or email was written. Existing first-open latency limitations remain; loading feedback is not a speed guarantee. Safari/Firefox were not re-certified. Private logs and package evidence: `~/Library/Application Support/FeedbackPress/private/release-0.5.1-20261120T225359Z`.

# Published 0.5.0 — November 20, 2026
[FeedbackPress 0.5.0](https://github.com/jonschr/feedbackpress/releases/tag/0.5.0) tags source `c5f7984965dd46a91a28a65249e7549b1ee06de9`. The installable ZIP has 150 files and SHA256 `c734d5122058945c3b65389e488c6f135d998c10e0139e1b75180006fef575a5`. Draft assets were downloaded and byte-verified; the published ZIP, manifest and checksum assets were then downloaded anonymously and byte-verified before pushing main's updater metadata.

The exact ZIP installed successfully on disposable Cove QA. All 150 installed hashes match the manifest, active-plugin/settings/connection hashes are unchanged, and installed normal/AJAX updater tests pass. Local Laurel remains active at 0.5.0 through its existing source symlink, with unchanged FeedbackPress settings/connection hashes; final served review/access JS and CSS match source over HTTP 200 with no throttling. The prior Laurel install and QA package are retained privately for rollback. Hosted WordPress installations are not automatically replaced by publishing this release; use the existing updater and clear page/asset caches after installation.

All 70 intercepted Chrome functional fixtures pass after reviewed fixes/reruns. Coverage includes page-note placement/conversion/contrast/clearance, inline editing and Escape handling, statuses/sorting/timestamps, author attribution, hostile text, exact navigation/scroll restoration, screenshots/video, private notes, review access and queued upload recovery. The screenshot suite caught a real page-note regression: the newly positioned page-note anchor was stamped into captures. Capture now stamps only element-bound targets; all ten real-renderer scenarios pass with the original pixel/geometry assertions. Earlier Pending entries below are chronological development receipts included in this release.

Eight initial browser failures are retained privately with rerun results. Fixtures now accommodate the page-note drop area, legitimate avatar markup, yellow private-note color/labels, page-note menu actions and active-row deselection. Navigation measures the live list atomically rather than a detached element replaced by a background read; exact position/order assertions remain. The activation fixture supplies the two WordPress stubs already required by its tested code.

The 38 native/lint/security checks pass under supported PHP 8.1, including original/reply author routing and forged-target denial, private counts, account setup/access, invitation accounts with temporary-user cleanup, email verification/revocation, agent helpers and normal/update-AJAX updater boot. All 42 first-party runtime/test PHP files pass syntax validation. First-party JS syntax, ESLint, the WordPress security profile and whitespace checks pass. Full WPCS style compliance is not claimed; its established formatting backlog remains.

WebKit 27.2 passes full list navigation and keyboard shortcuts. An initial run used an incompatible cached browser and timed out; installing the build matching the existing Playwright runtime resolved that setup issue. This is targeted WebKit coverage, not full Safari/Firefox certification.

The strict instant-interactions timing target remains a known limitation. The first candidate sample missed 100 ms at 2159 ms (1830.8 ms synchronous handler); the published 0.4.1 control also missed it at 773.4 ms (593.4 ms handler). A second isolated candidate sample measured 1743.2 ms (1513.6 ms handler), again missing the target. These local samples do not establish a latency guarantee or prove equal performance. Functional upload/navigation coverage passes separately; the strict timing assertion is unchanged.

Tests intercept service traffic; no real feedback edits or email delivery were performed. Native invitation/email tests run only on disposable Cove QA. Customer-writing installed-browser fixtures and the two guarded service-backed disposable project/review-access fixtures were not run against Laurel. No service update or schema migration is required. Private logs/results/backups: `~/Library/Application Support/FeedbackPress/private/release-0.5.0-20261120T064535Z`.

# Pending sidebar selection toggle — November 20, 2026

`sidebar-toggle.cjs` passes title/number/reply-count/background/Enter toggles, selection/fragment removal, sidebar/draft preservation, late-read invalidation, switching tickets and mobile list deselection, with zero mutation requests. JS syntax and whitespace checks pass. Local Laurel working symlink remains active; other browser engines were not checked.

# Pending page-note placement labels/cursor — November 20, 2026

`page-notes.cjs` passes creation label Add page note with uppercase presentation, plus glyph retained on hover, square SVG placement cursor inside the area and circular cursor outside it, plus existing contrast/creation/drag/clearance/mobile regressions. JS syntax and whitespace pass; cream-background uppercase label render inspected. Source remains active on local Laurel through the working symlink. Other browser engines were not checked.

# Pending adaptive page-note contrast — November 20, 2026

`page-notes.cjs` passes light/dark switching over white, cream, mid-gray, gradients and actual canvas-generated dark/light raster backgrounds, alongside existing page-note creation/drag/clearance/mobile checks. Cream/mid-gray/gradient renders inspected: plain black/white translucent text and dotted border, no gray stroke or fill. JS syntax and whitespace pass. Image reads are bounded/cached and tolerate blocked pixel access; gradients use a color estimate. Source is active through Laurel's working symlink. No real feedback writes or remote publication; other browser engines were not checked.

# Pending ticket/page-note clearance — November 20, 2026

`page-notes.cjs` passes page↔element conversion with the conversation kept open, non-overlap with marker stack/visible drop zone, pointer tracking and a long mobile thread compacted clear of centered controls. `issue-window.cjs` retains dragging, docking, keyboard/touch movement, draft preservation and responsive bounds. JS syntax and whitespace checks pass; the 320px long-conversation render was inspected. Controls/selected pin retain a higher layer as the fallback when no clear placement fits. Local working checkout only; no real feedback writes or remote publication. Other browser engines were not checked.

# Pending centered page-note stack — November 20, 2026

`page-notes.cjs` passes vertically centered marker stacks on desktop and 320px viewports, non-overlapping drop area with a 12px gap, bounds beside the left sidebar, pointer-following while dragging markers out of the centered stack, and the existing creation/conversion/cancellation/reload/status checks. JS syntax and whitespace pass; desktop and narrow renders inspected. Existing local Laurel symlink serves this checkout. No real feedback writes or remote publication; other browser engines were not checked.

# Pending contextual page-note drop zone — November 20, 2026

`page-notes.cjs` passes placement-only/drag-only visibility, no plus/native button surface, a larger 220×150 zone vertically centered at desktop/320px sizes, click-to-create, drag conversion/return, cancellation/failure recovery and retained page-note stack behavior. `pin-drag.cjs` retains existing mouse/touch/failed-save/link-drop handling. JS syntax and whitespace checks pass. Transparent-surface light/dark host captures and narrow placement inspected. Working source remains active through Laurel's existing symlink; no real feedback or remote publication. Other browser engines were not checked.

# Pending inline typography and sizing — November 20, 2026

`inline-edit.cjs` passes saved/editing color equality, wrapping title growth/shrinkage, paragraph growth/shrinkage without clipping, native content sizing and an explicitly exercised fallback, plus existing inline save/Escape/ownership/mentions/conflict/private-note and 320px checks. `comment-edit.cjs` retains the full menu editor behavior. JS syntax and whitespace checks pass; desktop title and narrow body renders inspected. Laurel still symlinks to this checkout, so refresh loads the updated assets. No real feedback edits or remote publication; other browser engines were not run.

# Pending double-click inline editing — November 20, 2026

`inline-edit.cjs` verifies separate title/description fields, shared reply and owner-private body editing, immutable ownership despite displayed-author reassignment, untouched counterpart/unsent-reply preservation, optimistic saves, native linked text, buttonless inline forms, focus-drift/mention Escape that retains the interface, same-ticket outside-field autosave, unchanged no-ops, invalid field retention, locked single private submission, modified Enter, existing full Save/Cancel menu Edit and failed/stale Restore draft, text-change metadata preservation, offscreen-marker editing, hidden stale-form Escape, pristine new-composer Escape dismissal and 320px bounds. Existing `comment-edit.cjs`, `note-actions.cjs` and `scroll-focus.cjs` pass; field editor desktop/narrow renders inspected. Shared-only replies now use the existing Edit-only menu instead of a separate button. Shared writes retain the existing full revision-checked payload; restored failed drafts reopen the existing full editor.

Local Laurel's linked working source serves the latest JS/CSS byte-for-byte (two sequential identified asset GETs, HTTP 200, no throttling; `/tmp/feedbackpress-inline-served-assets.json`). Browser tests intercept all gateway traffic. No live feedback/email writes, service changes or release publication.

# Pending page notes and review controls — November 19, 2026

`page-notes.cjs` passes existing page-note visibility, chronological stacking/current-page isolation, fixed scrolling, creation/reload, drag conversion and return to an element, menu conversion, Escape, failed saves, preserved content/attribution, status shortcuts, left/right sidebar layouts and 320px bounds. Combined `pin-drag.cjs` retains mouse/touch/cancellation/failure/link-drop behavior. `note-actions.cjs` preserves ownership, privacy and identity-change clearing. Page-note desktop and narrow renders inspected.

`status-drawer.cjs` also checks count-only summaries and constant All statuses sizing across zero through five selections. It passes default disclosure, multi-selection, keyboard focus/shortcuts, persistent collapse/reopen, normal interactions and 320px bounds; desktop light/dark and narrow renders inspected. Completed-sort regression passes both directions, preserving other selected statuses and reload state. Existing statuses, list views, authors UI and page-group checks pass with the updated controls/compact URL labels; URL destinations and relative paths remain unchanged. JS syntax and whitespace checks pass. Reuses the existing page-feedback target and target-update route; no service schema or backend changes. Uncommitted; the working checkout is active on local Laurel through a plugin-directory symlink, with the previous install retained privately for rollback. Native plugin activation/settings/connection hashes are unchanged; local homepage and served versioned JS/CSS checks pass. No remote deployment. Tests intercept gateway traffic and do not edit real feedback or send email. Install receipt: `~/Library/Application Support/FeedbackPress/private/laurel-working-link-20261120T055758Z/receipt.json`.

# Pending individual comment authors — November 19, 2026

`authors-ui.cjs` passes independent reply reassignment, existing/new-person selection, sibling/root/body/immutable-owner preservation, cancellation and stale-revision handling alongside original issue author editing. The 390px picker has no horizontal overflow; desktop/mobile renders inspected. Native `comment-authors.php` passes root/reply route forwarding, server-resolved service/native people, revision and idempotency key preservation, unknown-person/forged-target denial, conflicts and unverified guest denial. Its installed-runtime variant also passes on local Laurel. `comment-edit.cjs` retains text editing, ownership, drafts and conflict behavior; `anonymous-review.cjs` passes passive anonymous reading and verified contribution guards. PHP/JS syntax and whitespace checks pass.

Reuses the service's existing `/issues/:issue/authors/:comment` endpoint; no service change or migration. Only `includes/api.php` and `assets/review.js` are installed on local Laurel with private backups under the site's `plugin-backups/comment-authors-20261119T132945`. Tests intercept all service HTTP, with no real feedback/email changes. Changes remain uncommitted and unreleased; hosted installations are unchanged. Private human/agent notes retain their separate existing note controls.

# Published 0.4.1 — November 19, 2026

Normal [0.4.1 release](https://github.com/jonschr/feedbackpress/releases/tag/0.4.1), tagged source `e8f2a0c`, contains guest nonce recovery, nonblocking page rendering and dock visibility restoration. The 146-file installable ZIP and both manifest/checksum assets were downloaded from GitHub and byte-verified before advancing main's updater metadata. ZIP SHA256: `533b2ec5e286654866fe41f3e75c34bed95de4f43f4a2ad6710409a1e5bdf962`.

Final versioned review-access, dock-persistence and native reviewer-config checks pass, as do all runtime PHP/JS syntax checks and whitespace validation. Anonymous-review and native review-link-exchange passed during fix verification. The exact ZIP is installed and active on local Laurel; all 146 file hashes match, with unchanged settings and connection hashes. Installed native normal/AJAX updater checks pass for current/legacy/beta/newer versions. No backend deployment/migration, feedback edits or emails. Hosted SiteDistrict installation and page/asset-cache purge remain pending; publication makes the update available through the existing feed. Safari/Firefox and full-page latency were not certified. Private artifacts/backups: `~/Library/Application Support/FeedbackPress/private/release-0.4.1-20261119T191453Z`.

# Pending magic-link session recovery — November 19, 2026

`review-access.cjs` passes both REST URL formats with an expired guest nonce during initial concurrent reads and a rejected session-ending write. One shared anonymous refresh recovers reads; the write retries once with the same idempotency key. Existing fragment cleanup, stale-login bootstrap fallback, cookie transport, navigation, native-login precedence, disabled access and private isolation pass. Native `reviewer-config.php` proves page rendering with a review cookie makes zero service calls while REST configuration still validates the grant. `anonymous-review.cjs` also passes desktop/mobile passive reading without identification, reply/file preservation and verified-write guards; `review-link-exchange.php` passes native grant/disabled/private boundaries. PHP/JS syntax and whitespace pass.

Live read-only diagnostics on Laurel SiteDistrict: ordinary cached HTML served an older `review-access.js` fsum URL; a fresh asset URL matched current source. A real copied-link redemption established an anonymous HttpOnly session and subsequent issue reads succeeded across page navigation. No spontaneous cookie failure or unsolicited identity prompt was reproduced. Baseline public page 0.32s cached; guest review page 1.45s uncached; individual session/issue requests about 0.46–1.17s. These few requests do not establish sustained performance. No throttling observed, feedback/settings/email unchanged. The two focused runtime patches are installed only on local Laurel with private backups; existing dock changes are preserved in source and were not added to that local installation. SiteDistrict deployment/cache purge and browser retest remain pending.

# Pending text-control fix / release review — November 18, 2026

`tests/text-controls.cjs` reproduces the old nested-label failure, then passes styled/nested anchors and native buttons, full selection from padding, exact character caret offsets, repeated editing, synchronized input, restored host selection/cursor/link activation, SVG/href preservation, protected forms, page-fit coordinates and full-label save payloads. Existing `text-changes.cjs` passes. Inspected rendered editor; local Harrison/Alliance asset patched with private backup/hash check. Broad release checks are running; private receipt pointer `~/Library/Application Support/FeedbackPress/private/release-review-current-path`. Keep publication pending owner review.

# Pending movable issue windows — November 18, 2026

`tests/issue-window.cjs` passes independent header dragging/no target writes, marker invariance, moved position through scroll, both docking sides, fixed header/flexible thread, unsent draft preservation, drag-to-undock/Escape restoration, keyboard arrows/Home, touch movement/cancellation, responsive bounds (900/390/320) and reload reset. Existing card-layout, pin-drag, tooltips and navigation-shortcuts pass; the card-layout expected header controls now include Dock issue window. Light/dark dock and narrow floating renders inspected. Installed local Harrison/Alliance assets only with private before/after backups; no customer data, settings or live service changes. Unreleased.

# Pending private reply totals — November 18, 2026

Service `npm run verify`: 48/48 pass, including real RLS tests for private count actors/projects, guest denial, human/agent notes, deletion/conversion and hidden/deleted parents. Native `tests/private-reply-counts.php` passes with source bootstrap and intercepted service HTTP: server-resolved actor, no-store response and guest/disabled denial. `tests/private-reply-counts.cjs` passes initial unopened-card combined totals without fetching note bodies, local private add/delete/conversion, independent background refresh, focus retention, stale-response/denial clearing and guest/cache isolation. Existing private-notes, list-summary, note-actions and activity-sync fixtures pass. No customer data or emails changed; coordinated service/plugin release remains pending.

# Pending collaboration refresh — November 18, 2026

Passed `php tests/activity-sync.php` and `node tests/activity-sync.cjs` (Playwright fake clock and intercepted gateway): 30-second visible/idle polling beyond two minutes, remote statuses/replies, focused drafts, queued statuses, unchanged-card stability, hidden-tab pause/resume, request overlap protection and Retry-After. Gateway tests cover cursor validation, initial/changed/unchanged snapshots, guest throttle, lock coalescing/cleanup and unchanged existing read-permission callback. Existing private-notes, list-views and instant-interactions passed. PHP/JS syntax and diff whitespace pass. Local Harrison/Alliance patched with private backups; no live release or service runtime change.

# Pending agent guidance — November 18, 2026

- Native `agent-guidance.php` bootstraps source before MCP discovery and passes real Abilities registration/execution, actual MCP adapter discovery/execution, REST review-access modes, anonymous/native privacy context and secret-free output. No actual HTTP or feedback writes. Generic CLI guidance works without --user; write commands still require the existing selected-user authorization. Registration safely skips missing optional Abilities functions.
- Actual installed local Harrison/Alliance source passes native CLI guidance, MCP discovery/ability execution and REST guidance. Static instructions cover concise notes, dedicated-agent/uncertain public notes, confirmed-human private notes, canonical status criteria, text-change suggestions, revisions/idempotency and backoff. Owner chose guidance only, no user-profile marker or new private permission rule.
- Pending activation/setup tests still pass. PHP syntax/whitespace pass. New runtime file includes/agent.php increases the next release package to 145 files. Private source backups and installed verification are under agent-guidance-current-path. No plugin publication or live service runtime change.

# Pending activation/setup guidance — November 18, 2026

- `php tests/admin-activation.php` and its CLI mode pass one-shot/user-specific activation redirection, connected suppression, network/bulk/AJAX/CLI exclusions, settings-loop/header-sent/POST handling and administrator-only notices. Old feedbackpress_tick cleanup is retained.
- `admin-setup-native.php` passes actual WordPress activation/admin hook registration and connected/unconfigured/guest notice rendering with no saved settings or actual service HTTP. Native WordPress-styled notice renders were inspected at 1280/320px without overflow. Existing admin-projects and admin-free-plan browser checks pass after regenerating their source fixtures. PHP syntax/whitespace pass.
- Only feedbackpress.php and includes/admin.php were patched locally on Harrison/Alliance for the next plugin release, with originals backed up privately. The already-active connected sites were not reactivated, and connections/options/feedback were not changed. No service runtime change or release publication. Actual fresh-install browser redirection was not performed; lifecycle branches and native hook registration were tested separately.

# Published 0.3.9 — November 17, 2026

- Normal Latest 0.3.9, anonymous public ZIP download, public JSON metadata and all 144 archive hashes match. Exact published package installed on Harrison/Alliance and four QA/onboarding copies, with all files and 12 actual served JS/CSS hashes matching. Original connections/settings and complete issue snapshots are unchanged.
- Native QA/Harrison normal/AJAX updater and Harrison actual-public-feed checks pass. Actual installed Harrison/Alliance central review grants validate with native administrator precedence and guest/private separation; no grant is printed and no feedback/settings saved. All nine final browser suites and source/native syntax/identity checks pass as listed below. Core service runtime unchanged. Private receipts are in the canonical plan's 0.3.9 publication entry.

# 0.3.9 release candidate — November 17, 2026

- Final release checks pass all nine intercepted browser suites: anonymous-review, issue-review-links, review-access, note-actions, sidebar-actions, review-pause, navigation-shortcuts, write-queue and pin-drag. Native reviewer-config completes successfully with login precedence, administrator-only sharing and guest/private separation. Plugin PHP, changed JS and whitespace checks pass.
- Includes anonymous magic-link reading, attributed reply/new-ticket continuation, any connected-site WordPress administrator copying direct shared-ticket links, preferred native login and consistent identity/launcher spacing. Actual password/SSO login and Safari clipboard were not exercised; the readonly clipboard fallback remains tested. Core service runtime is unchanged.

# Pending identity prompt spacing — 2026-11-17

- Anonymous-review fixture measures an 8px prompt-to-launcher gap matching the button gaps at 1280px light, 390px light and 320px dark. Header height equals title height and all four panel paddings remain 16px. Full viewport renders inspected. Existing login/anonymous-read/draft/identity assertions pass, as does navigation-shortcuts with stable launcher positions.
- Prompt clearance uses the actual launcher top and shared 8px CSS token; its 24px close control no longer inflates the header. Background-work clearance is unchanged. JavaScript syntax/whitespace pass. Only review.js/review.css were patched locally on Harrison/Alliance, with prior assets backed up privately. No feedback/settings/service change or plugin publication.

# Pending ticket magic links and preferred login — 2026-11-17

- `issue-review-links.cjs` passes administrator card/sidebar copying, non-owner copy-only controls, private/non-admin exclusions, native permission denial without losing readable tickets, clipboard fallback and exact subdirectory/query/ticket targeting. All grants/clipboard/API operations are synthetic.
- `reviewer-config.php` passes under a native WordPress bootstrap: logged-in identity wins over a concurrent synthetic review grant/guest attribution, only administrators receive sharing capability, the filtered WordPress login URL is exposed, and guests remain unable to access private identity. HTTP is blocked and no options/users/feedback are saved. The initial fixture printed PASS then failed in an unrelated shutdown HTTP request; its HTTP blocker now returns WP_Error, and the complete CLI run exits zero.
- Anonymous-review still passes with the preferred login link, exact return URL, initial login focus, desktop/390px light and 320px dark layout bounds and all prior draft/identity checks. Renders inspected. Existing note-actions, sidebar-actions and review-access pass. PHP/JS syntax and whitespace pass. Actual password/SSO login and Safari clipboard were not exercised; the native link and readonly clipboard fallback are retained.
- Installed only the tested review.js/review.css/frontend-config patch locally on physical Harrison and Alliance's existing link, with originals backed up privately. No core service runtime change or plugin publication. All changes remain uncommitted for the next plugin release.

# Pending anonymous magic-link reading — 2026-11-17

- `anonymous-review.cjs` passes desktop/mobile direct links, fragment changes, sidebar, pins, resumed sidebar and attachment previews without identity prompts or identity writes. Submitting a reply prompts, cancelling retains text/files, and identification submits once with the correct author/email. New-ticket button/C/T, actual ticket creation after identification, status button/key, author change and pin-drag guards pass. Ordinary non-link guests retain the prior viewing prompt.
- Existing intercepted review-access, navigation-shortcuts, review-pause, write-queue and pin-drag fixtures pass. Review-access retains invalid/session-end/disabled access, fragment/query restoration, stale nonce and plain REST coverage. Updated installed acceptance to identify on reply; it was not run against real projects. Pin-drag's final URL expectation now reflects the already-released explicit-ticket fragment behavior.
- JavaScript syntax and whitespace pass. All browser requests were intercepted, with no real feedback, email, connection or API-access change. The reply continuation retains the form rather than an expired Shadow DOM event target. Only review-session reading skips the identity prompt; mutation guards and server/private permissions remain intact. No service runtime change. Uncommitted/unreleased local plugin change.

# 0.3.8 full-size screenshot capture — 2026-11-17

- Reproduced the scaled capture/pin mismatch with the real bundled renderer before the fix. Screenshot capture now removes only FeedbackPress page-fit styles in the temporary clone, translates scroll/pin coordinates and retains the clicked content's vertical position.
- `screenshot-pin.cjs` passes for both sidebar sides, high DPI, a low-screen pin, overlay, scaled page-level feedback, mobile, delayed capture and capture failure. Checks include full-width screenshot content at both edges, fixed admin-bar geometry/pixels, hidden input contents and unchanged live scale/scroll.
- Existing `video-capture.cjs` and `page-scale.cjs` pass. JavaScript syntax and whitespace checks pass. All requests are intercepted; no customer feedback is created. Safari/Firefox were not rerun. This is a plugin-only release; no service change is needed.
- Installed the matching `review.js` patch on local Harrison's physical plugin and Alliance's existing shared installation. The prior asset matched HEAD and was backed up privately; installed bytes match the working source. Saved options, issues and the published 0.3.7 package are unchanged. Hard-refresh the local page before reviewing.

# Five-status/count acceptance — 2026-11-12 UTC

23 service cases pass, including idempotent expansion of an old status constraint without data changes. statuses.cjs validates five ordered statuses/keys/icons, default needs_info visibility, 90-issue counts independent of pagination/checkboxes, search/zero counts, optimistic deltas and 390/320px overflow. Shifted existing keyboard/tooltip tests pass. New status ink #15675f on #ddf3ef passes body contrast; SVG is an authored question-circle.

# Current pending navigation continuity — 2026-11-11

- Normal-motion real-document baseline: first styled frame contained no rows, one placeholder, scroll zero and fp-dock-in. `navigation-continuity.cjs` restores 50 rows at scroll 700 with no placeholder/animation before held API delivery. Conversation scroll 350, long reading pauses, repeated/encoded query pages, mobile list return, scoped cache bounds/expiry, private exclusion, temporary outage and shared denial pass.
- `list-navigation.cjs` uses the actual gateway's all-ID snapshot semantics: no old paginated rows append; one new matching issue appends exactly once while search retains focus. Stable-status-order and the existing scroll/navigation cases pass. Keyboard acceptance additionally checks stationary-pointer ownership across a real document change. The review-design cold-failure case now uses a fresh tab, since a warm failed read deliberately keeps its known rows.
- Shared read cache and view metadata use the same scoped session payload, capped at 200 full entries/1 MiB. Ordinary entries expire after 30 seconds; visible shared rows/selection can be carried for 30 seconds after page exit, including visible completed rows. Private content and browser pending-job storage remain separate.
- Latest isolated instant-interactions responses: 20.8/7.1/6.7/8.2 ms for 200 issues and 900 ms detail requests. One contended run reached 850 ms, so these are local measurements rather than a scheduling/full-page guarantee. Review-design, private-notes, passive-pins, pin-startup, central-client, job-restore-navigation, query-navigation, media-cache and navigation-shortcuts pass. Node 24.22.2 service verify passes 22/22 real isolated PostgreSQL cases again. PHP/JS syntax and whitespace checks pass; mobile render inspected.
- No real feedback or runtime files changed; the revision is uncommitted and awaits QA/pilot installation. Safari/Firefox were not rerun for this addition.

# Current pending keyboard revision — 2026-11-11

- `issue-keyboard.cjs`: Up/Down through active rows, background refresh, bounds, 50-row pagination, repeated/encoded query-page URLs and mobile popup navigation; all status digits mutate exactly one most-recent mouse/keyboard target. Stationary/redraw pointer events cannot steal keyboard ownership. Hover-only rows/passive pins, Escape reset and typing/custom-control/modifier/repeat/composition guards pass.
- Existing navigation-shortcuts, stable-status-order, list-navigation, review-design, pin-drag and query-navigation fixtures pass. Desktop render inspected. The 200-issue instant-interactions fixture measured 27.0/9.7/8.1/7.5 ms with delayed server reads. JS syntax and whitespace checks pass.
- Service Node 24.22.2 `npm run verify`: 22/22 real isolated PostgreSQL/service tests pass again. Frontend fixtures intercept all requests; no real feedback changed. This source revision remains uncommitted and uninstalled on QA A/B. Safari/Firefox were not rerun for this addition.

# Initial release verification — 2026-11-05

- PHP lint: all plugin and integration-test files passed.
- JavaScript syntax: passed Node's syntax check.
- Integration suite: 21 assertions passed on local WordPress test site. Covers status workflow, required names, relative paths, replies, revision conflicts, offline status merge/resolution, attachment integrity/expiration, restricted reads, authenticated writes, and invalid file content.
- Actual two-installation HTTP test: a temporary WordPress 6.9 peer received an issue and PDF. A reply and Review status created on that peer arrived locally. Repeat sync did not duplicate events. Plain-permalink peer URLs worked. Local CA validation remained enabled using the development CA certificate in the test HTTP client.
- Headless Chrome on the actual client homepage: created feedback with an automatic screenshot, changed status to Review, and added a reply; no JavaScript page errors. Tested 1440×1000 desktop and 390×844 mobile; sidebar client and scroll widths both 366px on mobile.
- Element selection intercepted link navigation and produced a pin. PDF upload and download worked from the browser.
- Settings screen rendered, and the 30-minute cron event was present.
- Test-authored issues and files removed; temporary peer site deleted; original local environment configuration restored.

Not tested: actual production/staging hosts or their firewalls, Safari/Firefox, multisite, sustained public abuse, or large review histories. Screen reconstruction retains the limitations documented in README.

## 0.1.1 interaction refinement

- 23 integration assertions passed, including WordPress display-name attribution and frontend identity configuration.
- Headless Chrome on the client site: first interaction prompts once for a guest name; the SameSite=Lax cookie survives reload. No name field appears in the composer, reply, or status forms.
- Desktop 1440×1000 and mobile 390×844: composer is tethered to the dropped pin and remains inside the viewport. Submission closes the composer without opening the sidebar. Escape cancels a draft.
- Command+Enter submitted an issue with its screenshot; Ctrl+Enter submitted a reply; plain Enter preserved a newline without submitting. No JavaScript page errors.
- Test-authored feedback and its files were removed; other feedback was preserved.
- Safari/Firefox and an actual mobile software keyboard were not tested.

## 0.1.2 minimal composer

- Browser checks passed for icon-only close, outlined field, no composer heading/checkbox/helper copy, and shortcut tooltip.
- Paperclip opened a multiple-file picker. Adding another selection preserved existing files; removing a selected file worked. Submission produced two user attachments plus one automatic screenshot, all available through the API.
- Injected conflicting page button/textarea/class styles did not alter widget colors or borders inside Shadow DOM. Frontend button classes are plugin-prefixed and do not use WordPress button styles.
- Desktop/mobile composer, remembered identity, Command+Enter issue submission, Ctrl+Enter reply submission, plain Enter newline, and Escape cancellation checks passed. No JavaScript page errors.
- JavaScript syntax and plugin bootstrap PHP lint passed. Test-authored feedback removed; other feedback preserved.

## 0.1.3 continuous pin placement

- Chrome: submitted two consecutive issues without clicking Leave feedback again. Page actions remained intercepted for pin placement after each successful submission.
- X discarded a draft and returned to placement. Escape exited placement both between issues and while drafting; normal page clicks resumed. Reloading did not restore placement mode.
- No JavaScript page errors. JavaScript syntax and bootstrap PHP lint passed. Test-authored issues/files removed; other feedback preserved.
- Safari and Firefox were not tested for this change.

## 0.1.4 permanent issue numbers

- 28 integration assertions passed. New coverage includes persistent numbering, increasing numbers without changing old ones, sync validation, order-independent reduction, and legacy assignment events.
- Chrome: adding another issue did not change the first pin number. Hiding/showing status filters, opening details, and reloading retained the same references; the list and detail badges matched the pins.
- Existing feedback is numbered once through immutable assignment events. New issue numbers are stored in their creation events. Environment prefixes prevent independent staging/production counters from colliding with local references.
- PHP lint and JavaScript syntax checks passed. Test feedback removed; existing user feedback preserved.
- Safari/Firefox and live multi-host deployments were not re-tested for this change; sync event preservation was checked in the integration suite.

## 0.1.5 locate issues on opening

- Chrome browser fixture using the installed plugin script and actual WordPress API: pin clicks, list rows, initial fragment links, same-page fragment changes, and cross-page issue navigation scrolled to the saved point.
- Verified exact positioning near the bottom of a tall element, nested scroll containers, smooth scrolling, and instant scrolling for reduced-motion users. Missing targets kept issue details accessible.
- Reply refresh preserved document position. A request counter prevents older issue-open responses from overriding a newer selection.
- JavaScript syntax and bootstrap PHP lint passed. Test-authored issues were removed; other feedback preserved. Safari/Firefox were not retested.

## 0.1.6 all-pages review list and pin conversations

- 32 integration assertions passed, including natural number ordering before pagination, page grouping, focused issue pagination, and page clamping.
- Chrome: all-pages list defaults, page/number ordering, highlighted selection, pin-anchored conversation, previous/next across site pages, completion/status changes from both views, popup replies via Command+Enter, and attachments preserving an unsent reply passed. Competing status updates returned the current server status without discarding the typed reply.
- Previous/next crossed the 50-item boundary in both directions. Closing/reopening only the sidebar preserved the popup and highlighted selection. Current-page pins are fetched independently of sidebar pagination.
- Desktop and 390px mobile layouts checked in a browser fixture and on the actual local test site. The popup and list do not overlap on desktop; mobile switches between views. Simple issue popup approximately 250px tall, with a bounded scrolling thread for longer content.
- Regression checks passed for continuous pin placement, icon-based multi-file uploads, automatic screenshots, keyboard submission, cookie identity, and theme-style isolation. No JavaScript page errors in workflow tests.
- PHP lint and JavaScript syntax passed. Test-authored feedback removed; existing client feedback preserved. Local test throttles cleared after browser checks. Safari and Firefox were not tested.

## 0.1.7 status action icons and shortcuts

- Chrome desktop/mobile: every row and popup shows exactly three destination actions and omits the current status. No per-issue status dropdown or completion toggle remains.
- Verified one-click changes from both views, changing an unselected row without changing the selected issue, and all four selected-issue shortcuts (1 To do, 2 Doing, 3 Review, 4 Done). Tooltips and selected-action ARIA shortcuts expose the mapping.
- Reply fields, ordinary page inputs, and contenteditable elements accepted the numbers without changing issue status. Unsent replies survived status changes. Shortcuts worked from the mobile list while its popup was hidden.
- Popup positioning reserves space for the launcher buttons, keeping View issues accessible near viewport edges.
- JavaScript syntax and PHP bootstrap lint passed. No JavaScript page errors in the browser checks. Test-authored issues removed and local test throttles cleared; existing feedback preserved. Safari/Firefox were not tested.

## 0.1.8 inline attachments, lightbox, and reply shortcuts

- Chrome desktop/mobile: inline image thumbnails and PDF document tiles replaced the attachment disclosure. Image and native PDF lightboxes opened, downloads retained filenames, and Escape/focus restoration returned to the same issue. The PDF page visibly rendered in the native viewer.
- Authenticated file-fetch headers, per-issue blob caching, object URL revocation, and mobile dialog bounds verified. Status shortcuts stayed inactive while the modal was open.
- Actual Command+Enter and Ctrl+Enter submitted replies without clicking the Reply button. Plain Enter inserted a newline; exactly one reply request was sent per shortcut. Handling now uses document capture with the composed event path to find the focused widget form across Shadow DOM.
- Existing client screenshot preview was checked on the actual local test site at desktop and mobile sizes without changing its feedback.
- JavaScript syntax and PHP bootstrap lint passed. No JavaScript page errors. Test issues/uploads removed and local test throttles cleared; existing client feedback preserved. Safari/Firefox were not tested; PDF rendering uses the browser's native viewer with Open PDF/Download fallbacks.

## 0.1.9 separate screenshot and per-comment uploads

- 37 integration checks passed, including stable reply IDs, upload comment validation, comment association in stored/synced metadata, legacy fallback, and malformed sync reference rejection.
- Chrome desktop/mobile: automatic screenshot thumbnails align on the right under their comment; uploaded images/PDFs align left under the correct original comment or reply. Both reuse lightbox/download controls.
- Reply files queue until submission. Command+Enter posted the reply and linked its files to its returned comment ID. Simulated upload failure retained pending files; retry completed the transfer without duplicating the reply.
- Existing files without comment metadata remain under the original issue comment. Comment IDs are carried in file events for synchronization; uploads cannot reference a comment from another issue.
- PHP lint and JavaScript syntax passed. No JavaScript page errors. Test-authored feedback/media removed and local test throttles cleared; existing client feedback preserved. Safari/Firefox were not tested.

## 0.1.10 capture keyboard routing and complete dismissal

- Reproduced the previous failure with an intervening document-level widget listener that swallowed Escape and status keys before the plugin's bubbling handlers could receive them.
- The real plugin script now handles shortcuts at window capture. Browser regression checks passed for Escape, all four status keys, Command+Enter, and typing guards under that interfering listener.
- Escape dismisses the active feedback interface in one step, including while an issue fetch or a submitted save is pending. Delayed issue reads, status updates, replies, and new-issue saves did not reopen UI or resume placement after dismissal. Submitted data completes in the background.
- Attachment modal Escape closes only the preview first, and status keys remain inactive while previewing.
- Checked Escape directly on the actual local test page without modifying client feedback. Regression fixtures used intercepted API responses rather than temporary client issues.
- JavaScript syntax and PHP bootstrap lint passed. Safari/Firefox were not tested.

## 0.1.11 authors and roomier comment layout

- Chrome desktop/mobile: each comment/reply shows a clear semibold author name and separate date. Attachment lightboxes identify the associated comment author, including different reply authors, without assigning an unknown reply's files to the original author.
- Popup width increased from 336px to 384px (clamped to the viewport), available conversation height increased from 240px to 360px, and popup height cap increased to 620px. Thumbnail width reduced from 78px to 64px.
- Automatic screenshot thumbnails align at the right beside comment text; uploaded files remain below the text on the left. Verified geometry at 1440×1000 and 390×844 and inspected settled renders.
- Lightbox authors, preview access, mobile viewport bounds, PHP bootstrap lint, and JavaScript syntax passed. Browser tests used intercepted fixture responses; no client feedback was changed. Safari/Firefox were not tested.

## 0.1.12 multi-status checkbox filter and status accents

- Chrome desktop/mobile: custom checkbox disclosure supports arbitrary status combinations, including none/all; new-session default remains To do + Review. Selections persist across reloads, and legacy single-status preferences are read compatibly.
- Checkbox updates keep the menu open and retain keyboard focus. Native Space toggles options; Escape closes the menu and restores its trigger before dismissing the interface on a subsequent Escape. Outside clicks close the menu. Page pins track the same status combination.
- List rows and issue popups have thin status-colored leading edges. Done rows/popups remain muted gray even when selected, including status actions, badges, reply controls, and thumbnails. Original-color attachment previews remain available in the lightbox.
- Verified empty selection, persistence, menu bounds at 390px, selected completed styling, status hotkeys after closing the filter, and disabled status hotkeys inside the open filter. No JavaScript page errors or client data changes.
- JavaScript syntax and PHP bootstrap lint passed. Safari/Firefox were not tested.

## 0.1.13 number-line status icons

- Chrome desktop/mobile: list rows and popup headers always show all four status icons, exactly one highlighted with aria-pressed. Written row status labels and popup badges are removed; tooltips and 1–4 shortcuts remain.
- Verified icon alignment with the issue number, separation from the comment below, popup header placement, and mobile viewport bounds. Current-status clicks send no update; completed issues retain gray styling including the selected icon.
- Checkbox filter combinations, persistence, focus, Escape, outside dismissal, matching pins, and attachment preview color checks still pass. Keyboard regression checks pass for Escape, 1–4, Command+Enter, typing guards, and delayed saves under an interfering document listener.
- JavaScript syntax and PHP bootstrap lint passed. Tests used intercepted API fixtures; no client feedback was changed. Safari/Firefox were not tested.

## 0.1.14 full-text issue search and date sorting

- 17 standalone checks passed using production Store/API code with an in-memory table reader: original/reply matching, Unicode case-insensitivity, terms spanning comments, literal punctuation, status/path intersection, no-status results, clearing search, and filtering/sorting before pagination/focus. No database writes.
- Completion sort uses current Done status timestamps, with unfinished issues last. Reopening clears completion; completing again uses the new date. Last edited includes original issue, replies, status changes, and uploaded-file events, excluding cleanup and numbering. Verified arrival-order independence and conflict behavior.
- Chrome desktop/mobile: minimal search field, focus/caret retention, debouncing and stale response rejection, search/status request parameters, matching page pins, both date sorts, paths on ungrouped rows, selected-issue navigation, empty results, and search/sort/status persistence. Checked settled desktop/mobile renders.
- Read-only smoke checks against the actual local WordPress data confirmed search and both date sorts. Existing keyboard regression checks also passed (Escape, 1–4, Command+Enter, typing guards, late-response dismissal). No client feedback or media was created or changed.
- JavaScript syntax and PHP lint passed. Safari/Firefox were not tested.

## 0.1.15 neutral controls and aligned placement toolbar

- Chrome: pin-placement notices and launcher controls share a centerline at 1440px and 800px. At 390px and 320px, the notice stacks above the right-aligned launchers without horizontal overflow; all controls stay within the viewport. Inspected settled desktop, tablet, and mobile renders.
- General buttons, notices, input carets/focus, panels, highlights, and shadows now use the plugin's neutral black/white/gray palette. Verified default/hover colors and isolation under hostile host-page button/input styles; semantic status colors remain.
- P opens the composer, Escape dismisses it and placement mode, and composer positioning clears the shared toolbar. Toolbar ResizeObserver keeps that clearance when the notice height changes.
- Existing search/sorting and keyboard-capture regression checks passed. JavaScript syntax, PHP bootstrap lint, and archive integrity passed. Browser fixtures intercepted all requests; no client feedback was changed. Safari/Firefox were not tested.

## 0.1.16 instant styled tooltips

- Chrome desktop/mobile: tooltip visibility is synchronous inside the pointerover event; no appearance timer or transition. Keyboard focus also opens the hint immediately. Action labels, current-status labels, shortcut key badges, and selected-issue shortcut notes verified.
- Tooltips remain hoverable, use aria-describedby/role=tooltip, and clean up descriptions when dismissed. Checked viewport clamping, below-control flipping near the top edge, and actual top-layer hit testing inside the attachment dialog. Inspected sidebar, popup, lightbox, and mobile renders.
- Native control titles are removed to prevent duplicate delayed browser hints; PDF iframe accessibility titles remain. Touch pointerover does not create sticky hover hints. Scroll, focus into text fields, click, rerender, and Escape dismissal checks passed.
- Added tests/tooltips.cjs with intercepted browser fixtures and no client writes. Existing Escape/1–4/Command+Enter keyboard regression checks passed. JavaScript syntax, PHP bootstrap lint, and archive integrity passed. Safari/Firefox were not tested.

## 0.1.17 default issue-number ordering

- New browser sessions and API listings now default to natural issue-number ordering across all pages. Explicit page grouping and remembered sort choices remain available.
- Existing 17 search/sort checks, PHP API lint, and JavaScript syntax passed. Chrome fixture check confirmed the initial sort/API request, ungrouped list, and retained explicit page preference after reload. No client data changed. Safari/Firefox were not tested.

## 0.1.18 status-matched hover colors

- Chrome desktop/mobile: verified computed hover and selected colors for all four statuses. Review uses light purple on hover and a stronger purple selected tint; selected rows retain their tint while hovered.
- Status action hover foreground/background matches its destination, status-filter options use the corresponding light tint, and completed rows/actions retain gray overrides. Inspected desktop/mobile renders; no browser errors or client data changes. PHP bootstrap lint passed. Safari/Firefox were not tested.

## 0.1.19 pin markers in automatic screenshots

- Chrome with the real bundled html2canvas-pro renderer: intercepted issue creation and screenshot upload, decoded the actual JPEG, and checked white center/amber marker pixels at the original click position. Inspected the resulting desktop and mobile captures.
- Scrolled desktop capture retained the original point after the element was hidden and the page scrolled again while rendering was pending. High-DPI mobile capture used the correct 1.5x image coordinates, including a click at the viewport edge. Page-feedback capture contained no marker.
- Screenshot failures still saved the issue without an upload. Review controls stayed excluded from the capture. Added tests/screenshot-pin.cjs; no client feedback or media was created or changed. Existing keyboard regression checks passed. JavaScript syntax, PHP bootstrap lint, and archive integrity passed. Safari/Firefox were not tested.

## 0.1.20 passive filtered pins and immediate save confirmation

- Chrome: default To do + Review pins appear before opening the issues panel and remain through panel dismissal, placement, drafting, repeated submissions, and Escape. Custom status selections, no selected statuses, persisted filters, and search all apply with the panel closed.
- A numbered pin appears immediately after issue creation while its screenshot upload is deliberately held; the draft dot disappears. The pin survives failed list refreshes. Creating a To do issue under a Done-only filter does not reveal it.
- Delayed initial reads and saves after Escape update passive pins without reopening the panel/composer or resuming placement. Added tests/passive-pins.cjs with intercepted writes. Inspected desktop/mobile passive pins and the pending-upload state.
- Existing keyboard and real-renderer screenshot-marker regression checks passed. JavaScript syntax, PHP bootstrap lint, and archive integrity passed. No client feedback/media was changed. Safari/Firefox were not tested.

## 0.1.21 C/V launcher shortcuts

- Chrome: C starts placement, V opens/closes the issues sidebar, and both launchers display immediate shortcut key badges and aria-keyshortcuts. C preserves and focuses an existing draft. Inspected the launcher tooltip render.
- Guard checks passed for eleven native input types, textareas, selects, contenteditable, eight custom input roles, an input inside open Shadow DOM, document designMode, modifier combinations, repeat, and composition. Native text inputs, sidebar search, draft text, and replies retain typed c/v characters.
- Mobile V switching between the popup and list matches clicking View issues. Switching into the list removes stale pin-placement instructions. Added tests/navigation-shortcuts.cjs with intercepted API fixtures; no client data changed.
- Existing Escape/1–4/Command+Enter regression checks, JavaScript syntax, PHP bootstrap lint, and archive integrity passed. Safari/Firefox were not tested.

## 0.1.22 JSON plugin update support

- Bundled the same MIT-licensed Plugin Update Checker 5.6 used by Ollie Bridge. A plugins_loaded hook initializes FeedbackPress’s own JSON endpoint and stable plugin slug, independently of review visibility or feedback synchronization settings.
- WordPress smoke checks passed with only FeedbackPress enabled in the test process, during update-AJAX boot, and alongside the normally active plugins (including other PUC consumers). Exactly one FeedbackPress checker is registered with the correct endpoint and plugin basename.
- Plugin header, runtime version, JSON version, and versioned GitHub archive URL agree. Intercepted JSON parsed successfully; the current version produced no update, and a simulated newer version reached WordPress’s plugin update response with the correct package/slug. Synthetic state stayed in memory; no update was installed and no feedback was changed.
- PHP syntax passed for the integration and every bundled library file. The real public JSON feed and tag archive become available after publishing the manifest and release tag; an actual upgrade was not performed.

## 0.1.23 stable issue positions after status changes

- Chrome: sidebar and popup status changes preserve card order and exact vertical positions, including issues leaving the status filter. No relocation into the selected-issue fallback section. Selecting adjacent issues, previous/next navigation, and closing/reopening the panel preserve the retained view.
- Last-edited and completion sorts remain stable after edits; explicit Refresh and browser reload apply the new date order/filter membership. Mobile popup status changes retain the list position when switching back to the sidebar.
- Added tests/stable-status-order.cjs with intercepted API writes. Existing passive-pin and keyboard regression checks passed; no client feedback changed. Syntax, updater version parity/JSON checks, and archive integrity passed. Safari/Firefox were not tested.

## 0.2.0 named networks and activity-triggered sync

- Standalone `php tests/network-sync.php` runs production Store/Network/Sync/Log code against isolated SQLite installations and an intercepted WordPress HTTP transport. Checks cover local/remote joins, Basic Auth, lost join responses and safe retry, a local-only network provisioning its first remote, explicit reconnect after a database copy, credential rotation, copied-URL disconnection, member removal, configuration conflicts under skewed clocks, no-op saves, and network isolation. No external requests or client database writes.
- Two-way issue/status/file propagation, duplicate delivery, missing local/remote attachment repair, and restored event history pass. The transport identifies FeedbackPress, verifies TLS, refuses redirects, honors backoff/Retry-After, and records HTTP 401/403/429/500 plus invalid JSON. Log count/encoded-size/age limits and field allowlisting are checked.
- Chrome `tests/activity-sync.cjs` verifies automatic checks on landing, live snapshots, stable card positions, preserved reply text/caret, hidden/idle pause and interaction resume, failure tolerance, and rejection of stale snapshots after a newer local save. Long prefixed references fit mobile pins/popups. Native settings were rendered from WordPress and inspected at desktop/mobile widths; repeaters, per-URL role controls, Basic Auth fields, clipboard fallback, and diagnostics passed without saving client settings.
- Real WordPress REST dispatch passes for issue reads, denied anonymous network exchanges, authorized activity, and administrator-only logs. Existing feedback/event cursor is unchanged; local `wp feedbackpress sync-log` works and no feedback sync cron is scheduled. JSON update registration/parity and update-AJAX boot pass for 0.2.0. Existing screenshot/pin/shortcut/status-order regressions pass. Escape also clears the tooltip created when focus returns to the launcher.
- PHP/JavaScript syntax and archive integrity pass. Remote SiteDistrict firewall/basic-auth integration awaits a second deployed installation; HTTP errors and credentials were exercised through intercepted transport. Safari/Firefox and a production plugin upgrade were not exercised. Earlier multi-site sync compatibility was intentionally omitted.

## 0.2.1 connection-first administration

- WordPress-rendered settings inspected at 1440px and 390px: primary copy/paste connection flow, one flat site list with one type selector per URL, no network-name input, no Sync button, collapsed secondary review/diagnostics/API/disconnect sections.
- `tests/admin-ui.cjs` checks copying, adding/removing a site, Basic Auth disclosure when type changes, join/reset form payloads, automatic checks, and mobile overflow using intercepted requests. No customer settings are saved.
- Asset version bumped for the redesigned markup so browsers do not reuse the old controller. Added-row keys no longer depend on secure-context crypto APIs. PHP/JS syntax and updater version parity pass.

## 0.2.2 portable authors

- Standalone authors tests cover email normalization, display-name resolution, fallback names, required guest email, private responses, author sync validation, arrival order, stale revisions, and causal conflict resolution. WordPress checks used an isolated temporary events table on Harrison; existing feedback was unchanged.
- Chrome author picker/add-person and name/email cookie flows pass at desktop/mobile sizes. Popup border and connector are absent; status icons and sidebar accents remain. Stable-list and shortcut checks pass. Changes live in Harrison’s real plugin checkout, with no symlink. Remote copies must be upgraded before exchanging the new author/person events.

Pin relocation checks: Chrome mouse/touch drag, reload persistence, click-to-open, Escape/touch cancellation, HTTP failure restoration, and no navigation when dropping over a link. Standalone reduction/sync tests cover causal target revisions, preserved number/status, and invalid coordinates. WordPress API move/stale-write checks used a temporary events table; existing Harrison feedback was unchanged. Original screenshots remain unchanged.

Passive startup regression: `tests/pin-startup.cjs` confirms guest pins appear with the sidebar closed and its request delayed, before identity entry, including saved targets revealed after the initial API response. Hidden/revealed targets redraw automatically. Existing passive-filter and drag checks pass; review-access gating is unchanged.

Title/description checks: new-issue title validation and hotkey submission, separate popup description, two-line sidebar title, small author beside number, and desktop/mobile rendering pass in Chrome. Search tests include title-only matches; sync tests preserve titles and reject overlong values. Existing notes keep their original descriptions. Real WordPress temporary-table checks verify title search and oversized-title rejection without changing Harrison feedback. Existing stable-list, passive-pin, and real screenshot-capture regressions pass.

Composer statuses: Chrome verifies four icons, default To do, selection highlighting, and creation with Review selected. Reduction/sync tests cover all four initial statuses and reject invalid values. WordPress validation checks reject unsupported initial statuses without writing feedback.

Issue #3 screenshot investigation: the local JPEG exists, matches its stored checksum/size, decodes at 2053×1264, and loads in the actual Harrison lightbox. The stored capture has displaced hero text. The bundled renderer replaces videos with canvases without retaining their positioning, making the background an in-flow flex item. `tests/video-capture.cjs` reproduces the displacement (live x=576.5, broken x=1910.5) and verifies the capture-clone fix (x=576.5), including normal screenshot upload. Real-renderer screenshot/pin regression checks pass. Original issue #3 data/file was not changed. Cross-origin video frames may still be unavailable to canvas.

Automatic migration registration: the isolated network harness copies actual options and event rows between test installations. New remote/local URLs, repeated database overwrites, older directory recovery, duplicate URL reconciliation, missing screenshot transfer, and lost registration responses pass without reconnect codes. Copy identity is stable on repeat boot, original identities are unchanged, and URL removals/invalid credentials still reject registration. Discovery of a configured remote works before its token hash is known. Existing Basic Auth, HTTP-error/backoff, log bounds, event/file synchronization, and no-cron checks remain covered. Real WordPress boot/REST dispatch retains Harrison's identity and directory, registers the new permission callback, and denies malformed anonymous registration with 403 without changing customer feedback. The migrated SiteDistrict staging installation was not updated or exercised in these checks.

Connection-code copying: `tests/copy-code.cjs` exercises the current WordPress-rendered settings in Chrome and WebKit with intercepted HTTP and clipboard implementations. A delayed server response preserves click-initiated clipboard authorization; success writes the full encoded code rather than retaining a prior URL. Blocked/unavailable clipboard access selects the code for manual copying. Legacy text-only clipboard access, reconnect buttons, disabled duplicate clicks, JSON/HTML errors, and invalid URL-as-code responses pass without unhandled rejections. No real system clipboard or remote site is touched by these checks. Invitation errors retain the remote HTTP failure and do not rotate connected credentials. Admin scripts use a file timestamp in the cache version so a refresh loads the corrected handler.

Numeric issue references: network checks preserve #1–#3, convert a prefixed issue to #4, allocate #5 on joined copies, and reconcile simultaneous offline #5 claims to #5/#6 on both peers without overwriting either issue. Repeat conversion adds no events; deleted numbers remain reserved, restored counters honor corrected labels, and a numeric-looking UUID fallback is never treated as an assigned number. Reduction checks cover reordered number corrections and skewed timestamps without changing edit dates or status revisions. Harrison's local `61F84166-1` was changed to #4 through an appended number event; #1–#3, original events, issue UUIDs, all comment data, statuses, attachment metadata, and dates were verified unchanged. No staging request was made during that repair.

Docked review/design pass: `tests/review-design.cjs` checks a 400px drawer touching the viewport's top/right/bottom, square corners, fixed tools and a scrolling list, hidden floating launchers during browsing, and mobile return/new-feedback paths. Chrome and WebKit pass at desktop, 390px, and 320px widths; coarse-pointer and blocked-font variants pass. The actual bundled Inter font loads in successful-font fixtures, and the widget remains isolated from a deliberately conflicting host theme. Form heights/radii, author controls, status-colored hovers, gray completed rows, comment authors, media lightboxes, unsent replies, empty/search/error/retry states, and compact composers are covered. Fractional popup measurements prevent WebKit bottom-edge clipping. Visible text/placeholder contrast exceeds 4.5:1 and field borders exceed 3:1 on neutral surfaces. Keyboard shortcuts, passive pins, activity updates, owned comment edits, stable status-change positions, and instant tooltip regressions pass. WordPress enqueues matching JS/CSS cache versions and includes the local font/license without changing customer feedback. These checks use intercepted browser fixtures; staging was not deployed.

Own-comment editing: standalone reduction/sync tests cover out-of-order edits, timestamps, conflict detection/resolution, unchanged comment IDs/media associations, and no duplicate replies. WordPress temporary-table checks cover same-author saves, other-author 403s, logged-in identity precedence over supplied email, and stale revision rejection; customer feedback is unchanged. Chrome checks cover own-only Edit actions, original title/body and reply editing, Cancel/Escape/Ctrl+Enter, preserved unsent replies, HTTP failure/stale draft preservation, explicit latest-version reload, and remembered guest identity. Author picker and stable-row regression checks pass.

Settings spacing: the current WordPress-rendered fixture now includes native core buttons/common/forms CSS. Desktop and 390px checks confirm a centered column, at least 20px between Add site and the following divider, no horizontal overflow, and no Open site feedback link. Compact connection controls, add/remove rows, Basic Auth disclosure, copy/paste fallback, join/reset form payloads, and save behavior pass through intercepted HTTP and clipboard APIs without changing client settings. The admin stylesheet uses a file timestamp in its cache version.

Full-bleed list/navigation: `tests/list-navigation.cjs` uses 130 mock issues and real multi-document navigation in Chrome and WebKit. It verifies edge-to-edge rows, independent scrolling, and identical pixel offset/first visible issue after cross-page issue selection, ordinary site links, reload/Back, close/reopen, and mobile popup return. Search, status choices, sort, and list page persist. Delayed CSS/data cannot overwrite the saved scroll with an empty range; explicit view changes reset scroll. Status-position and overall review design checks pass. Requests remain intercepted, with no customer feedback changes.

Feedback toggle/launcher stability: reproduced an 11px upward movement when the placement notice appeared. Bottom-aligned toolbar items keep both launcher rectangles identical with the notice present, absent, or wrapping. Keyboard checks cover C entering/exiting placement and drafts, desktop/mobile geometry, repeat/modifier/editable guards, preserved native typing, and normal page clicks after exit. The pointer-based Leave feedback action keeps its existing behavior. No client feedback is changed by the fixtures.


## 0.3.0-beta.1 central service pilot

- Independent Hetzner API/PostgreSQL/media deployed and public HTTPS ready. Three disposable Cove sites use physical plugin copies; no client feedback imported/deleted. No local feedback tables or Media Library records are created.
- Hosted central gateway passes title-only create/retry, reply/search, WordPress author names, status updates, private note ownership/conversion, and guest/other-user isolation. Earlier remote WordPress Application Password checks passed; temporary agent credential was revoked.
- Searchable account project selector supports keyboard/click selection, project creation, site-list refresh, removal and reconnect. License/root keys never persist; limited manager and site-bound credentials remain server-side. Actual Chrome test-license entry passed without the 1Password interruption using static FeedbackPress-only opt-out attributes. No global browser/extension settings changed.
- `tests/admin-projects.cjs` covers filtering/no matches, failed switch recovery, site removal, plain REST query routing, and mobile width. `tests/project-management.php` exercises real hosted management and restores the original project. `tests/migration-membership.php` proves known destination affinity, new URL registration, encoded URL protection and no automatic rejoin after removal.
- Chrome frontend regression fixtures pass: navigation shortcuts/editable guards, passive filtered pins, titles/optional descriptions, same-author editing, screenshot pin rendering, central lost-response retries, stable status positions and exact cross-page scroll restoration. These fixtures intercept all writes; real integration tests touch only explicitly disposable QA sites.
- Service TypeScript and 20 automated cases pass with isolated real PostgreSQL, including tenant/site/manager isolation, concurrency/revisions/idempotency, private notes, quota/media durability/expiry and independent restore. Actual hosted image preview, Lemon Squeezy sandbox purchase/license and signed webhook disable/re-enable passed. Live billing remains disabled; paid cap/grace policy is undecided. No live charge or notification sent.
- Private DB/media export restored with byte/checksum checks and restricted runtime role. Existing Hetzner daily backups remain baseline; owner deferred separate off-server storage. See docs/PILOT-OPERATIONS.md for deployment, TLS renewal, restore and remaining launch gates. No public beta tag/update manifest has been published.

## Private-note refresh hardening — November 11, 2026

- Read the current durable plan before proceeding: Phase 2/3 and test billing were already implemented, superseding the older “Next: Phase 2” handoff. Fetch succeeded for service, Harrison and Laurel. Incoming commits: zero in all three; service main is 7 ahead of origin/main (explicit comparison, no upstream), Harrison main 2 ahead, Laurel main 0 ahead. No integration, commit, push, tag or release in this continuation.
- Fixed a private-note browser defect in Harrison and both physical QA plugin copies: refresh now removes stale owner text even while typing or after a denied request; superseded responses cannot restore it. Reopening does not display cached private notes before authorization. Private drafts remain private after access denial and cannot silently become shared replies. Prior QA scripts and documentation mirrors were backed up privately; connection options were unchanged. Laurel implementation and pending edits were preserved.
- Re-ran service `npm run verify`: 20/20 passing using disposable real PostgreSQL, including billing fixtures and independent DB/media restore. No real billing/email provider requests in that suite.
- Expanded `tests/central-gateway.php` passed on both QA A and QA B: creation/retry, title-only text, replies/search, authors, conversion, other-user/guest/spoof denial, WordPress email change and restoration, shared-search exclusion, no-store headers, status and no new local feedback tables. Fixture WordPress email changes were restored in finally; mail was intercepted. Test issues/notes remain in the QA project; existing feedback was not deleted.
- Cross-copy check: QA B read QA A’s new Done issue and matching-owner converted private note; logout denied the same private request.
- Chrome intercepted browser suites passed: private-notes (including delayed obsolete response, changed actor while typing, denial and private retry), list-navigation, stable-status-order, navigation-shortcuts, central-client, comment-edit, passive-pins, titles-ui, screenshot-pin (four real-renderer scenarios), pin-drag, review-design, pin-startup and admin-projects. No customer writes from browser fixtures. PHP/JS syntax and whitespace checks passed. WP-CLI emits upstream PHP deprecation notices but acceptance commands exit successfully.
- Limits: this continuation did not repeat remote Application Password authentication, actual sandbox purchase/webhook delivery, hosted deployment/rollback or off-server restore. Earlier receipts remain in PILOT-OPERATIONS.md. No remote configuration changes, client cutover, mail delivery or live billing. Current new fix remains uncommitted. Owner test steps: MORNING-TEST.md.

## Cross-copy pin recovery — November 11, 2026

- Reproduced owner issue #6, “I like this thing”, read-only on both real QA copies. Its saved path began with `div:nth-of-type(2)`: the logged-in administrator toolbar changes that body sibling count. The footer link still exists on both copies; the full selector failed in guest views and the renderer skipped its pin.
- Harrison and physical QA A/B scripts now recover a unique matching suffix/text within the saved semantic landmark. Identical header text cannot replace the footer target. New selectors prefer unique main/header/footer or the WordPress site-blocks wrapper. No stored issues, targets or screenshots were rewritten.
- If the element is genuinely absent, retain a draggable approximate pin in the nearest surviving structure (body as last resort), label its approximate placement and explain it when located. Existing records store element-relative coordinates, not an independent original page position: a truly removed element's precise old position cannot be reconstructed. Hidden exact elements remain hidden until revealed; page-level feedback does not acquire an element pin.
- Shared target resolution drives pins, navigation, popup anchors and captures. Added tests/target-recovery.cjs; Chrome checks passed for changed body siblings, duplicate header/footer labels, removal/restoration, hidden targets and mobile. Existing pin-drag, pin-startup, screenshot-pin (four renderer cases), passive-pins and list-navigation checks pass. JS syntax and whitespace pass.
- Shared-browser verification on actual QA A/B confirmed #6 at the same footer-link point (x 360.085, y 465.328 at the inspected viewport/scroll), both classified as recovered exact targets, with no missing-element notice. Visual inspection confirmed the visible numbered pin. Browser inspection did not change feedback. Prior QA scripts were backed up privately. No service runtime/backend deployment or client-site cutover; changes remain uncommitted.

## Verified queued central workflow — November 11, 2026

See docs/UPDATE-REVIEW.md for the post-restart 22-case PostgreSQL, two real gateway and browser receipts. New conversion requires publish:true and produces a shared comment. Cache/queue, query-bearing navigation, layered anchors, media expiry, safe retries and cross-page restoration are covered. Final isolated 200-issue visible timings: 24.9/8.9/7.3/8.4 ms with 900 ms detail requests. Source remains uncommitted; full coordinated rollout has not occurred.

## Page-group hierarchy — November 12, 2026

- `php tests/page-titles.php`: local-only title resolution for home/static front pages, permalinks/query IDs, ports/subdirectories, decoded entities, missing/private/password pages and external URL rejection. No database/network writes.
- `NODE_PATH=/tmp/feedbackpress-browser/node_modules node tests/page-groups.cjs`: title/full URL hierarchy, repeated query parameters, fallback, group spacing and 390/320px wrapping. Real document navigation retains cached titles/order and exact list scroll while reads are delayed.
- Existing list-navigation and navigation-continuity fixtures pass. One initial mobile scroll assertion failed during a combined run; the isolated repeat passed. Service code/schema are unchanged.


## Independent list views and bidirectional date ordering — November 12, 2026

- `php tests/list-orders.php`: actual gateway listing code with synthetic snapshots, all six date orders, grouped/flat lists, exact-query page scope, null dates last, deterministic ties, matching status counts/search and reverse/focus pagination (125 issues).
- `tests/list-views.cjs` drives those PHP responses from Chrome. It checks All pages/Flat list/Created oldest defaults, every order/group/scope combination, cross-document saved controls, current-page query isolation, background arrivals, scoped counts, and no stale rows/counts from another page before revalidation. Reloading while a new scope read is still pending cannot label the previous rows as the new cached view. Mouse and touch 1280/390/320px renders inspected. No external API/customer writes.
- Existing stable-status-order, issue-keyboard, statuses, list-navigation, navigation-continuity, query-navigation, review-design, tooltips, navigation-shortcuts, authors-ui and page-groups pass. Initial combined continuity runs exposed a fixture race: it chose the mobile action before the resize handler had painted, causing a hidden-row timeout or a transient zero-scroll assertion. The fixture now waits for the resize paint and observes the restored list on the next frame, matching the existing mobile status fixture. Continuity passes with 50 rows/no placeholders and the exact 700px first-paint/list position; API delivery is still held until after first paint.
- PHP/JS syntax and whitespace checks pass. No service/schema change; its prior real PostgreSQL verification remains applicable.


## Reply counts and thread-upload previews — November 12, 2026

- `tests/list-summary.cjs`: nonzero reply counts (singular/plural, shared events only, optimistic count then one acknowledgment), uploads across root/replies, automatic screenshot exclusion, three 24px tiles/+N, accessible totals, no nested buttons, no initial/offscreen/screenshot/PDF/unavailable fetches, two concurrent row transfers maximum, reserved geometry, broken/expired/pending markers, row opens issue, 390/320px layout, and media-access denial clearing rows/cache with an explicit error. Test assets/requests are synthetic/intercepted.
- `tests/media-cache.cjs`: existing eight-entry/20 MiB media budget and 30-second expiry still apply. The ten-file fixture allows at most three extra list-preview reads after bounded-cache eviction; navigation still reuses cached media rather than reloading every thread image. Active lightbox media stays protected.
- Stable-status-order and navigation-continuity pass with reply summaries. The continuity fixture selects a fully visible row rather than assuming a fixed row height. Initial one-off scroll wait failed; the isolated diagnostic and subsequent complete run pass. The original instant-interactions guard passes at 28.6/8.9/8.5/8.6 ms for a 200-issue project with 900ms detail reads. Earlier runs exceeded 100ms (including 1032.7/814.6/848.3ms); matched diagnostic runs measured prior code 22.6/7.2/7.0/8.0ms and new code 19.4/7.2/7.2/8.0ms. These are local samples, not an unconditional scheduling guarantee.
- Images use original shared file bytes through the existing memory-only media cache; no derivative thumbnail service or persistent image cache was added. Original images can be 5MB, so row previews load only when visible, two transfers at a time, and never block opening/saving issues.

Private-note refresh/access-loss and tooltip/lightbox regressions also pass for the row-summary update. PHP/service schemas are unchanged; the prior 23-case real PostgreSQL verification remains applicable.


Issue reveal: `NODE_PATH="<private test-tools>/node_modules" node tests/scroll-focus.cjs` intercepts all HTTP and uses actual Chrome. Covers overridden window scrolling, mandatory snap/smooth/anchoring, delayed reset/layout shift, scaled nested XY/RTL and fixed panes, fixed-header clearance, latest selection, manual/thread handoff, bounded correction, saved fallback and exact style cleanup preserving theme edits. Companion navigation-continuity, target-recovery, issue-keyboard and sidebar-layout fixtures pass. No real feedback/provider requests.


Whole-page fit: `tests/page-scale.cjs` uses real Chrome with intercepted HTTP to check proportional page/admin-bar/type/vw/vh geometry, unchanged line wrapping and responsive breakpoints, full-size FeedbackPress, left/right fit, fixed/absolute/containing-block/dynamic boxes, reveal/pin alignment, resize/mobile and exact original inline-style/attribute restoration. Companion sidebar-layout, screenshot-pin (real bundled renderer), pin-drag (now including Make room), scroll-focus, navigation-continuity and target-recovery checks pass. No feedback/settings/provider writes.


Dismissal regression: job-restore-navigation exercises click/Enter on independently stacked errors, persistent shared dismissal, no automatic replay, Sidebar settings recovery, exact text/file/query restoration with the original operation ID and one final upload. Private failure/retry/dismiss stays out of both IndexedDB/sessionStorage and vanishes on reload; 320px bounds and visible focus return are asserted. Central-client, upload-navigation and note-actions checks pass alongside it.


Sidebar icons: sidebar-layout checks an always-visible sub60px footer, four native icon radios, hover/focus tooltips including scaled-page placement, keyboard side selection, mobile disabled descriptions, exact list scroll/persistence and source-style cleanup. Job-restore-navigation checks the history SVG/count/tooltip, one-click recovery and a320px footer with history plus End review session visible. Review-access directly exercises the session-end icon. Page-scale/tooltips/screenshot-pin/pin-drag retain existing behavior. All HTTP intercepted.


Default-fit acceptance: sidebar-layout checks fresh Right/Make room and explicitly saved Overlay across reload without clearing browser state. Scroll-focus/target-recovery derive positions from rendered scaled header/element heights, preserving strict pixel bounds and manual-input cancellation assertions. Other final frontend checks listed in the canonical plan use intercepted HTTP.

November 18 candidate: immediate issue/shared/private reply deletion, per-item duplicate guards, next-row focus and retained visibility confirmation pass the keyboard, note-actions, sidebar-actions and private-reply-count fixtures. New text-controls fixture covers styled anchors/native buttons, padding selection versus exact caret offsets, host restoration and full-label save payloads. Agent-ticket-links.php executes native REST, Abilities/MCP and CLI helpers against synthetic responses, including private/disabled/guest denial and invitation actor/project/key validation. Admin-projects exercises independent magic-link copying, failed invitation retry with the same key, project scoping, successful clearing and responsive controls. Service npm run verify passes 49/49 using disposable Linux PostgreSQL and captured/intercepted mail. Strict instant-interactions passes 200 issues with 17.0/24.7/31.3/25.0 ms visible responses; earlier intermittent host stalls were profiled without weakening assertions. Initial long-running anonymous/screenshot fixture timeouts and outdated UI expectations were investigated and rerun successfully. Receipts: private/release-review-current-path, release-checks. No production feedback, settings or email writes; candidate remains uncommitted/unreleased for local review.

Independent-scroll regression: tests/independent-scroll.cjs verifies trusted wheel gestures inside sidebar/conversation, both sides, scaled/overlay layouts, list boundaries and passive touch isolation against an intercepting page smooth-scroll handler. Page gestures still reach that handler. Sidebar-layout and scroll-focus also pass. Actual Laurel Lenis canceled sidebar wheel events before the fix and leaves them uncanceled afterward; backed-up local copies received only the review.js update (Laurel retains its existing 0.3.8 files/version).

Notification-opening browser fixture consumes the service's actual exported landing HTML/CSP and runs its fragment exchange through the existing review-access.js and review.js. It opens the exact ticket/query anonymously, removes both proof fragments, does not install recipient identity, prompts on reply, sends no proof in Referer and displays expired-link failure. Generate /tmp/feedbackpress-notification-landing.json from notificationLanding in the service checkout, or pass FP_NOTIFICATION_LANDING. All HTTP is intercepted. Full service verification now passes 51 tests, including cryptographic expiry/tampering and live RLS/HTTP account/project/ticket/connection checks. No real email or deployment was performed.

Reviewer invitations: admin-projects covers the native Reviewer selector, custom-email reveal/reset, native user IDs, unchanged retry key/time, independent sidebar-opening clipboard links and 320px bounds. Agent-ticket-links native PHP resolves chosen user details despite forged email/name, rejects nonexistent IDs before HTTP and retains administrator/current-project guards. The service invitation fixture verifies accepted recipients in mentions, no mention entry before acceptance, acceptance preserved across identity registration, purpose-separated/expired proofs, guest and login HTTP paths, revoked connections, no automatic notification job and feedback writes proceeding during a blocked provider request. Notification-opening also accepts FP_ENTRY_KIND=invitation with the exported invitationLanding JSON; FP_INVITE_LOGIN=1 covers cookie establishment before native login and a credential-free return URL. Review-access regression passes. No actual invitation delivery or user/content/feedback changes were made.

Page-group headers: page-groups now verifies aligned title/inline-link edges, trailing chevrons, independent native link hit targets, empty header/URL-line toggle space, keyboard folds and full query navigation. Real CSS transitions are paused at their midpoint to verify intermediate height, immediate inert/ARIA state, reversal without jumping and restored size; reduced-motion folds remain immediate. Shared-only persistence, explicit issue reveal, exact cross-page scroll and 390/320px bounds pass. Independent-scroll and navigation-continuity regressions also pass. Local header-only backport to Laurel is checked using its actual installed JS/CSS in the same intercepted page-group fixture; Harrison/Alliance uses the current candidate. No backend, settings or feedback changes. Private backup pointer: page-group-headers-current-path.

0.3.10 publication validation: 55 browser correctness fixtures, three actual notification/invitation landing flows, ten standalone/native permission/lifecycle checks and source syntax pass. Versioned service 0.1.1 passes all 51 PostgreSQL/service tests and actual installed WordPress invitation capability/private-count access checks. Strict Chrome instant-interactions does not pass on this final run: first open 1474.6 ms (1092.1 ms synchronous), profiled 2458.3 ms (1789 ms synchronous). The same unchanged benchmark against published 0.3.9 also fails at 738.2 ms. Earlier passing timings remain historical evidence, not a final performance pass. No threshold was weakened; the first-open limitation remains unresolved and is included in release notes. Private receipts: release-preparing-path/browser-checks. No actual invitation/test mail or existing feedback writes were used.


## Overlay sharing bar — November 18, 2026

- `overlay-sharing.cjs`: ten synthetic scenarios cover lazy administrator-only site-user suggestions, custom/native recipients, stable retry IDs/timestamps, busy state, email unavailable, failed options/reopen, denied admin operations without losing readable issues, clipboard fallback, identity-change cleanup, Escape/dismissal, preserved list scrolling and 1280/390/320px light/dark/touch layouts. Rendered desktop and narrow captures inspected.
- Existing `issue-review-links.cjs`, `independent-scroll.cjs`, `sidebar-layout.cjs` and updated `admin-projects.cjs` pass. Native `agent-ticket-links.php` passes against the local installed code, including the new administrator-only user-list endpoint and unchanged invitation/ticket-link boundaries. PHP/JS syntax and whitespace checks pass.
- Installed six matching runtime files on local Harrison, also used by Alliance's existing shared copy, after verifying the released baseline and backing up the originals privately. No settings, feedback or account changes. Browser/native tests intercept delivery; no real emails were sent. Service unchanged. Safari/Firefox not rerun. Uncommitted and unreleased.


## Owner environment navigation — November 18, 2026

- `environments.cjs` passes eight intercepted scenarios: owner/nonowner/guest visibility, lazy URL reads, duplicate/current/unsafe destination exclusion, native new-tab links without credentials, empty/retry/revoked-owner states, Escape, and desktop/320px light/dark layouts. Rendered layouts inspected.
- Native `environments.php` passes against local installed code: both site-administrator and service owner required, current project/network checked, server-resolved actor used, URL-only response, no other-project metadata or guest access. Existing overlay-sharing, review-pause and independent-scroll fixtures pass. Syntax and whitespace checks pass. No actual service writes, mail, settings or feedback changes.
- Three matching runtime files installed on local Harrison after verifying the prior working files and backing them up privately; Alliance uses its existing shared installation. Harrison’s actual installed owner endpoint also returns 200 with two connected sites. Service unchanged; Safari/Firefox not rerun. Pending local review, uncommitted/unreleased.


## Invite spacing and recipient picker — November 18, 2026

Equalized invite-bar outer padding to 8px. Replaced the native datalist popup with a themed top-layer combobox/listbox: name first, muted email below, filtered by name/email, at most eight matches, keyboard active-descendant navigation and Enter selection, touch/pointer selection without sending, and Escape/outside/blur/viewport cleanup. Extended overlay-sharing checks cover equal computed padding, viewport bounds, actual pointer/touch/keyboard selection, IME guard, focus and unchanged custom/native invite retries and copying. Chrome light/dark desktop/mobile captures inspected; environment navigation regression passes. No real mail or feedback changes; Safari/Firefox not rerun.


## Environment magic access — November 18, 2026

Environment links always carry destination-specific review grants. Ten browser scenarios pass, including absent/cross-origin grant rejection with no ordinary-link fallback; existing review-access fragment/guest/bootstrap cases pass. Native owner environment forwarding passes with intercepted service responses. Actual Harrison service read returns two destination grants and validates its own current-site grant without changing cookies or feedback. Service check/test pipeline passes 52/52 on isolated PostgreSQL. Core ec568d99a77a is deployed; ready/health pass and protected configuration/other services are unchanged. Plugin source/runtime patch installed on local Harrison/Alliance; release pending. No test email sent; Safari/Firefox not rerun.


## 0.3.11 / service 0.1.2 release — November 18, 2026

All 13 selected Chrome correctness fixtures pass, including overlay sharing, environments, settings, guest review access, issue links, sidebar layout/scrolling, tooltips, mentions, pause, menus and keyboard navigation. Fixed two fixture assumptions: no disclosures applies to the footer layout group; invitation busy state uses a controlled response instead of an 80ms timer. Service verification passes 52/52 on isolated Linux PostgreSQL. Four native permission/setup fixtures, normal/AJAX/live updater, source syntax and actual HTTPS asset checks pass. Published assets were downloaded/byte-verified before the update feed advanced. Seven native local copies have matching files, unchanged connection/settings and complete feedback snapshots. Existing Chrome first-open performance limitation retained; Safari/Firefox not rerun.


## Recipient surface and rendered spacing — November 18, 2026

Removed the email input's inline baseline gap and positioned suggestions after loading text settles. Five focused Chrome cases (desktop light, dark mobile, 320px light/touch dark, and unavailable email) pass, including measured 8px input insets and popup/field separation, keyboard/touch selection and captured invitation/copy flows. Fixed the held-response fixture to wait for its intercepted request before releasing it. Dark/light renders inspected. Two matching runtime files installed on local Harrison/Alliance after release-manifest verification and private source backups. No real mail/settings/feedback changes. Service and published 0.3.11 package unchanged; Safari/Firefox not rerun. Pending local review.


## Flush dock and idle transparency — November 18, 2026

`issue-window.cjs` passes both sidebar-edge flush calculations, initial opaque docking, 14% idle/100% hover states, keyboard-visible focus and reply editing away from the pointer, open-menu/forced-color readability, independent scrolling, preserved draft/marker, drag-to-undock/Escape cancellation, touch drag/cancel and responsive bounds. Reduced-motion rendering inspected in light/dark and idle captures. Hover-capable fine pointers fade; coarse/touch and forced colors remain opaque. The fade applies only while docked. Two matching JS/CSS files installed on local Harrison/Alliance after previous working hashes were verified and source backed up. No service/settings/feedback writes. Uncommitted/unreleased; Safari/Firefox not rerun.


## Full-height dock and initial visibility correction — November 18, 2026

Docked cards now use the full visual viewport height, touching top/bottom and the sidebar, with a soft side-aware shadow. Initial opacity hold requires actual hover entry before an exit can release it; outside movement immediately after docking no longer causes fading. `issue-window.cjs` passes exact 0px top/1000px height on both sides, initial hold without hover, hover/idle/keyboard/edit/menu/forced-color visibility, preserved drafts, pointer/touch drag/cancel and narrow-screen bounds. Light/dark and idle renders inspected. Matching JS/CSS installed on local Harrison/Alliance with private backups; no service, settings or feedback changes. Unreleased; Safari/Firefox not rerun.


## Saved docking preference — November 18, 2026

`dock-persistence.cjs` passes actual same-page issue changes, cross-page issue navigation with repeated queries, reload, ordinary browsing without automatic ticket reopening, new tabs, explicit undock persistence, and mobile fallback followed by restored docking. The restored dock starts opaque. `issue-window.cjs` also passes dragging/cancellation, keyboard resets, touch and unchanged marker/draft behavior; completed undocking saves while cancelled drags do not. Only a per-site boolean enters localStorage. Matching JS/CSS installed on local Harrison/Alliance after verified prior working hashes/private backups. No service/settings/feedback writes. Unreleased; Safari/Firefox not rerun.


Idle dock opacity changed to 0% at owner request. Existing issue-window fixture passes complete invisibility after hover exit, initial opaque hold and hover/keyboard/edit/menu/forced-color restoration, plus docking/drag/draft behavior. Matching CSS installed locally on Harrison/Alliance with prior source backed up. Unreleased; Safari/Firefox not rerun.


Docked stacking order corrected: sidebar is above the docked card and its shadow, while floating cards retain their previous foreground layer. Existing issue-window fixture passes explicit computed layer-order checks for both sidebar sides, floating recovery, opacity/focus states, drag/cancel and draft preservation. Dark render inspected; matching CSS installed on local Harrison/Alliance after verified prior hashes and a private backup. No data/service changes. Unreleased; Safari/Firefox not rerun.


## Alternate same-site review grant — November 18, 2026

Native `tests/review-link-exchange.php` passes anonymous redemption of an alternate credential’s grant, canonical local-cookie validation, absent private identity, invalid-proof denial and disabled-mode rejection without HTTP. Synthetic connection options are process filters and HTTP is intercepted; the fixture removes its own limiter transient. CLI emitted existing WP-CLI/other-plugin deprecation and header warnings, so real browser cookie transport is covered separately by the review-access fixture. Core verification passes 53/53 on isolated Linux PostgreSQL, covering successful same-site exchange without credential mutation and foreign-site/tampered/malformed/expired/revoked denial. PHP syntax and source whitespace checks pass. No live staging installation or grant has been changed.

Chrome `review-access.cjs` passes both REST URL formats, fragment cleanup, actual HttpOnly cookies, logged-in nonce fallback, guest/private isolation, session ending and disabled/error cases. All requests intercepted. Safari/Firefox and actual Harrison Staging were not rerun.


## Single-action magic invitations — November 18, 2026

All 53 core checks pass in isolated Linux/PostgreSQL. Invitation email assertions require one HTML link, one plain-text URL and no login action. HTTP acceptance ignores an old login request flag. Chrome notification-opening cases pass new invitations, old login flags and direct-ticket notifications using freshly generated landing HTML/CSP. Anonymous invitees see the sidebar without identifying, then receive the normal identity prompt when replying; explicit login preserves the selected issue’s actual page path, repeated query values and issue fragment in redirect_to. Review-access regression passes both REST URL forms and cookie/identity isolation. The expanded fixture now permits legitimate GET session refreshes and expects the selected issue’s actual page rather than the invitation’s root URL. All requests intercepted; no live email, configuration or feedback changes. Safari/Firefox and live staging not rerun. Unreleased.


## Persistent public links and optional reviewer accounts — November 18, 2026

Core verify: 56/56 on disposable Linux/PostgreSQL, receipt shared-access-20261119T025317Z. Covers public-only configured/automatic sharing, no local/private-IP fallback, project-wide revocation across copied/invitation/notification grants and fresh replacements, unchanged site credentials and feedback, old anonymous gateway denial after revocation, native actor/public-mode access, and recipient-proof/setting scope. The old SQL-string assertion in review-link.test.ts now checks a read-only SELECT plus the required project version rather than mirroring the full query. Email signature tests assert no expiry field; old signed version-zero grants remain subject to project revocation.

Native Cove QA: invitation-accounts.php, review-link-exchange.php, reviewer-config.php, review-links-unit.php and source-loaded agent-ticket-links.php pass. All core HTTP/mail is intercepted. Account fixture verifies no read/edit/upload/admin powers, duplicate reuse, unchanged existing editor role/password/name, no auto-login, stable email attribution, wrong-project denial, option-off behavior, invalid-proof rejection and explicit deletion of every temporary user/role. Exchange fixture verifies canonical cookies, anonymous identity isolation and denial of a previously accepted cookie on a subsequent central check. CLI deprecation/header warnings are unrelated; actual browser cookie transport passes separately.

Chrome: overlay-sharing.cjs (10 variants), issue-review-links.cjs (6 states), notification-opening.cjs with invitation recipient forwarding and old login flags, review-access.cjs, admin-projects.cjs and shared-access-settings.cjs pass. Copies target a synthetic public host distinct from the current local test origin. Native REST/MCP/CLI sharing also targets that public host. Settings cover project payload guards, opt-in save/persistence, one-click revoke, permission error/recovery and no overflow at 1280/390/320px; renders inspected. Existing dock/picker changes remain pending and preserved. No live site installation, service deployment or real email occurred. Safari/Firefox and actual staging not rerun.


## 0.4.0 security review and verified guests

`tests/email-verification.php` runs source-loaded on disposable Cove QA with all service HTTP intercepted. It verifies the first-contribution gate, native signed proof, stable delivery retry, tamper/expiry/replay rejection, one-use core consumption, 180-day cookie payload, current verified identity overriding supplied author fields, native login precedence, no private access and project revocation. No real mail or feedback writes; transient counters are removed. Native CLI cannot prove browser header transport, so `review-access.cjs` separately checks actual Secure/HttpOnly/SameSite cookie handling, 180-day lifetime, verification fragment cleanup and forwarding for pretty/plain REST URLs.

`tests/email-verification.cjs` intercepts all requests and checks forged editable cookies, mail failure/idempotent retry, explicit resend, no contribution before proof, draft continuation, dismissal during pending delivery, remembered/native bypass and expired-tab recovery. `anonymous-review.cjs` adds reply/file retention and one attributed write across desktop/light and 390px/320px dark, read-only pin/sidebar/hash navigation, new issue/text/status/author/drag gates and login return tracking. The mobile recovery test exposed background activity covering the verification action; identity now renders above it. New PHP verification code passes full WordPress standards.

The full WordPressCS 3.4.1 scan is intentionally reported separately from the release security profile. Existing compressed runtime code has formatting/docblock findings; it is not fully WPCS-compliant. The security profile is clean. ESLint checks first-party assets for undefined/unused code (intentional empty storage-fallback catches allowed), TypeScript checks unused locals/parameters, and the production npm audit reports zero known dependency vulnerabilities. Historical peer-conflict presentation was removed; live central stale-edit recovery remains tested.

The old 60px mobile footer assertion predated the additional footer controls. Measurement shows two 40px touch rows, an 8px gap, 16px padding and a 1px border (105px total) at 320px. Its revised 106px bound still rejects a third row, and every control must stay within the viewport. Queued shared drafts, files, exact query/idempotency restoration and private memory-only retry/purge passed before and after this assertion update.


Final 0.4.0 browser coverage: 64 intercepted suite runs (63 main-run passes, one corrected anonymous-review fixture passing on rerun). Original failure is retained with the rerun receipt; no product test was silently dropped. The old launcher-gap assertion was measuring against hidden launchers after opening the public sidebar; the fixture now closes the sidebar before measuring that gap. Subsequent public-bootstrap/native-precedence checks also pass independently. Screenshot capture, target recovery, text editing, shared/private conversation handling, scrolling, status animations, docking, tooltips, queue/upload retries and notification/invitation landings all pass. Full strict performance result is recorded separately in the release review.


## Dock visibility after selection — November 18, 2026

Expanded dock-persistence.cjs reproduces the old opacity=0 failure after selecting another same-page issue. The fixed source passes restoration, outside movement preserving the hold, the next actual hover exit fading out, current-issue reselection, navigation controls, cross-page persistence, reload and mobile fallback. issue-window.cjs still passes both docking sides, dragging, touch, keyboard, opacity and draft preservation. ESLint and whitespace checks pass. One reviewed JS asset installed on local Harrison/Alliance after exact 0.4.0 package hash checks and a private backup; no settings/feedback changes or public release.


# Pending author avatars and yellow private notes — November 19, 2026

`tests/author-avatars.cjs` passes intercepted Gravatar/identicon URLs, same-person reuse, different icons for same-name/different-email reviewers, local failure fallback, attribution-based You labels independent of ownership, yellow private-note surfaces in light/dark and 320px layout. Desktop/light and narrow/dark renders inspected. Existing authors-ui, private-notes and sidebar-layout fixtures pass; JS syntax and whitespace checks pass. Avatar HTTP is synthetic in these checks; no real Gravatar profile or customer data was requested. Changes are source-only and unreleased.


# Pending sidebar startup continuity — November 19, 2026

`sidebar-startup.cjs` uses the actual head access bootstrap, a parser-blocking theme script and a held uncached permission response. It verifies left/right 400px reservation and an empty neutral sidebar before DOM readiness, UI asset preloading while authorization is pending, zero intermediate page-width/offset changes in sampled navigation frames, pending desktop/mobile resize, no cached issue DOM before authorization, one adopted layout style, no continuation animation and fixed-header geometry after handoff. Screenshot loading is deferred until capture and reused. Access denial and CSS failure remove the shell and page-fit geometry. All HTTP is intercepted.

Existing review-access, navigation-continuity, page-scale and all ten screenshot-pin real-renderer scenarios pass. PHP/JS syntax and diff whitespace pass. Continued-sidebar render inspected in Chrome. Source-only/unreleased; actual installed-site loading and Safari/Firefox were not exercised.


# Installed Harrison review build — November 19, 2026

On owner request, copied the five differing runtime files (review-access.js, review.js, review.css, feedbackpress.php and includes/api.php) to Harrison's physical plugin installation. Source main fetch/compare had no incoming commits; the resolved destination is not a Git checkout. All installed runtime files now match source, and PHP/JS syntax passes. Four read-only local HTTPS requests returned 200: page markup includes the new head bootstrap asset/layout scope, and all three actually served JS/CSS bodies match source hashes. No throttling observed. No settings, feedback, database, accounts or public release changed. Prior file backups and before/after manifest: private/harrison-sidebar-review-current-path. Interactive installed-site navigation remains for owner review.


# Installed agent icons and authorship bars — November 19, 2026

`author-avatars.cjs` passes distinct email avatars, no visible You/Only you labels, attribution-based 3px absolutely positioned markers, unchanged row/comment alignment, human-only self marking, bundled Codex/Claude logos, generic robot fallback, no owner Gravatar on agent notes, offline fallback and 320px light/dark layout. Desktop light/narrow dark renders inspected. Existing note-actions and authors-ui pass, as do JS syntax and whitespace.

Installed the updated review.js/review.css and four new brand asset/license files on local Harrison, preserving settings/feedback. Prior installed bytes matched the preceding installation receipt before replacement. Both actual served JS/CSS bodies and both agent SVGs returned HTTP200 and matched source hashes; no throttling observed. Private backups/manifest: private/harrison-author-cues-current-path. No public release or service change.


# Installed circular-avatar alignment — November 19, 2026

Author avatars are 18px circles matching metadata line height; comment bylines vertically center their items. The author-avatars fixture passes, including measured 18px geometry, 50% clipping and less than 1px avatar/username center difference for human and agent bylines at desktop light and 320px dark, with all previous identity/privacy/marker checks. Narrow dark render inspected. Harrison's CSS matched the previous receipt before replacement, was backed up, and now matches source both on disk and through actual HTTP200. Receipt: private/harrison-avatar-alignment-current-path. No settings, feedback or service changes.


# Live notification landing fix — November 19, 2026

Both notification-opening browser variants pass with simulated Cloudflare Rocket Loader rewriting; non-exempt scripts become inert and the patched landing script remains executable under the existing hash-only CSP. Exact service candidate passed 60/60 isolated Linux checks (Mac DB initialization unavailable). The one-attribute shared notification/invitation landing fix is live; actual original email link opens Harrison staging issue64 in clean incognito Chrome without login/private access or retained bearer fragments. Canonical plan and private notification-rocket-loader-current-path record deployment/rollback details. No email sent or feedback changed.


# Installed ticket-only green bars and transparent agents — November 19, 2026

The author-avatars fixture passes no sidebar pseudo-marker, 3px ticket bars anchored at top/bottom zero with green light/dark tokens, unchanged comment/row geometry, circular 18px human avatar alignment, transparent uncropped agent marks, dark-mode inversion, versioned local brand URLs and all prior private-label/attribution/fallback checks at desktop and 320px. Both renders inspected. Codex uses its standalone terminal glyph without the filled badge; Claude is transparent too.

Installed only review.js, review.css, codex.svg and its asset README on local Harrison after matching existing bytes to the prior receipts. All installed bytes and actual HTTP200 JS/CSS/Codex SVG bodies match source. Backups/manifest: private/harrison-ticket-markers-current-path. No settings, feedback or hosted service changes.


# Environments drawer — November 20, 2026

`environments.cjs` passes the default-closed globe action immediately after Pause, unchanged list geometry while the drawer overlays it, same-tab navigation restoration after owner authorization, explicit-close persistence, Escape, both desktop sidebar sides, 320px layout and light/dark appearance. Existing owner-only visibility, lazy/retry reads, destination validation/deduplication, empty and revoked-owner cases still pass. Desktop light, desktop dark and narrow light renders inspected. The ten `overlay-sharing.cjs` regression variants also pass, along with JS syntax and whitespace checks. All HTTP is intercepted; source-only, with no installed-site or hosted-service changes.


# System appearance icon — November 20, 2026

`text-changes.cjs` passes the existing three-state appearance cycle and manual override behavior, with added checks for distinct system sun/moon glyphs and live system-scheme updates. Both toolbar-size system icons inspected. JS syntax and whitespace checks pass. Source-only; no installed-site changes.


# FeedbackPress Main Dev bakery fixture — November 20, 2026

Created new Cove `feedbackpress-main-dev` with a Sunday Bread child of Ollie and the working plugin checkout linked directly. Six published pages contain 206 native Gutenberg blocks; Block Runner reports zero invalid blocks/warnings or Custom HTML fallbacks. Actual WordPress editor checks pass on all six pages. Chrome verifies all six HTTP200 pages, one H1 each, loaded photos, exact feedback anchors/text-change originals, owner controls, the environment drawer across normal header-link navigation, a real menu ticket, and native menu navigation without overflow at 390px/320px. Desktop and mobile renders inspected; no page errors. Safari/Firefox were not checked.

The separate Sunday Bread — Main Dev project contains 19 tickets (5 todo, 4 needs_info, 3 doing, 4 review, 3 done), 24 replies, two photo attachments, one real homepage screenshot and two private notes. Native/API and browser reads confirm 19 owner-visible versus 18 shared tickets, with one private developer ticket excluded anonymously. The project has no notification recipient or public delivery destination. Existing sites/projects were left intact. Retained assets/receipts and usage are documented in docs/MAIN-DEV-SITE.md.


# Page-note target refinement and references — November 20, 2026

`page-notes.cjs` passes the centered text-plus placement above the label, 2px dashed border and 8px corners, with existing creation, drag conversion/return, failed-save restoration, keyboard, contrast switching, popup avoidance, sidebar sides and 320px coverage. The creation/drag label now has its own selector so the decorative plus cannot be overwritten. Main Dev render inspected with actual bakery content. JS syntax and whitespace checks pass.

Captured comparison references from official BugHerd public-feedback, Filestage commenting, and Atarim client/stakeholder guides, plus the actual updated Main Dev target. These are official illustration/guide captures, not authenticated product trials. Screenshots, sources.json and comparison.html are retained in the Main Dev development-fixture/page-note-references directory. The transparent target still competes with underlying text on busy content; a solid surface is a possible follow-up, outside this requested shape/layout refinement. No real feedback was created during the visual check.


# Page-note cursor and drag feedback — November 20, 2026

Replaced the drop zone's second SVG image cursor with a native pointer, made its decorative plus/label pointer-transparent, and disabled text selection on the interactive zone. The normal page-placement cursor remains outside the zone. `page-notes.cjs` now checks the same hit target and pointer over the plus and label, plus the explanatory rejection of a text-change pin without modifying its target or proposed wording. Page-note and pin-drag suites pass.

Live Sunday Bread browser checks confirm the native pointer across the zone and conversion of ordinary pin #19. Pin #1 is a text-change suggestion and is intentionally prevented from losing its text target; rejection now explains this rather than failing silently. Target-save requests were intercepted within the browser for this check; server re-reads confirm #1 remains #home-title and #19 remains #daily-bread. No ticket was created or modified by these live drag checks. The reported failing ticket number remains unconfirmed; ordinary-pin failure has not been reproduced.


# Direct text-edit pin explanation — November 20, 2026

The owner confirmed the reported Sunday Bread drag failure was text-change ticket #1. Text-change pins now use a pointer rather than a grab cursor and include “Direct text edits cannot be moved” in their shared tooltip. An attempted drag keeps the original pin fixed and shows the explanation without opening a page-note target or sending a target update. Ordinary clicks still open the ticket. Expanded page-notes.cjs passes these checks, preserves original/proposed text, and retains the existing ordinary drag/conversion coverage. This resolves the previously unconfirmed ticket-type report; the behavior is no longer a silent refusal.


# Magic-link loading feedback — November 20, 2026

Sub-agent implementation in review-access.js adds an early “Opening FeedbackPress…” status with a spinner, dark/system appearance and reduced-motion support. It covers the required authorization/DOM/JS/CSS wait through the actual CSS-ready handoff; denial and errors clear it. No-link ordinary visitors remain silent. This improves visible progress, without claiming a service latency reduction.

New bootstrap-loading.cjs passes ten scenarios: desktop, 320px dark/reduced-motion, continuation with resize, denial/reload retry, network failure, script failure, CSS failure, blocked cookies, and quiet public/private visitors. Existing review-access.cjs and sidebar-startup.cjs pass unchanged. Parent review inspected desktop/mobile loading renders and the final source diff; page-notes.cjs and pin-drag.cjs also pass with the direct-text-edit tooltip changes. JS syntax and whitespace checks pass. All requests in these loading fixtures are synthetic. Main Dev uses the source symlink; no other installed site or hosted service was deployed, and no email or real feedback write occurred.


# Text-edit movement hint only on attempted drag — November 20, 2026

Removed the movement explanation from the text pin's persistent hover/focus tooltip data. The drag handler now supplies it as a one-time detail to the shared tooltip after the existing movement threshold. Expanded page-notes.cjs verifies no warning on ordinary hover, the warning during an attempted drag without movement/writes, and restoration of the ordinary tooltip on a later hover. Page-note and shared-tooltip suites pass; JS syntax and whitespace checks pass. Available through Main Dev's source link; other installed copies were not updated.


# Line-break text previews and immediate pin selection — November 20, 2026

Reproduced both failures in new text-preview-markup.cjs: a valid heading suggestion containing a BR was not previewed, and a cached ticket's pin did not receive its selection ring until a later redraw. Text eligibility now permits plain text with BR children; both temporary editing and saved previews retain the original child nodes and restore them on cancel/toggle. Complex rich content stays protected, and independent host markup changes are preserved. renderSelection now paints current pin selection synchronously, independently of preview toggles.

New text-preview-markup.cjs passes repeated toggle restoration including original BR node identity, edit cancellation, changed-word highlights, plain/rich safeguards, host markup changes, cached selection before a held server read, and selection stability through preview toggles. Existing text-changes.cjs and text-controls.cjs pass. Syntax/whitespace checks pass. Live Sunday Bread checks confirm #1 shows “Your daily bread. A slower kind of morning.” with actual CSS highlights, off restores Good bread.<br> plus the exact newline/Slow mornings markup, and #9 shows “Made for your favorite people.” on Cakes & Catering. No WordPress content or ticket data was changed; these are browser previews. Main Dev source link only; other installed copies remain unmodified.

## December 2 — Law Spot connection investigation and request reduction

The Law Spot Cove installation recorded two GET transport failures at 16:07:48/16:09:16 UTC (25015/25003 ms) and a PATCH failure at 16:09:34 UTC (10006 ms), surrounded by successful requests. The old log discarded the underlying transport error; these timings do not establish DNS, TLS, network or service-side cause. Three sequential read-only capabilities checks through native WordPress HTTP succeeded. SSH server-log inspection was denied by authentication; no server changes were made.

Background polling now runs every minute. Page-pin reads share a one-minute in-memory result/promise keyed by search, status and local write version, cleared by a fresh snapshot; failed reads remain retryable. Text-only jobs use the complete mutation response and skip a redundant issue GET; uploads/resumed jobs retain their final read. Diagnostics retain only a numeric cURL code alongside the existing bounded log, excluding raw transport messages/URLs.

PASS request-budget, central-client, write-queue (including no redundant text-reply GET), private-reply-counts (one-minute cadence), list-navigation and native service-transport fixtures. All fixture service traffic is intercepted. PHP/JS syntax and git diff whitespace checks pass. Three runtime files match the working source on the-law-spot.localhost; originals are backed up under private/law-spot-request-reduction-20261202T101605. Changes remain uncommitted/unreleased. Intermittent stalls are not proven resolved; subsequent failures can now identify the cURL category.

## December 2 — Direct visibility actions

Make private / Make public now call the existing guarded action immediately for issues, replies and private notes in both sidebar and conversation surfaces. Removed the obsolete confirmation state/rendering/Escape handler and styles; existing ownership, parent-privacy, revision, duplicate-submit and failure handling remain. Updated usage/design guidance and fixtures. PASS note-actions, sidebar-actions and private-reply-counts with intercepted service requests, including private memory/cache isolation, actor-change purge, direct visibility transitions and narrow viewport menus. JavaScript syntax and diff whitespace checks pass. Matching JS/CSS installed on The Law Spot after private backups under law-spot-direct-visibility-*; prior request reductions retained. No real feedback visibility was changed during testing. Changes remain uncommitted/unreleased.

## December 2 — Private sidebar rows

Private issues now carry an explicit row visibility attribute, a full-row warm private surface, a stronger Private · Only you label and an accessible privacy description on the issue opener. Hover/focus/selection retain the private surface while the number rail preserves status meaning. Private metadata wraps on narrow rows without squeezing author names. Shared rows retain their normal presentation. Existing direct visibility changes update the treatment immediately.

PASS sidebar-actions with intercepted traffic, including private/public transitions and light/dark sidebar captures at 1280, 390 and 320px. Rendered captures inspected; a narrow author-wrap defect found in the first pass was corrected and the suite/captures rerun. Private label contrast is at least 5.06:1 across light/dark default and hover/selected surfaces. JS syntax and diff whitespace checks pass. Matching JS/CSS installed on The Law Spot with private law-spot-private-rows-* backups; no real feedback was changed. Changes remain uncommitted/unreleased.

## December 2 — Active-view polling and perforated privacy rail

One page-load refresh remains. Background polling now requires a visible sidebar or conversation and stops when both close or the browser tab is hidden. Opening the sidebar explicitly refreshes, reusing results started within the last five seconds; opening a conversation retains its direct issue read and resumes the active polling schedule. An in-flight read may finish after closure but cannot schedule another closed-view check. PASS request-budget covering closed initial load, reopening, recent-result reuse, sidebar checks, conversation-only checks and stopping after both surfaces close; private-reply-counts and full list-navigation also pass. The private-count fixture now permits both initial and opening reads instead of assuming only one initial request.

User rejected the warm private sidebar surface because it competed with status colors. Replaced it with a scalloped/perforated right edge and dot-matrix strip on the existing status-colored number rail, plus the neutral bold Private · Only you label. Status colors remain unchanged; forced-colors retains the explicit label without masks/dots. PASS sidebar-actions, with rendered light/dark captures at 1280/390/320px inspected. No live feedback mutations; fixture traffic intercepted. Updated JS/CSS installed together on The Law Spot after private law-spot-active-polling-perforation-* backups, verified byte-for-byte. JS syntax and diff whitespace pass. Changes remain uncommitted/unreleased.

## December 2 — Full dot-matrix fill and separate wave

Refined private sidebar rails per user direction: dot matrix now replaces the whole normal solid status fill, using the exact existing fill color with no added opacity reduction. Hover/selected fills also use matching status-color dots. The right edge is independently shaped by a repeating continuous SVG wave mask, rather than a dotted edge strip. Number/reply controls retain readable foregrounds over a small surface knockout. No new sidebar privacy hue. PASS sidebar-actions and visual inspection of refreshed light/dark captures across desktop/390/320px; diff whitespace checks pass. CSS installed on The Law Spot after a private law-spot-full-dot-rail-* backup; JS and polling changes remain intact. No real feedback changed; uncommitted/unreleased.

## December 2 — Shared gateway polling and hovered P privacy toggle

Polling responses now use a 60-second server-side transient cache scoped by the actual connection/home, WordPress user ID and canonical email, mode, guest review proof and verified guest email. Activity cursor, review-access, private-count and selected-note reads share results across browsers with the same identity. Permission callbacks still run before cache access, including native guest grant validation; no IP-based identity sharing. Atomic expiring option locks coalesce concurrent identical reads; only the owning request releases its lock. Each identity/endpoint retains at most one cached payload, bounded to 2 MiB; oversized responses bypass caching. A generation marker invalidates results after successful Service project or manager mutations, excluding the sites heartbeat. Private results stay actor-scoped in the WordPress server cache; no private payloads enter browser persistent storage.

Hovered owned sidebar issues accept unmodified P to toggle visibility, including the sidebar action menu. Row styling, privacy label and accessible description update before acknowledgment. Pending presentation survives rerenders, duplicate in-flight toggles are ignored, and failures revert the indicator. Private-to-public optimism does not publish/cache the private issue payload until confirmation. Other authors, typing/modifiers/repeat/composition, and placement guards remain. P still means previous issue outside the hovered sidebar and page note during placement.

PASS standalone activity-sync cache fixtures (identity/project/grant isolation, expiry, invalidation, concurrent reuse, failed reads, bounded payloads), native WordPress poll-cache-native (real REST permission/cache reuse, real Service request/manager invalidation, guest denial), sidebar-privacy-keyboard (instant state, rollback, ownership, menu discovery, storage safety, duplicate guards and previous navigation), request-budget, sidebar-actions and issue-keyboard. Native/browser service traffic intercepted; no real feedback mutated. Fixtures corrected for UTF-8 markup and removed a wall-clock-sensitive quick-open assertion that could exceed its five-second premise under machine load. PHP/JS syntax and whitespace checks pass. API/service/JS installed on The Law Spot in dependency order after private law-spot-shared-polling-privacy-key-* backups and verified byte-for-byte; prior CSS retained. Changes remain uncommitted/unreleased.

## 0.5.5 release source checks — December 2

Version header, runtime constant, README, changelog and JSON update metadata agree on 0.5.5. Fresh release checks pass: first-party PHP/JS syntax; complete WordPress.Security PHPCS ruleset; standalone activity cache isolation/locking/expiry/failure/bounds checks; native poll-cache and safe-transport checks; native updater WP-CLI and update-AJAX boot checks; Chrome activity-sync, sidebar-privacy-keyboard, request-budget, sidebar-actions, note-actions and write-queue. All fixture service traffic is intercepted. The activity fixture now follows the one-minute cadence and waits for the real queued-save completion before checking unchanged-card DOM stability; a concurrent host-load startup timeout was rerun successfully in isolation. No live feedback or email writes. Release artifacts are built from committed runtime files with a per-file manifest and SHA256SUMS, following the existing 150-file installable package layout.

## December 2 — Arrow navigation and privacy on the open note (unreleased)

Right/Down now move to the next issue; Left/Up move to the previous issue, including current ordering, pagination and query-bearing cross-page navigation. N/P no longer navigate. P toggles an owned hovered sidebar issue, or otherwise the currently open issue, with the same ownership/revision/duplicate guards. Placement P still creates a page note. Navigation tooltips and aria-keyshortcuts reflect the new arrow bindings, and the open-issue visibility menu also advertises P.

Optimistic privacy presentation now covers both sidebar and open-note labels/thread backgrounds, including inherited thread privacy; independently private replies stay marked private when publishing a parent. Pending state is presentation-only and survives rerenders without mutating confirmed content or caching unconfirmed private publication. Failure restores indicators.

PASS issue-keyboard (horizontal/vertical navigation, bounds, pagination/query/mobile and field guards), sidebar-privacy-keyboard (sidebar/open-note instant toggles, failure rollback, no unconfirmed private persistence, explicit P plus all four arrows in the reply field and search guards, ownership/modifier/repeat/composition), and note-actions. All HTTP intercepted; no real feedback changed. The delayed fixture now waits for its controlled request handler before releasing responses. JS syntax and diff whitespace checks pass. JS and runtime shortcut docs installed on The Law Spot after verifying its released baseline and making private law-spot-arrow-privacy-* backups. Local source remains uncommitted/unreleased; published 0.5.5 artifacts are unchanged.

## 0.5.6 release source checks — December 2

CHANGELOG.md and shortcut documentation describe arrow navigation and P privacy on the open note; header/runtime/README/update.json agree on 0.5.6. Fresh Chrome issue-keyboard, sidebar-privacy-keyboard and note-actions checks pass, covering all four arrows, pagination/query/mobile navigation, immediate privacy presentation, rollback, private storage safety, native typing/search/reply guards, ownership/modifiers/repeats/composition and existing lifecycle actions. Native WordPress updater WP-CLI and update-AJAX boot checks pass, as do first-party PHP syntax, JavaScript syntax and WordPress.Security PHPCS. All fixture HTTP is intercepted; no real feedback or email writes. No service deployment or database migration is required.


## December 4 — Optional standalone transport (feature branch)

The shared client accepts `FeedbackPressConfig.transport.request(url, options)` while retaining the WordPress adapter by default, including trusted headers and one-time guest nonce renewal. Deletion is a separate optional capability, falling back to the existing private-note flag for WordPress. No CSS, version, released archive or update feed changes.

PASS controlled Chromium: anonymous-review, review-access, private-notes, comment-edit, note-actions, write-queue, job-restore-navigation, attachment-retry, sticky-notes, list-views and cross-page-list-position (11 suites). Service checks pass 90/90 on disposable Linux PostgreSQL; its real browser fixture exercises the shared UI on a plain website without WordPress, including acknowledged writes, reload, JPEG screenshot upload and deletion. Production service/database/configuration are unchanged. Work is retained on `feat/standalone-client`; the checkout linked into existing local sites returns to released main after the local checkpoint. See the matching standalone checkpoint in docs/CENTRAL-SERVICE-PLAN.md and the service's docs/STANDALONE-CLIENT.md for setup and limits.


## 0.5.12 — WordPress-only transport integration

Merged released 0.5.11 mentions into the shared-client transport groundwork. PASS controlled Chromium: review-access (including guest nonce renewal and request-ID retention), anonymous-review, desktop/touch mentions, private-notes, comment-edit, note-actions, write-queue, job-restore-navigation, attachment-retry, sticky-notes, list-views, cross-page-list-position and email-verification. Notification-opening uses the current service's exported landing page and intercepted destinations. Site-user resolution, native normal/update-AJAX updater boot and WordPress.Security pass. No real feedback/mail was used. Service full verification passes 94/94; standalone routes remain disabled without configuration.


0.5.12 publication receipt: the 154-file ZIP, manifest and checksums match committed source and anonymous public downloads before updater advancement. Service 0.1.10 is deployed without browser migration/configuration, preserving DB/media/configuration hashes. The source-linked Main Dev/Harrison runtimes report 0.5.12; the canonical feed offers 0.5.12. Full receipt and backup paths are in docs/CENTRAL-SERVICE-PLAN.md.
