# Koxora Marketplace

[Browse the Marketplace](https://koxora.app/en/marketplace/) · [Official downloads](official/README.md) · [Community items](items/README.md) · [Contribute an item](CONTRIBUTING.md) · [Deutsch](docs/de.md)

This is the public source for Koxora Studio Marketplace content. Download a template, language pack or theme without signing in. To contribute, open a pull request here with your GitHub account. No Koxora account is required.

[![Isometric office network with a router, switch and wireless access point](official/files/office-1-en.png)](official/files/office-1-en.template.koxora?raw=true)

## Find something to start with

| Collection | Examples |
| --- | --- |
| [31 editable project templates](official/README.md#project-templates) | UML, Gantt, five database models, network diagrams, mind maps and more |
| [Six language packs](official/README.md#language-packs) | British English, Swiss Standard German, Canadian French, East Franconian, Bavarian and Pirate German supplement the [13 built-in languages](official/languages.json) |
| [Themes](official/README.md#themes) | Fjord, Sakura and Dune, with additional editor colors in [Studio v0.4.1](https://github.com/Koxora-Development/koxora/releases/tag/v0.4.1) |

Open **Marketplace** in Studio. For a file from GitHub, choose **Import from file** and check the preview. You can keep using installed items offline.

- **Studio v0.4.0** — Open **My templates** and choose **Use template** to create a separate project.
- **Studio v0.4.1** — Browse new items under **Discover**. Open **Installed** to use or export templates, switch languages or themes, or remove items from this device.

## Share your work

1. [Fork this repository](https://github.com/Koxora-Development/koxora-marketplace/fork) and create a branch.
2. Choose [templates](items/templates/), [language packs](items/languages/) or [themes](items/themes/). Name the file after its folder, for example `harbor.koxora` for a template or `harbor.json` for a language pack or theme. See the [submission example](CONTRIBUTING.md#2-add-a-folder-in-your-fork).
3. Test the item in Studio. Open a pull request against `main` and fill out the checklist.

Koxora reviews each submission. Only Koxora maintains [official](official/README.md) and assigns the official badge. A community item's display name does not verify its author's identity. Licenses and credits for community items live alongside each item. For language packs derived from Studio, retain the [Studio source license](https://github.com/Koxora-Development/koxora/blob/99ecbda48aeeee9e49d1d5d68898cbefeb07ac1e/LICENSE) and notices.

## How publication works

The publishing service reads approved content from `main` and builds the website and Studio catalogs together. It automatically gives template downloads the suffix `.template.koxora` and theme downloads the suffix `.appearance.json`. Language packs keep `.json`. Official filenames stay the same.

The publishing service checks for updates about every 15 minutes. A failed check keeps the previous catalog online. Forks, open pull requests, documentation and scripts are outside the download catalog. Studio downloads only from [koxora.app](https://koxora.app/en/marketplace/).

Report problems with an item in [Marketplace issues](https://github.com/Koxora-Development/koxora-marketplace/issues). Include the item name, Studio version and what happened. For security reports follow the [private reporting instructions](https://github.com/Koxora-Development/koxora/blob/main/SECURITY.md).
