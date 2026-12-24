# Project templates

Create a folder such as `items/templates/harbor/` in your fork. Add these four files.

| File | Contents |
| --- | --- |
| `item.json` | Use `"kind": "project"`, `"studioVersion": "0.4.0"`, the template language such as `"locale": "en"` and `"file": "harbor.koxora"`. |
| `harbor.koxora` | Export a copy from **Marketplace → My templates** in Studio v0.4.0 or **Marketplace → Installed → Project templates** in the v0.4.1 preview. Rename it to match the folder and use the `.koxora` extension. Maximum 4 MiB. |
| `preview.png` | A matching preview up to 1600 × 800 pixels and 256 KiB. |
| `LICENSE` | Redistribution terms and required notices for the project and its assets. |

Check hidden layers, datasets, links and attachments. Import the file in a separate Studio v0.4.0 profile and create a project from it. The Marketplace automatically uses `.template.koxora` for downloads in both versions.

[Full contribution guide](../../CONTRIBUTING.md) · [Deutsch](../../docs/de.md)
