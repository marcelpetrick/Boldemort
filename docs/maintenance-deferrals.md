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
- **Recommendation:** Keep 6.0.3. Recheck at the next maintenance cycle or by
  2027-01-09, whichever comes first.
- **Status:** Awaiting approval for the maintenance release.
