# Themes

Create a folder such as `items/themes/harbor/` in your fork. The name `item` is reserved because `item.json` holds the metadata. Add these three files.

| File | Contents |
| --- | --- |
| `item.json` | Use `"kind": "appearance"`, `"locale": "und"` and `"file": "harbor.json"`. |
| `harbor.json` | Name the palette after the folder. Include a name, accent, surface, brightness, contrast and format version. Maximum 2 KiB. |
| `LICENSE` | Redistribution terms and required notices. |

Follow the [Harbor example](../../CONTRIBUTING.md#2-add-a-folder-in-your-fork) and check the canvas grid in light and dark modes. The Marketplace automatically uses `.appearance.json` for Studio v0.4.0 downloads.

[Full contribution guide](../../CONTRIBUTING.md) · [Deutsch](../../docs/de.md)

For Studio 0.4.1, [extend your theme](../../CONTRIBUTING.md#extended-themes-for-studio-041) with separate light and dark colors for the interface, workspace and code editor. You can also set a corner radius. Submit one source file for both versions.
