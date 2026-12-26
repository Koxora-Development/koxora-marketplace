# Review collection

These examples remain outside both automatically synchronized trees. They must not be copied to the live collection without a separate rights review, acceptance of the Studio and publisher changes, and publication approval. Review the [proposed revision format](../CONTRIBUTING.md#revision-previews-for-studio-05) and [German guide](../docs/de.md#versionsvorschau-für-studio-05).

[![Seven editable network devices in a campus media lab](official/files/media-lab-1-en.png)](official/files/media-lab-1-en.template.koxora?raw=true)

- **Campus media lab** includes 13 localized templates and matching screenshots. Each file has a synthetic gateway, firewall, two switches, an editing station, an archive and a media server. The templates use the existing isometric shapes and ordinary editable connections. The two 10 GbE labels are descriptive. No IPs, real institutions, imported artwork, embedded files or links are required.
- **Media Lab and Pine Grove** are original six-field interface palettes. Media Lab deliberately shares a slug with a project to exercise independent identity. Keep both designs editable in the installed library.
- **English (Canada) and English (Australia)** are regional variations on [English (United Kingdom)](../official/files/studio-0.4.0-en-GB-2.json), based on the [Studio source](https://github.com/Koxora-Development/koxora/tree/99ecbda48aeeee9e49d1d5d68898cbefeb07ac1e/packages/i18n). All 1,375 permitted messages and placeholders are present. Canada uses “organization” and “organize” alongside “colour” and “centre”. Australia uses “anticlockwise” and “backwards”. These are small regional adjustments, with protected messages and newer Studio keys supplied by Studio itself. The dictionaries are covered by [MPL 2.0](LICENSE). Keep this notice and license with the source.

No license identifier has been assigned to the original templates and palettes. NOASSERTION records that fact. Obtain the maintainer's license decision before promotion. Source attribution and the terms for Studio artwork must be checked together.

## Rehearsal

1. Run `node scripts/check-official.mjs`, `node scripts/check.mjs`, `node scripts/check-extension.mjs` and `node --test scripts/check.test.mjs`. Inspect the current collection and extension separately. Only trusted local tooling should open ZIP files.
2. In an isolated publisher fixture, overlay the contents of `staging/official/` on a temporary copy of `official/` from the reviewed revision. Refuse collisions. Keep the staging README and LICENSE outside the data directory. Never commit the overlay to a synchronized tree as part of this test.
3. Build from the single reviewed snapshot. Compare the 181-entry legacy feed byte for byte with the original 93,713-byte source. Check 198 offers in the versioned feed and gallery. Verify every download and preview in Studio. Switch to a previous snapshot and repeat the downloads.
4. Test offline import, cancellation, personal palette edits and switching back. Check the preview and title for each locale at normal and increased zoom. Review rights, package notices and any private document metadata before deciding whether to publish.

The corpus demonstrates compatibility only. GitHub remains the contribution channel. Automatic synchronization reads the reviewed main branch.
