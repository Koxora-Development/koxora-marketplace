# Community items

[Contribution guide](../CONTRIBUTING.md) · [Deutsche Anleitung](../docs/de.md) · [Official downloads](../official/README.md)

[Fork the repository](https://github.com/Koxora-Development/koxora-marketplace/fork) and choose a category for your item. Use a short, permanent folder name such as `harbor`. In your fork, you can select **Add file → Create new file** inside `items/` and type `themes/harbor/item.json` to create the folder and metadata together.

## Choose a format

| Item | Example folder | Files to include |
| --- | --- | --- |
| [Project template](templates/) | `items/templates/harbor/` | `item.json`, `LICENSE`, `harbor.koxora`, `preview.png` |
| [Language pack](languages/) | `items/languages/harbor/` | `item.json`, `LICENSE`, `harbor.json` |
| [Theme](themes/) | `items/themes/harbor/` | `item.json`, `LICENSE`, `harbor.json` |

The folder name must be unique within its category. Themes and language packs reserve `item` because `item.json` holds the metadata. Set its `file` field to the exact filename in your folder, such as `harbor.json` or `harbor.koxora`. The Marketplace handles Studio's download suffixes automatically.

See the [complete Harbor example](../CONTRIBUTING.md#2-add-a-folder-in-your-fork) for the metadata fields and palette. Replace the sample license and author with your own details. Check hidden pages, layers, links, previews and embedded files for private information before committing.

## Send it for review

Test your file in **Studio → Marketplace → Import from file**. Run `node scripts/check.mjs` from the repository root or use the pull request checks on GitHub. Open a pull request against `Koxora-Development/koxora-marketplace` on `main`.

A folder in your fork is a draft. After review and merge, the next successful sync can include your item in the [Marketplace](https://koxora.app/en/marketplace/). Keep the folder name when submitting updates.
