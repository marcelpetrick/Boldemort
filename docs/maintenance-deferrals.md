# Maintenance deferrals

## M-001 · TypeScript 7 compiler compatibility

- **Affected:** TypeScript 6.0.3. Upstream stable candidate 7.0.2.
- **Evidence:** Installing 7.0.2 produced npm peer resolution warnings.
  The latest stable typescript-eslint (8.75.0), including its parser and
  plugin, needs TypeScript `>=4.8.4 <6.1.0`.
- **Impact:** Development toolchain only. Using the newer compiler would place
  static analysis outside its supported range. npm audit identifies no
  advisory against the retained TypeScript pin.
- **Options:** Keep the supported compiler and the existing lint gate, or
  defer the release until the analyzer supports TypeScript 7.
- **Recheck 2026-12-10 and 2026-12-11:** typescript-eslint 8.75.0 is still
  the latest stable release and still requires TypeScript `>=4.8.4 <6.1.0`.
- **Recommendation:** Keep 6.0.3. Recheck at the next maintenance cycle or by
  2027-01-09, whichever comes first.
- **Status:** Approved by the maintainer on 2026-12-10 for v0.5.5 and on
  2026-12-11 for v0.5.6. Recheck at the next maintenance cycle.

## M-002 · Playwright 1.66 container image

- **Affected:** @playwright/test 1.65.2. Upstream stable candidate 1.66.0.
- **Evidence:** On 2026-12-10, `mcr.microsoft.com/playwright` published only
  the `v1.66.0-noble-arm64` and `v1.66.0-jammy-arm64` tags. CI and release
  jobs run on x64 and pin the `v1.65.2-noble` image by digest, so the browser
  builds and system libraries match the test runner.
- **Impact:** Development toolchain only. npm audit reports no advisory
  against 1.65.2.
- **Options:** Keep 1.65.2 until the multi-architecture image is available, or
  update the runner and let CI download browsers that the image lacks.
- **Recommendation:** Keep 1.65.2. Update the package and image digest
  together once `v1.66.0-noble` is published.
- **Status:** Resolved on 2026-12-11 in v0.5.6. The multi-architecture
  `v1.66.0-noble` image is published, and CI now pins its digest together with
  @playwright/test 1.66.0.
