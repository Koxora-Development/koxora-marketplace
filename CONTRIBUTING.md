# Share an item with the Koxora Marketplace

[Deutsche Anleitung](docs/de.md) · [Official examples](official/README.md)

Use a public GitHub pull request for a project template, language pack or theme. Use a copy with fictional data. Check hidden pages, layers, links, fonts, attachments, datasets, previews and commit history before uploading. Keep private information, secrets and files you cannot redistribute out of the repository.

## 1. Prepare and test your work

Use Studio v0.4.0 in a separate profile. Choose **Marketplace → Import from file** and inspect the result. Check it again offline.

| Kind | File | Limits and checks |
| --- | --- | --- |
| `project` | `<slug>.template.koxora` | Up to 4 MiB. Choose **File → Save as template**, then **Marketplace → My templates → Export template**. Create a fresh project from the imported copy. Check every page. Include a matching `preview.png`, up to 256 KiB and 1600 × 800 pixels. |
| `language` | `<slug>.json` | Up to 192 KiB. Use the [regional pack structure](official/files/studio-0.4.0-en-GB-2.json). Choose an unused canonical language tag. Match the metadata locale and include `project.create` for the preview. Preserve keys and placeholders such as `{number}`. Test menus and long labels. |
| `appearance` | `<slug>.appearance.json` | Up to 2 KiB. Set the metadata locale to `und`. Test text and grid contrast in light and dark modes. Document colors should remain unchanged. |

## 2. Add a folder in your fork

[Fork the repository](https://github.com/Koxora-Development/koxora-marketplace/fork), create a branch and add a folder in the matching category under [`items/`](items/). Use [`templates`](items/templates/) for `project`, [`languages`](items/languages/) for `language`, and [`themes`](items/themes/) for `appearance`. A slug can occur once per category. The slug starts with a lowercase ASCII letter and contains up to 40 lowercase letters, digits or hyphens. To update your own item, keep its existing slug. Leave `official/` and other contributors' folders unchanged.

For language packs, avoid the folder name `item`. Its payload would overwrite the metadata in `item.json`.

For example, a theme named Harbor has three files.

```text
items/themes/harbor/
  item.json
  harbor.appearance.json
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
  "file": "harbor.appearance.json"
}
```

The **harbor.appearance.json** file uses six fields. The name has up to 40 characters. Use six-digit hex colors and integers from 0 to 100.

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
