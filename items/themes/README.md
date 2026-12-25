# Themes

Create a folder such as `items/themes/harbor/` in your fork. The name `item` is reserved because `item.json` holds the metadata. Add these three files.

| File | Contents |
| --- | --- |
| `item.json` | Use `"kind": "appearance"`, `"locale": "und"` and `"file": "harbor.json"`. |
| `harbor.json` | Name the palette after the folder. Include a name, accent, surface, brightness, contrast and format version. Maximum 2 KiB. |
| `LICENSE` | Redistribution terms and required notices. |

Follow the [Harbor example](../../CONTRIBUTING.md#2-add-a-folder-in-your-fork) and check the canvas grid in light and dark modes. Set `"studioVersion": "0.4.0"` for a basic theme. The Marketplace automatically uses `.appearance.json` for downloads in both versions.

For the Studio v0.4.1 preview, [extend your theme](../../CONTRIBUTING.md#extended-themes-for-studio-041) with separate light and dark colors for the interface, workspace and code editor. You can also set a corner radius. Set `"studioVersion": "0.4.1"` for an extended theme. Submit one source file for both versions.

[Full contribution guide](../../CONTRIBUTING.md) · [Deutsch](../../docs/de.md)
