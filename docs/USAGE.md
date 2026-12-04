# FeedbackPress usage

For clients reviewing a gated live site without a WordPress login, see [Client review links](REVIEW-LINKS.md). Review links grant shared feedback access only; private notes still require WordPress login.

The current central-service beta is documented in [Central service testing](CENTRAL-TESTING.md). It replaces the peer-sync backend; old shared-key and peer endpoints are no longer active.


The Issues list has one page-view menu: **Issues by page** divides the complete project list into neutral page headers, **Issues list** shows one flat list, and **Current page** limits it to the exact current address, including query parameters. Click a page title, its trailing chevron or the surrounding header space to expand/collapse its issues. Click directly on the inline page URL to navigate. Folds animate briefly and honor reduced motion. The status summary beside the page view shows the selected count (or All statuses), keeps a fixed width sized for All statuses, and opens or closes a drawer below the controls. Its five colored icon buttons select any combination of visible statuses and show matching issue counts. The drawer starts open and remembers your open/closed preference across visits; clicking elsewhere or opening a ticket leaves it in place. The sort-arrow icon in the header offers Created, Last edited, or Completed with oldest/newest first; its tooltip shows the current order. Defaults are Issues by page and Created: oldest first. Page groups retain alphabetical URL order and sort their issues by the chosen chronology. Issues without a completion date appear last in either completion direction. Selecting either Completed sort automatically includes Done in the current status filters; other selected statuses stay selected.

These choices persist in the browser tab across navigation. Current page follows the page you navigate to. Explicit view changes reset the list to the top; status changes and replies retain the active list order and position until the next explicit view change or reload.

Issue rows show counts for shared replies plus private notes you are authorized to read. A compact attachment strip previews up to three thread uploads, excluding automatic screenshots, with +N for additional files. Click a thumbnail or file marker to open its preview directly in the lightbox without opening or navigating to its issue. For a one-click file save, use Download in the lightbox or the download icon on a thread attachment/screenshot. Sidebar thumbnails have no separate download button. Click the issue title/reply count or +N to open the full thread. Clicking the selected issue again (its title, number, reply count or row background) deselects it and closes its conversation while leaving the sidebar open. Unsent reply drafts are kept. Documents, PDFs and unavailable uploads use file markers; image previews load as rows become visible.


Use the four icons at the bottom of the list to choose **Left** or **Right**, and **Overlay page** or **Make room**. Hover or keyboard-focus an icon for its tooltip; the active choices are highlighted. Make room proportionally scales the whole page beside the desktop sidebar, including the admin bar and fixed headers. FeedbackPress stays full size, and the site keeps its normal line wrapping and responsive breakpoints. Overlay keeps the page at normal size. These choices follow navigation within the tab. On narrow screens the controls retain your desktop choices, and the list/page use separate views.

**C** starts placing feedback without closing an open desktop list. Press C again outside a field to cancel placement/drafting and keep the list. On a narrow screen C returns from placement to the list. **Escape** closes review.

Press **C** (or Leave feedback) to show the large dotted **+ ADD PAGE NOTE** area halfway down the left edge of the page. Click it to create a note without an element position. The area also appears while dragging an existing pin; drop a regular pin there to convert it, or choose **Make page note** from its ticket menu. It disappears when placement ends or the composer opens, and stays hidden during ordinary review. Existing page-note markers remain stacked oldest first along the left margin, centered vertically, and stay available while scrolling. The drop area appears below the last page note with a gap, so they do not overlap. Drag a page-note marker onto an element to attach it again. Conversion preserves text, author, page, number and privacy. Escape cancels a drag; failed saves retain the original target. Existing status filters apply. Text-change suggestions keep their element targets for previewing wording. **P** during ordinary placement also creates a page note.

Open the three-dot button next to **your** issue, reply, or private note for **Edit**, **Make private / Make public**, or **Delete**. These owner actions require a logged-in WordPress user with the matching email and project access. Making an issue private protects its whole thread and attachments; publishing it does not publish separately private replies/notes. Publish a private parent issue before sharing a child note. Visibility changes and Delete act immediately without a confirmation step. Press P to toggle private/public on your hovered sidebar issue or, otherwise, the open issue. Its indicator updates immediately and reverts if saving fails. Right/Down open the next issue; Left/Up open the previous one. During ordinary placement, P still creates a page note. Backspace and Cmd/Ctrl+Backspace delete the targeted issue outside text fields. Delete removes the item from review and retains a protected recoverable record; it does not delete other authors' individual notes or immediately erase stored files. Private edits/drafts and pending uploads stay in memory only, so keep the page open until they finish.

Click the author name below an original comment or saved reply to change that comment’s displayed attribution. Choose an existing person or **Add person…** to enter a name and email. Each reply changes independently; reassignment does not transfer edit/delete ownership. Guest reviewers must verify their email or log in before making changes.

Double-click the title or description of a ticket you can edit, or your reply/private-note text, to edit that field in place. Click elsewhere inside that ticket, or press Cmd/Ctrl+Enter, to commit it. Escape discards the field changes and keeps the ticket/sidebar open. Inline fields have no Save/Cancel buttons. The first non-link click elsewhere in the ticket commits the edit; use a subsequent click to operate a ticket control. Clicking outside the ticket does not save it. Escape from a pristine new-ticket composer closes review entirely. The other field and unsent reply remain intact. Links keep their native behavior. **Edit** remains in the three-dot menu and opens the full editor with Save/Cancel; restoring a failed edit also uses that full editor. Existing ownership and revision checks still apply.

Shared replies and your private human/agent notes appear together in posting order, oldest first. Editing or making a note public preserves its original position. Today’s posts show relative times (seconds/minutes/hours ago); earlier local calendar days show a short date and time without the year. Hover the time for the exact timestamp. Visible times refresh locally without replacing the thread or disturbing drafts.

Rapid review: shared/private writes use a per-project one-minute allowance of 600 changes per logged-in WordPress user, or 120 per guest IP. Background snapshots and ordinary reads do not use it. A limit response shows remaining seconds and Retry-After; failed edits remain available for deliberate Retry. Background errors are not proof that an issue was deleted. Missing feedback and missing attachments have separate messages.


The × on a failed background notification dismisses that message. Shared unsaved text/files remain recoverable: use the **notification-history icon** (with its count) at the bottom of the sidebar, then use **Retry** or **Restore draft**. Dismissal does not retry or override a stale revision. Private failed notes are recoverable only while that page remains open; they are never stored in the browser's persistent work queue.


New browsers default to the original numbered dots. Use the pin/dot **Markers** control in the sidebar footer to switch to sticky notes; the choice is remembered per site. New sessions start with the sidebar on the right and Scale page to fit selected. Existing saved preferences take precedence; select the fit icon to change an older Overlay session.

### Responsive review in 0.3.0

Scale page to fit remains the default on the right. Cached shared issues open immediately; shared replies, edits, status changes and pin moves appear locally while the service saves them. Attachments upload separately, so a slow upload does not hold up those saves or navigation. Failed pin moves return to the saved location and remain retryable. Rapid unsent status changes on the same issue combine into the final choice. Already sent requests retain their revision checks and retry keys. A server cooldown delays queued requests; it does not freeze the interface.

Selecting another issue on the same page scrolls smoothly without reloading the document. Reduced-motion preferences skip the animation. Scrolling the page manually takes over immediately. Cross-page navigation still loads the destination WordPress page.

The existing WordPress update feed offers normal release 0.3.0 to legacy and central copies. A legacy copy needs an account key and a selected/new central project after updating. Old local feedback remains untouched and is not imported.

## Attachments

Use the paperclip, or drop files onto an open issue or its sidebar row. Files in one drop and consecutive drops onto that issue share one attachment reply; adding a text reply, switching issues or closing review starts a new group. Drop replies are shared, so a private draft is never silently published. Saved comment text remains available when an upload fails; use Retry without creating another comment.

Each file can be up to **15 MiB**. Supported images are JPEG, PNG, WebP, GIF, HEIC/HEIF, AVIF, TIFF, BMP/DIB and a restricted SVG subset. PDF, XLSX, CSV, TSV, ODS, legacy XLS, DOCX and PPTX are also supported. Video, old DOC/PPT and macro-enabled Office formats are unsupported. Files stay in the central service, outside the WordPress Media Library, under your account storage allowance and 60-day retention.

Images are oriented and reduced to fit within **3000 × 3000 pixels**, without enlargement. Automatic screenshots are captured and uploaded as JPEG. Manually attached non-JPEG screenshots/text/graphics use lossless PNG, recognized photos use JPEG, and transparency stays in PNG. Previously uploaded files are unchanged. Supported animation keeps its frames as animated WebP; APNG and animated AVIF are rejected. Inputs above 32 million decoded pixels across all frames or 100 frames are rejected. SVGs must be at most 512 KiB and use supported static vector features; active/external content is rejected. Their preview is a PNG, while Download saves the accepted SVG.

Click an attachment to open its lightbox preview. Spreadsheets show sheet tabs and a bounded table, DOCX shows text paragraphs and PPTX shows slide text. Formulas are never calculated; available cached values are shown. These text previews omit document layout, embedded images/objects and active links. A truncation notice explains when only part of the file is displayed. Use Download to save the complete original spreadsheet/document. Images download in their processed format, which can change the extension. PDF viewing depends on browser support.

Encrypted Office/ODS files, macros, embedded objects and external resource connections are rejected. Ordinary web/email hyperlinks are shown as inert text. Legacy XLS is restricted to BIFF8 worksheets; named ranges, object records, external workbook references and other unsupported features can cause rejection. Save those files as XLSX or CSV and try again. Previews are not a substitute for opening the complete original in its authoring application.

## Issue card controls

The card puts statuses on the left and navigation, the issue owner’s action menu and Close on the right. The issue number appears beside its author/date, below its title and description. Reply and private-note menus apply to their own notes; the header menu applies to the whole issue.

URLs in issue descriptions, replies and private notes render as gray underlined links. HTTP/HTTPS and www links open in a new tab, keeping the feedback conversation open. Editing preserves the original text.

Click an attachment image to open the lightbox. Hover or keyboard-focus its tile to replace the caption with a download icon; clicking that icon downloads the file directly. Touch screens always show the download icon. The reply field contains its paperclip, Private note toggle and Reply button in one bottom toolbar. A full-width divider separates the composer from the conversation. Only the thread scrolls; the header controls and reply input stay visible.

Issue rows stay white. The colored left rail holds the issue number and compact reply count. Titles appear above the author, with attachments in a separate strip; status controls appear on hover or keyboard focus, and stay visible on touch screens. The active status icon uses its matching soft color fill without a dot, while keyboard focus has a separate outline. Hovering or selecting an issue reverses the colors in its left rail, with a short transition; the row body stays white. The same five icons and short status-name tooltips appear in the list, card and creation form.

The sidebar header shows overall open and closed issue totals for the project you can access. Done counts as closed; To do, Information needed, Doing and Review count as open. Search, page scope and status filters change the list without changing these totals. Completing/reopening an issue updates the header immediately; private original issues count only for their authorized owner.

In Settings → FeedbackPress, enter your license or account access key in the visible text field (including TextExpander). It clears after connecting; the connected page keeps key entry under Account connection. Project selection and Review access are the main sections. Notification links sit under Connected sites; disconnect is under Account connection.

## Text suggestions

Choose **Change text** or press **T**, then select a plain-text paragraph, heading or label. Edit directly on the page or use the synchronized **Change text to** field, then **Save suggestion** (Command/Ctrl+Enter also submits). Highlighting text before C, or after entering C placement, also opens text mode. The full supported text block is saved; selecting a few words preserves the surrounding wording. Rich/container selections are currently excluded to preserve their markup.

Saved cards show stacked original/replacement rows for text of 10 words or fewer, and a single inline diff for longer text. The longer of the two versions determines the layout. Both emphasize red deletions and green insertions. Hover or focus the new wording for **Copy replacement**, which copies its full plain-text value. The sidebar's **Show text changes** eye control previews all visible same-page suggestions in place, on by default. Changed-word highlights distinguish suggestions (a dotted underline is the fallback on older browsers); pins remain and closing a card does not remove the preview. Toggle it off to restore originals; the boolean preference follows navigation. Conflicting proposals for the same block and source text changed outside FeedbackPress are not overwritten. This is a browser review preview: applying changes to WordPress is a separate action.

Opening or navigating to an issue updates the address to `#feedbackpress=<issue-id>`, including selections on the same page. Copy that URL to link directly to the selected issue; existing path/query parameters are preserved. Same-page selection does not reload the page or add a browser-history entry per issue. The link selects an issue but does not grant access: recipients still need the site's normal access or a review link.

Drag an issue window by its header to move it independently of its marker. The dock icon places it beside the desktop sidebar; dragging undocks it. Drafts stay intact and floating positions reset on reload. Focus the Issue N handle for arrow-key movement or Home to reset.

Use **Change text** or **T** for wording suggestions. Clicking a label/paragraph’s padding selects its full text; clicking between characters places the caret. Button-styled links and simple nested labels keep their icons/link attributes. Saving creates a suggestion; WordPress publication remains separate.


Subscription owners who are logged in as a site administrator can open **Environments** above the sidebar footer. Choose another connected copy to open its homepage in a new tab with feedback requested. Every environment link includes its own magic review grant and opens the sidebar. An existing WordPress login takes precedence; private notes still require that login.

Inline fields use the same text color as saved content and fit their content as you type. Long titles wrap while editing; descriptions and private notes grow and shrink without an internal scroll box.

Open ticket windows make room for the page-note markers and visible drop area, using a shorter scrollable conversation when space is tight. The markers remain reachable when a small viewport cannot fit everything, so you can drag between page and element notes without first closing the ticket.

The page-note drop area adapts its text and dotted border to the page beneath it: translucent black on light/cream surfaces, white on medium/dark surfaces. It also samples readable images; images that block pixel access use a fallback.

During creation, the page-note area keeps its plus icon on hover and changes the placement cursor from a circle to a square. Drop-area instructions are uppercase.

The issue-number drag handle has no move tooltip or mouse-focus box; dragging and keyboard movement remain available.
