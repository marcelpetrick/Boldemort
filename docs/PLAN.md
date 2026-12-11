# Boldemort implementation plan

1. Canonicalize the supplied vision and capture provisional decisions.
2. Build and test a single textarea, Unicode styling, source-positioned GFM
   conversion, reversible mode switches, history and armed formatting.
3. Add clipboard and export, writing metrics, LinkedIn guidance and diagnostics.
4. Implement a compact responsive UI with light, dark and system themes,
   English and German, and short help that expands after four seconds.
5. Exercise keyboard, composition, conversions, files, clipboard,
   accessibility, narrow screens and the GitHub Pages subpath.
6. Run static checks, tests and coverage, review for data loss and UX friction,
   capture a screenshot, and document usage and dependencies.
7. Commit and push, then verify GitHub Actions and the published Pages site.

## 0.4.2 dependency and release checks

1. Check exact package pins and CI tool versions against upstream registries.
   Update compatible stable releases and regenerate the lockfile and inventory.
2. Run the shared pipeline and sandboxed mutation tests. Confirm the editor
   still round-trips Markdown and Unicode, copies and exports both formats,
   and runs offline on Chromium, Firefox, and WebKit. Require at least 98% line
   coverage and an 80% mutation score.
3. Check that the editor, README, changelog, and package agree on version 0.4.2.
   Verify the archive and checksum, push the reviewed commit to `main`, then
   verify CI, the tagged GitHub release, and the deployed Pages version.

## 0.4.3 nested list formatting

1. Reproduce the reported refusal: Bold on an item inside a nested agenda
   list reports protected Markdown syntax in both editor modes.
2. Keep only list markers literal for nested, ordered, and multi-line lists.
   Keep task lists protected. Cover selection, whole-draft formatting, and
   Markdown and Unicode round-trips in unit and browser tests.
3. Update outdated exact pins except TypeScript, which the TypeScript ESLint
   peer range still holds at 6.0.3. Run the shared pipeline and mutation
   tests, bump to 0.4.3, and commit for review.

## 0.4.4 keyboard shortcuts

1. Add underline, strikethrough, and bullet shortcuts in both editor modes.
   Keep native shortcuts outside the draft and skip mode and copy shortcuts
   that collide with browser developer tools.
2. Show shortcuts in the short hints in English and German, and declare them
   with `aria-keyshortcuts`. Cover them in browser tests on all engines.
3. Run the shared pipeline and mutation tests, bump to 0.4.4, push, and
   verify CI, the release, and Pages.

## 0.4.5 punctuation and angle brackets

1. Reproduce both reported gaps: whole-draft Bold skips `<-- check` lines,
   and Unicode to Markdown splits bold around punctuation.
2. Wrap text with `<>*_~` only when a reparse confirms one styled span.
   Bridge inert characters inside a styled run and keep remembered
   spellings, such as `__one__, __two__`.
3. Run the shared pipeline and mutation tests, bump to 0.4.5, push, and
   verify CI, the release, and Pages.

## 0.4.6 complete coverage

1. List every uncovered line, statement, and branch in unit and browser
   coverage, and classify each as reachable or unreachable.
2. Remove unreachable fallbacks. Add tests for each reachable branch and
   fix any defects they expose.
3. Enforce 100% for all four metrics in Vitest and the combined coverage
   script, run the shared pipeline and mutation tests, then release 0.4.6.

## 0.4.7 balanced parentheses

1. Reproduce the split run in `**Speaker: Gärtner (AVP, GitLab**)`.
2. Keep a trailing `)` in a styled run only when it closes an unmatched `(`
   from that run. Leave `(**A**) x` unchanged.
3. Run the shared pipeline and mutation tests, then release 0.4.7.

## 0.5.0 local draft saving

1. Replace the manual-only draft decision in the product brief. Add a
   default-on **Save draft locally** control alongside the editor.
2. Save the document after edits, formatting, undo, redo, and mode switches.
   Reopen the same URL in a new tab after closing the editor. Verify the draft
   restores in the same mode and both representations keep their exact text.
3. Turn saving off and verify the browser copy is removed immediately, even
   when another tab continues editing. Verify later visits stay blank with
   saving off. Re-enable saving and verify the current draft is saved.
4. Verify confirmed Clear draft removes the saved copy and undo can save it
   again. Exercise malformed data and blocked or full storage without losing
   access to editing or export. Verify a failed preference change keeps the
   prior setting visible and reports the error. Check saving help on keyboard
   focus and label hover.
5. Update the README, screenshot, and changelog. Run local and browser checks,
   sandboxed mutation tests, and the release archive check before committing.

## Mutation coverage improvements

1. Use the 85.48% sandboxed score as the baseline. Keep the existing
   mutation scope and reach at least 90.48% in the first increment.
2. Add regression scenarios for surviving mutants whose changes affect
   document edits, conversion, selection, formatting, or writing analysis.
   Check expected output in both editor modes and preserve complete coverage.
   Verify that applying bullets preserves complete code blocks, including
   nested blocks and indentation beyond four spaces. Verify that indented
   code containing fence characters produces no unclosed-fence warning.
3. Run the sandboxed mutation suite and the shared pipeline. Record the
   measured score before targeting 95.48%, then check whether remaining
   mutants can be distinguished by supported behavior on the way to 100%.

## 0.5.1 public release

1. Review the release changes since v0.4.7 and check tracked Markdown.
2. Verify that a rejected opt-out preference write preserves the saved
   draft. If deleting the snapshot fails after opt-out, verify the switch
   stays off and the editor reports the failed deletion. Verify that
   turning saving back on retries the deletion before writing a new copy.
3. Run the shared pipeline, push the reviewed commit and matching SemVer
   tag, and verify the public release, SHA-256 checksum, and deployed build.

## Repository maintenance

1. Establish the v0.5.1 release and `main` baselines. Verify the archive
   checksum and workflow conclusions. Reproduce current installation,
   audit, and pipeline failures in an isolated copy.
2. Verify exact dependency and workflow pins against upstream releases.
   Apply compatible fixes, regenerate the inventory, and require a clean
   install and audit. Exercise the editor in Chromium, Firefox, and WebKit.
3. Keep the product brief canonical when moving it into `docs/`. Check
   maintained Markdown, local and external links, and all Mermaid diagrams.
   Confirm the text describes default-on browser draft saving.
4. Publish separate line, branch, and mutation measurements from successful
   main-branch CI. Ensure a failed check cannot replace the published metrics.
5. Preserve complete application coverage and the existing mutation gate.
   Measure first-party TypeScript across the mutation suite, with timeouts
   and unexecuted mutants receiving no credit toward the maintenance gate.
6. Review and verify the exact release candidate locally and on GitHub.
   Check its tag, public assets, and checksum, then remove temporary outputs.

## 0.5.5 maintenance

1. Confirm that v0.5.4, its checksum, and the CI, Release, and Pages runs for
   `main` are green. Recheck Dependabot alerts and deferred updates.
2. Update exact pins to the latest compatible stable releases. Keep the
   Playwright runner matched to the CI container image digest.
3. Render every Mermaid diagram and check all local and external links.
4. Run the shared pipeline in the CI Playwright container and keep complete
   line and branch coverage. Mutation testing is left to CI in this cycle.
5. Push to `main`, then verify CI, the v0.5.5 release and checksum, and Pages.

## 0.5.6 maintenance

1. Recheck the v0.5.5 baseline, Dependabot, and deferrals M-001 and M-002.
2. Update Playwright with its multi-architecture CI image digest and close
   M-002. Keep TypeScript 6.0.3 while M-001 still applies.
3. Recheck documentation, run the shared pipeline in the new container, push,
   and verify CI, the v0.5.6 release and checksum, and Pages.

## Progress

- The second sandboxed mutation checkpoint reached 95.48% with zero
  uncovered mutants in the existing five-module scope. The CI gate is 95%.
  Keep equivalent mutants in the report. For example, changing the
  selection-start test from `index < start` to `index <= start` only
  adds a case that assigns the current `start` back to itself.
- The first mutation checkpoint reached 90.82% in a full sandbox run,
  exceeding the 90.48% target. Regression tests now distinguish changes in
  span formatting, selection, writing statistics, and draft restoration.
- Verified default-on saving, tab close and reopen, opt-out, Clear draft,
  undo, and storage failures in Chromium, Firefox, and WebKit. Verified the
  0.5.0 archive checksum and repeated the storage checks across a full
  Chromium restart using the unpacked site.
- Vision intake complete. Both input files matched byte for byte.
  [The product vision](vision.md) contains the canonical copy.
- Editor first pass complete. The browser workflow is running on Chromium and
  Firefox. Next, wire the release checks and strengthen coverage across the
  whole editor.
- Local pipeline passed with Chromium, Firefox and WebKit. Added Actions
  verification, Pages publication and checksum-backed releases from SemVer tags.
- Added a 98% combined line coverage gate for every application module and
  sandboxed mutation testing for conversion, editing, and writing analysis.
  Regression tests exercise offline use, long drafts, and clipboard fallback.
- The first remote mutation job passed. Fixed the Firefox launch environment
  for the browser job by matching the GitHub runner's user inside the container.
- Self-review tightened source-aware round-trips, preserved literal code and
  task markers, and verified simple bullet conversion. Added scroll-aware
  diagnostics, hoverable long help, and bundled license notices.
- Verified an article-length paste and follow-up edit in all three browsers.
  Added release and Pages artifact dry runs while awaiting license confirmation.
- Moved supporting docs into `docs/` and tool configuration into `config/`.
  Updated all pipeline and release paths. Added the author and Pages link
  near the top of the README and reviewed the reorganization against main.
- Confirmed GPL-3.0-or-later and corrected the author credit to Marcel Petrick.
  Added clean-checkout installation to the shared verification pipeline before
  enabling public Pages deployment.
- Reviewed exact npm pins against the registry. Updated KaTeX from 0.16.47 to
  0.19.1 to clear the audit. Kept TypeScript at 6.0.3, the latest stable version
  supported by the TypeScript ESLint peer range.
- Verified YayText’s published Unicode line mappings and recorded defaults,
  alternatives, and round-trip acceptance in the vision. Verify exact
  clipboard bytes, pasted variants, and the editor’s help and project links
  before publishing to GitHub Pages.
- Compared fonts against the actual Unicode output. Use the system UI font
  in Unicode mode so stroke overlays render through letters. Test the font
  switch and retain monospace in Markdown mode.
- Reviewed published main and all tracked Markdown. Fixed Markdown edge
  cases, ran ShellCheck directly, and added the vision to the lint gate.
- Added two README charts from historical CI measurements and Git revisions.
- Added Random font, the Bavarian theme, and an open overview above the draft.
  Verify glyph preservation, selection undo, typing toggle, theme accessibility,
  and localized labels before publishing.
- Reviewed surviving mutants from the 72.59% baseline. Added regression tests
  for externally observable editing, conversion, and analysis behavior. Keep
  the same mutation scope and enforce an 80% overall minimum.
- From the 85.62% baseline, reproduce and fix armed typing beside other
  Markdown styles and Unicode line styling without `Intl.Segmenter`.
  Verify compatible typing continuation, styled emoji round-trips, and undo
  before rerunning mutation and the release checks.
- Reproduce the v0.3.2 review findings in browser tests before changing the
  editor. Verify armed Bold at a nested closing delimiter and immediately
  before a bold opener in both Markdown and Unicode. Preserve the previous
  bold-italic and punctuation checks, then run the release gates.
- Verify Ctrl+A formatting on multiline drafts with protected syntax. Apply
  formatting to eligible text in one action and make Random font toggle
  selected lettering back to Latin while preserving Unicode line marks.
- Move Help and Clear draft to the editor controls. Make warnings and errors
  easier to notice and act on in both languages. Verify the placement and
  message states in browser tests, review the changes, then record a short
  editor demonstration under `docs/media/` and publish the verified build.
- Profile long-draft selection, formatting, conversion, and analysis on a
  production-equivalent workload. Record up to five measured bottlenecks,
  verify fixes against the same corpus, and run a timing guard in the shared
  local and CI pipeline.
- Compare long-draft operations against the v0.4.0 profile. Keep formatting
  and syntax-protection assertions in the benchmark as timing improves.
- Record the Markdown-to-Unicode and reversible Random font workflows as two
  6.8-second LinkedIn GIFs. Check the rendered frames and file limits, and
  link the [storyboards](DEMO.md) and recordings from the README.
- Final review reproduced a protection gap for numbered lists and code
  indented with mixed whitespace. Keep those constructs protected on the
  Unicode fast path and verify both list delimiters and indentation.
- Verify that Bold shows its pressed state after formatting a mixed
  selection, using the same eligible characters as the toggle itself.
- Re-record both LinkedIn GIFs in Light mode with clear contrasts between
  selected and untouched text. Remove the promotional label above the
  formatting demo and verify its mixed-bold clipboard output.
- Review the changes since v0.3.3 and trace the editor's current behavior.
  Reproduce any loss of literal punctuation, markup protection gaps, and
  other verified failures before fixing them.
- Verify that removing inline styling cannot turn ordinary text into a
  heading or list. Preserve selected characters across both editor modes.
- Share the parsed protection ranges for both toolbar indicators so selecting
  text in a long draft does not trigger two Markdown parses.
- Review every tracked Markdown document for stale guidance and plain
  English. Add Mermaid C4 views of the current architecture, then verify the
  release with the shared pipeline.
- Render all five architecture diagrams, check local document links, and
  refresh screenshots from the v0.4.1 build and charts from published CI.
