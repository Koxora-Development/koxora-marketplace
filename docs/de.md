# Eigene Inhalte im Koxora Marketplace anbieten

[Marketplace öffnen](https://koxora.app/de/marketplace/) · [Offizielle Dateien](../official/README.md) · [English](../CONTRIBUTING.md)

Für einen Beitrag brauchen Sie nur ein GitHub-Konto. Die Einreichung läuft ausschließlich über einen Pull Request in diesem öffentlichen Repository. Studio und Downloads bleiben ohne Anmeldung nutzbar.

## 1. Inhalt vorbereiten

- **Projektvorlage** – Wählen Sie in Studio v0.4.0 „Datei → Als Vorlage speichern“ und dann „Marketplace → Meine Vorlagen → Vorlage exportieren“. Die Datei darf bis zu 4 MiB groß sein. Speichern Sie eine passende Vorschau als `preview.png` mit höchstens 1600 × 800 Pixeln und 256 KiB.
- **Sprachpaket** – Verwenden Sie die [Aufteilung eines Sprachpakets](../official/files/studio-0.4.0-de-CH-2.json). Wählen Sie eine freie Sprachkennung und behalten Sie die Platzhalter bei. Der Text zu `project.create` dient als Vorschau. Die JSON-Datei darf bis zu 192 KiB groß sein.
- **Design** – Verwenden Sie das [Beispiel für ein Design](../CONTRIBUTING.md#2-add-a-folder-in-your-fork) mit sechs Feldern. Die JSON-Datei darf bis zu 2 KiB groß sein.

Testen Sie die Datei in einem separaten Profil unter „Marketplace → Aus Datei laden“ und danach offline. Erstellen Sie bei Vorlagen ein Projekt aus der importierten Kopie. Verwenden Sie Beispieldaten. Prüfen Sie auch ausgeblendete Ebenen, Links, Bilder, Anhänge, Datenquellen und die Vorschau. Dateien und Änderungsverlauf sind öffentlich.

## 2. Dateien auf GitHub hinzufügen

1. [Erstellen Sie einen Fork](https://github.com/Koxora-Development/koxora-marketplace/fork) und darin einen neuen Branch.
2. Wählen Sie [`items/templates/`](../items/templates/) für Vorlagen, [`items/languages/`](../items/languages/) für Sprachpakete oder [`items/themes/`](../items/themes/) für Designs. Legen Sie darin einen Ordner an. In jeder Kategorie können Sie denselben Ordnernamen einmal verwenden. Im eigenen Fork können Sie dort unter „Add file → Create new file“ direkt `harbor/item.json` eingeben, um den Ordner und die erste Datei gemeinsam anzulegen. Beginnen Sie den Namen mit einem Kleinbuchstaben und verwenden Sie bis zu 40 Zeichen aus a–z, 0–9 und Bindestrichen.
3. Legen Sie dort Ihre Datei, `item.json` und `LICENSE` ab. Projektvorlagen benötigen zusätzlich `preview.png`. Für ein Design unter `items/themes/harbor/` lautet der Dateiname `harbor.appearance.json`. Eine Vorlage würde `harbor.template.koxora` heißen, ein Sprachpaket `harbor.json`. Für Sprachpakete ist der Ordnername `item` reserviert, weil `item.json` bereits die Metadaten enthält.
4. Übernehmen Sie die [Beispiele für item.json und die Designdatei](../CONTRIBUTING.md#2-add-a-folder-in-your-fork). Geben Sie Ihren öffentlichen Namen, Titel, Beschreibung, getestete Studio-Version, Lizenz und Quellen an. Für `kind` verwenden Sie `project`, `language` oder `appearance`. Für `locale` verwenden Sie die Sprachkennung, bei Designs `und`.
5. Fügen Sie in `LICENSE` die passenden Lizenzbedingungen und erforderlichen Urheberhinweise ein. Sie müssen alle enthaltenen Bestandteile weitergeben dürfen.

## 3. Prüfen und einreichen

Für die lokale Prüfung ab Node.js 22 genügt im Hauptverzeichnis des Forks folgender Befehl.

```sh
node scripts/check.mjs
```

Öffnen Sie auf GitHub einen Pull Request an **Koxora-Development/koxora-marketplace → main**. Füllen Sie die Vorlage auf Englisch aus und beschreiben Sie Ihren Test. Ergänzen Sie Änderungen im selben Branch. Das Koxora-Team prüft Funktion, Sicherheit, Herkunft und Nutzungsrechte. Nach dem Merge und einem erfolgreichen Abgleich erscheint Ihr Beitrag im Marketplace. Für ein späteres Update behalten Sie den Ordnernamen bei.

Probleme mit einem veröffentlichten Inhalt können Sie als [Issue](https://github.com/Koxora-Development/koxora-marketplace/issues) melden. Nutzen Sie bei Sicherheitsproblemen den [vertraulichen Meldeweg](https://github.com/Koxora-Development/koxora/blob/main/SECURITY.md).
