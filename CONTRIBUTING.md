# Share an item with the Koxora Marketplace

[Deutsche Anleitung](docs/de.md) · [Official examples](official/README.md)

Use a public GitHub pull request for a project template, language pack or theme. Use a copy with fictional data. Check hidden pages, layers, links, fonts, attachments, datasets, previews and commit history before uploading. Keep private information, secrets and files you cannot redistribute out of the repository.

## 1. Prepare and test your work

Choose a folder name (slug) for your item. Give the file the same name and use the extension below. Test the file in a separate Studio profile under **Marketplace → Import from file**. Check it again offline.

Use `"studioVersion": "0.4.0"` in `item.json` for templates, language packs and basic themes. Test them in v0.4.0 even if you also use the v0.4.1 preview. Only [extended themes](#extended-themes-for-studio-041) use `"studioVersion": "0.4.1"`. List the versions you tested in your pull request.

To share a project, choose **File → Save as template…**. Open **Marketplace → My templates** in v0.4.0 or **Marketplace → Installed → Project templates** in the v0.4.1 preview. On the template card, choose **Export template**.

| Kind | File in your fork | Limits and checks |
| --- | --- | --- |
| `project` | `<slug>.koxora` | Up to 4 MiB. Rename the exported copy, import it and create a fresh project with **Use template**. Check every page. Include a matching `preview.png`, up to 256 KiB and 1600 × 800 pixels. |
| `language` | `<slug>.json` | Up to 192 KiB. Use the [regional pack structure](official/files/studio-0.4.0-en-GB-2.json). Choose an unused canonical language tag. Match the metadata locale and include `project.create` for the preview. Preserve keys and placeholders such as `{number}`. Test menus and long labels. |
| `appearance` | `<slug>.json` | Up to 2 KiB. Set the metadata locale to `und`. Test text and grid contrast in light and dark modes. Document colors should remain unchanged. |

Set `file` in `item.json` to the exact filename in your folder. The Marketplace automatically uses `.template.koxora` for template downloads and `.appearance.json` for theme downloads in both versions.

For language packs, check [official tags](official/languages.json) and existing [community submissions](items/languages/) first. Use a short name in the language of the pack for `label`. The catalog checks language tags for duplicates across official and community packs. Regional wording may vary. Explain your choices in the pull request.

## 2. Add a folder in your fork

[Fork the repository](https://github.com/Koxora-Development/koxora-marketplace/fork), create a branch and add a folder in the matching category under [`items/`](items/). Use [`templates`](items/templates/) for `project`, [`languages`](items/languages/) for `language`, and [`themes`](items/themes/) for `appearance`. A slug can occur once per category. The slug starts with a lowercase ASCII letter and contains up to 40 lowercase letters, digits or hyphens. To update your own item, keep its existing slug. Leave `official/` and other contributors' folders unchanged.

The folder name `item` is reserved for both themes and language packs because `item.json` holds the metadata.

For example, a theme named Harbor has three files.

```text
items/themes/harbor/
  item.json
  harbor.json
  LICENSE
```

Use these fields in **item.json** (UTF-8, up to 16 KiB). Replace the example author, license and credits with your own. Use plain text. The public author name can be a GitHub handle of up to 60 characters. Titles can have up to 100 characters. Use `credits` for third-party attribution or an empty string for wholly original work. Use the language of your project or language pack in `locale`.

```json
{
  "title": "Harbor",
  "description": "A blue theme for infrastructure diagrams.",
  "author": "example-creator",
  "license": "CC-BY-4.0",
  "credits": "",
  "studioVersion": "0.4.0",
  "kind": "appearance",
  "locale": "und",
  "file": "harbor.json"
}
```

The **harbor.json** file uses six fields. The name has up to 40 characters. Use six-digit hex colors and integers from 0 to 100.

```json
{
  "version": 1,
  "name": "Harbor",
  "accent": "#2068aa",
  "surface": "#8496a8",
  "brightness": 48,
  "contrast": 65
}
```

### Extended themes for Studio 0.4.1

Set `studioVersion` to `"0.4.1"` in the theme’s **item.json**. Keep the six fields in the Harbor example and add any of the following optional fields to **harbor.json**. See [Fjord](official/files/fjord-2.appearance.json) for a complete example.

- `light` and `dark` each take a nonempty object of six-digit hex colors. Use any subset of the fields below. Studio derives omitted colors from the base palette and adjusts contrast for readability.
- `radius` is an integer from 0 to 12 in unscaled pixels. It affects both modes.
- Use one source file up to 2 KiB. The catalog builder produces a compatible six-field download for Studio 0.4.0. Never add CSS, URLs, extra files or a second item for the same theme.

| Fields in `light` or `dark` | What they control |
| --- | --- |
| `surface`, `panel` | Background and panels |
| `ink`, `muted` | Main and secondary text |
| `line`, `accent`, `primary` | Borders, highlights and buttons |
| `canvas`, `grid` | Workspace and grid |
| `editorBackground`, `editorText` | Code editor background and plain text |
| `editorKeyword`, `editorSymbol`, `editorComment` | Keywords, symbols and comments |
| `editorCaret` | Text cursor in the code editor |

For example, add `"dark": { "editorCaret": "#87f7ef" }` to Harbor to change just the cursor in dark mode. Check both modes, the workspace grid, selected text and buttons. Read a few lines of code and check the cursor on the active line. Verify the base appearance in 0.4.0 too.

In **LICENSE**, include the applicable terms and required notices (UTF-8, up to 128 KiB). Choose a license that permits distribution through Koxora and covers the files you contribute. Keep attribution and license notices for material you adapt. The example license is illustrative. You retain your rights under the license you choose.

## 3. Check and submit

From the repository root with Node.js 22 or newer, run the local checks. They use built-in Node modules.

```sh
node scripts/check.mjs
node scripts/check-official.mjs
node --test scripts/check.test.mjs
```

You can also use GitHub's browser editor to add files and open the pull request. Describe the manual test in English. A structural check can identify missing files or invalid metadata. The pull request workflow runs these checks without publishing files. It cannot verify the rights to an image or how an imported project behaves.

Open a pull request against **Koxora-Development/koxora-marketplace → main**. Maintainers review safety, rights, attribution, compatibility and the preview. Push corrections to the same branch. Approved items enter the next successful catalog sync. The Studio 0.4 feed can hold 192 localized entries and 96 KiB of catalog data. Maintainers check capacity before merging. Changes to Studio, executable plugins and private security reports follow separate processes.

## Revision previews for Studio 0.5

Studio 0.4.1 is the current release. The following format is under review. Wait for publisher and reader acceptance before merging versioned items to the synchronized directories.

Start with the existing GitHub pull request flow. Keep the category, publisher, slug and locale stable. A project and a theme may share a slug. Use `und` for a theme. Do not assign a publisher or trust badge yourself. Reviewers verify the contributor, byline, rights, license and provenance on GitHub.

For a new versioned submission add both `"revision": 1` and `"changes": "Added two editable lab switches."` to the existing item.json fields. Increase the integer up to 999999 for each replacement, including preview and attribution changes. Explain visible changes in up to 240 plain characters. Set `studioVersion` to the minimum version actually tested. Use 0.4.0 for compatible files, 0.4.1 for extended themes or 0.5.0 for files requiring the new reader. Keep `license` within 100 characters and `credits` within 240. Include the complete LICENSE and any notices. Keep links in the pull request. Revision, minimum Studio version and the SHA-256 of each file serve different purposes.

The 0.4 catalog stays within 192 entries and 96 KiB. New versioned submissions enter only the separate 0.5 feed and the gallery. The proposed limit is 384 entries and 512 KiB per feed, with at most 79 community publishers. The publisher checks final encoded sizes, revision history and download hashes. An unchanged GitHub submission remains compatible with the legacy flow. A new revision needs a new immutable asset URL. Users must explicitly install it.

Run the three local checks above. See [the review collection](staging/README.md) for private-data checks, language coverage and the local rehearsal. Leave official files to maintainers. Changes merged to main can be synchronized automatically.
