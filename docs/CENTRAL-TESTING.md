# Central service pilot

FeedbackPress now saves shared issues, replies, authors, statuses and files to a central API. WordPress stores its encoded limited account-management and active site/project connections, local review access and bounded diagnostics. Existing peer-sync feedback is not imported or deleted. This is a breaking beta; do not use the old peer-sync APIs/tests against it.

## Connect sites

Open Settings → FeedbackPress. Connect your account with a license or account access key, then search and select a project. License/root keys are used once and never saved in WordPress. A limited manager credential stays server-side for project selection and site management; a separate site-bound token accesses feedback. WordPress administrators can manage projects in the connected account. No connection codes are needed.

Switching projects removes this URL from the old project without moving feedback. Remove beside a site revokes its project access and prevents automatic rejoining; an administrator can explicitly select a project to reconnect it.

A database clone keeps the encoded connection and automatically registers the new home URL when the overlay is used. A known destination URL keeps its centrally selected project even when the copied database names a different project. It does not need to know whether it is local, staging or production. Unrelated copies should disconnect and choose a different project.

Every review-capable page can display filtered passive pins. Feedback refreshes on page load and when the sidebar opens, reusing a result from the last few seconds. Background checks run once per minute only while the sidebar or a conversation is visible, and pause when the browser tab is hidden. Closing both surfaces stops recurring checks; returning to a closed page does not resume them. WordPress shares polling results for 60 seconds across browsers using the same project, credential and reviewer identity, with a per-request lock. This includes activity, review-access state, private reply counts and selected-note reads; guests retain their normal access checks. Cache entries are bounded to 2 MiB per identity/endpoint and are transient server-side results, not WordPress posts. Successful project/site or account-management mutations invalidate them immediately. Different users and review grants never share private payloads. There is no WordPress sync cron or manual sync button. Writes go directly to the service; failed writes retain the draft for retry.

Attachments are streamed through the WordPress gateway and saved only centrally, with a 15 MiB input limit and 60-day expiry. Images are processed within 2500 pixels; PDF, spreadsheets and DOCX/PPTX have previews. See [supported formats and restrictions](USAGE.md#attachments). The pilot has an explicit test storage allowance, not a finalized paid plan limit. No WordPress Media Library records are created.

## Agents

Use the WordPress installation's ordinary authentication. Local WP-CLI requires an explicit user:

```sh
wp --user=<login> feedbackpress list --statuses=todo,review
wp --user=<login> feedbackpress get <issue-uuid>
wp --user=<login> feedbackpress status <issue-uuid> --status=done --revision=<current-revision>
wp --user=<login> feedbackpress note <issue-uuid> --body='Private implementation note' --agent='Codex'
wp --user=<login> feedbackpress notes <issue-uuid>
wp --user=<login> feedbackpress reply <issue-uuid> --body='Shared client-facing reply' --revision=<current-revision>
wp --user=<login> feedbackpress convert <issue-uuid> <note-uuid> --revision=<note-revision>
```

`note` defaults to private. `reply` and `convert` are explicitly shared. Private notes sync centrally but are returned only for the server-resolved logged-in WordPress email matching their owner. Guest-entered emails and browser-supplied actor headers do not grant access. Connected administrators/project credential holders are trusted to attest actors. Convert to shared note publishes one human comment while preserving body/timestamp and protected agent audit. REST conversion requires `publish:true`; an old private-conversion payload is rejected. Existing private human notes remain private.

REST mirrors the overlay under `feedbackpress/v1`: issues, replies, status, target, comments, files, and `issues/<uuid>/notes`. Use WordPress Application Password authentication for remote agents and a UUID `Idempotency-Key` for each mutation. Retry the same payload with the same ID; fetch the current issue revision before a deliberate new change. Project/account credentials never need to be given to the agent.

## Checks

`tests/central-gateway.php` runs only on a disposable `feedbackpress-qa-*` WordPress site and creates test issues. Frontend `.cjs` fixtures intercept all writes; legacy peer-storage tests have been retired. See the service repository's `npm run verify` for PostgreSQL isolation, retries, media quota/expiry, private-note ownership and export/restore checks.

The current uncommitted revision also includes layered anchors, complete query-bearing page URLs, short-lived shared browser caching and persistent shared upload jobs. See UPDATE-REVIEW.md for verification, runtime status and the coordinated rollout gate.

The pending revision adds Up/Down navigation through the current list, including pagination and query-bearing pages. Outside typing controls, 1 To do / 2 Doing / 3 Review / 4 Done affect the last issue used with the mouse or keyboard. Move the mouse over another row/pin to retarget; a stationary pointer or redraw cannot override keyboard navigation. Run `NODE_PATH=/tmp/feedbackpress-browser/node_modules node tests/issue-keyboard.cjs` for isolated acceptance; it sends no real requests.

Cross-page review now restores a recent shared list/selection and list/thread scroll before refreshing. It skips repeated drawer animation and placeholders for a warm view, while the site still performs normal navigation. The existing scoped session cache includes a 30-second navigation handoff for visible rows (including visible Done rows), with the same 200-entry/1 MiB bound and no private content. `tests/navigation-continuity.cjs` holds API delivery until after first styled paint and checks query-page/mobile navigation, long reading pauses, exact scroll, failure/expiry and project/actor isolation. `tests/list-navigation.cjs` also models the real gateway's all-ID activity snapshots to keep old pages from being appended as new issues.

Five-status controls: 1 To do / 2 Information needed / 3 Doing / 4 Review / 5 Done. New/default views include To do, Information needed and Review. The filter menu shows counts across the matching shared project/search results, including unchecked statuses and later pages. Counts update after local status edits without changing list order. Run tests/statuses.cjs for defaults, counts, shortcuts, search and narrow layout.

While reviewing feedback, Right/Down open the next issue and Left/Up open the previous issue, following the current list/order/pagination/page rules. P toggles privacy on an owned hovered sidebar issue or, otherwise, the currently open issue. N no longer navigates. These keys ignore fields/editors, modifiers, repeats, composition, filter menus and media dialogs. P still chooses whole-page feedback during ordinary placement. Navigation tooltips and aria-keyshortcuts expose the arrow bindings.

## 0.3.0 performance acceptance

Use NODE_PATH="$HOME/Library/Application Support/FeedbackPress/test-tools/node_modules" with node tests/instant-interactions.cjs, tests/write-queue.cjs and tests/scroll-focus.cjs. Run the strict latency fixture directly and alone after other browser checks; it measures a double-frame paint boundary with 200 issues, 600 content sections, a real font, fit mode and theme noise. Final three runs: 16.9/31.1/31.2/22.6ms, 16.7/18.1/31.0/24.2ms and 16.5/18.5/30.9/23.9ms. Earlier slow candidate/captured-run measurements remain recorded; no universal scheduling guarantee. All 39 intercepted browser fixtures pass across broad/focused runs, including final nine geometry/queue regressions. Native updater tests cover legacy/beta offers through the existing update.json. See UPDATE-REVIEW.md for exact scope and the blocked fresh PostgreSQL rerun.

## Built-in agent workflow

Start with **feedbackpress/agent-guidance** through WordPress Abilities/MCP, **GET feedbackpress/v1/agent-guidance** through an authorized REST connection, or **wp feedbackpress guidance** locally. The plugin registers a discoverable read-only tool when the WordPress Abilities API and a compatible MCP adapter are available; older WordPress copies still have REST/WP-CLI guidance. MCP exposure does not bypass the existing review-access permission check. It does not create a separate service account or require project keys.

Local agents select the authorized native user for work: `wp --user=<login-or-ID> feedbackpress ...`. A local hostname alone grants no REST or private-note permission. Remote agents use their connected WordPress identity. The guidance identifies that native user without exposing their email, account keys or project credentials.

- Read the issue/current revision and relevant discussion, do the actual work and verify it. Use **Doing** while working.
- Use **Information needed** (`needs_info`) for a specific missing answer; ask one short actionable question.
- Use **Review** (`review`) for work needing human feedback, approval or subjective confirmation.
- Use **Done** (`done`) only for objectively verified completion. Changing status does not prove the fix.
- A note is optional. When useful, write one or two short sentences about the result, blocker or question. No activity diary, long reasoning or pasted logs.
- A connection confirmed to represent a real human may use private agent notes for that native WordPress email. Dedicated agent-only connections use short, safe public replies. If human ownership is uncertain, use a safe summary or omit the note, and never publish private details. Account type is guidance-based; no profile flag or new privacy authorization has been added.
- Preserve the existing privacy of every issue, reply and note unless the user specifically requests that visibility change. Making private notes public, making shared notes private, converting notes to shared and changing parent issue visibility all require that request. Completing work, editing content or updating status does not authorize a privacy change.
- `note` writes privately; `reply` is explicitly shared and requires the current revision. Use the right operation intentionally. Do not convert private notes to shared without explicit authorization. Existing private access checks remain unchanged.
- For proposed copy, use `target.text_change` with the full original/proposed paragraph or heading and a selector. The UI generates the word diff. Use regular notes for context/results. Saving a suggestion or marking it Done does not apply it to WordPress; applying/publishing is a separate authorized action.

Mutations use the current revision and an idempotency UUID; retry identical bytes with the same key, respect Retry-After and avoid repeated writes. The guide is descriptive and read-only, with no ticket/account mutation or note creation.

When referencing a shared ticket in user chat, retrieve its direct magic link with `feedbackpress/ticket-link` (`issue_id`), `wp --user=<administrator> feedbackpress link <issue-uuid>`, or `GET issues/<uuid>/review-link`. Link the ticket reference to the returned URL. Any connected-site administrator can use this; private tickets cannot be magic-shared. If sharing is unauthorized, use an authenticated issue URL and briefly state that login is needed. Do not invent a grant or read project keys.
