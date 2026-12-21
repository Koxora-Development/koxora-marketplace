# Community items

[Contribution guide](../CONTRIBUTING.md) · [Deutsche Anleitung](../docs/de.md) · [Official downloads](../official/README.md)

[Fork the repository](https://github.com/Koxora-Development/koxora-marketplace/fork) and add a folder here for each item. Use a short, permanent folder name such as `harbor`. In your fork, you can select **Add file → Create new file** inside `items/` and type `harbor/item.json` to create the folder and metadata together.

## Choose a format

| Item | Example folder | Files to include |
| --- | --- | --- |
| Project template | `items/library/` | `item.json`, `LICENSE`, `library.template.koxora`, `preview.png` |
| Language pack | `items/austrian-german/` | `item.json`, `LICENSE`, `austrian-german.json` |
| Theme | `items/harbor/` | `item.json`, `LICENSE`, `harbor.appearance.json` |

See the [complete Harbor example](../CONTRIBUTING.md#2-add-a-folder-in-your-fork) for the metadata fields and palette. Replace the sample license and author with your own details. Check hidden pages, layers, links, previews and embedded files for private information before committing.

## Send it for review

Test your file in **Studio → Marketplace → Import from file**. Run `node scripts/check.mjs` from the repository root or use the pull request checks on GitHub. Open a pull request against `Koxora-Development/koxora-marketplace` on `main`.

A folder in your fork is a draft. After review and merge, the next successful sync can include your item in the [Marketplace](https://koxora.app/en/marketplace/). Keep the folder name when submitting updates.
