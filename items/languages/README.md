# Language packs

Create a folder such as `items/languages/harbor/` in your fork. The folder name `item` is reserved because `item.json` holds the metadata. Add these three files.

| File | Contents |
| --- | --- |
| `item.json` | Use `"kind": "language"`, the pack's language tag and `"file": "harbor.json"`. |
| `harbor.json` | Name the file after its folder and follow the [pack format](../../official/files/studio-0.4.0-en-GB-2.json). Maximum 192 KiB. |
| `LICENSE` | Redistribution terms and required attribution. |

Use an available language tag in both JSON files. Include `project.create` for the preview and keep all placeholders intact. Language tags must remain unique even if folder names differ. A [theme](../themes/) or [project template](../templates/) may share the same folder name.

[Full contribution guide](../../CONTRIBUTING.md) · [Deutsch](../../docs/de.md)
