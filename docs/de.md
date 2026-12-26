# Eigene Inhalte im Koxora Marketplace anbieten

[Marketplace öffnen](https://koxora.app/de/marketplace/) · [Offizielle Dateien](../official/README.md) · [English](../CONTRIBUTING.md)

Für einen Beitrag brauchen Sie nur ein GitHub-Konto. Die Einreichung läuft ausschließlich über einen Pull Request in diesem öffentlichen Repository. Studio und Downloads bleiben ohne Anmeldung nutzbar.

## Sprachpakete ausprobieren

Die [sechs offiziellen Sprachpakete](../official/README.md#language-packs) ergänzen die 13 eingebauten Sprachen. Fränkisch (Ostfränkisch) (`vmf-DE`) und Bairisch (`bar-DE`) verwenden regionale Umgangssprache. Die Schreibweise kann je nach Ort abweichen. Deutsch (Piratisch) (`de-XP`) ist eine spielerische Variante mit Seemannssprache. Die private Regionskennung `XP` hält sie vom eingebauten Deutsch getrennt.

Die Sprachdateien mit `0.4.0` im Namen funktionieren auch in der Vorschau von v0.4.1. Eine heruntergeladene Datei können Sie in beiden Versionen offline über „Marketplace → Aus Datei laden“ installieren. Prüfen Sie die Vorschau und bestätigen Sie die Auswahl.

- **Studio v0.4.0** – Im Marketplace finden Sie unter „Sprachen“ die verfügbaren Pakete. Unter „Einstellungen → Allgemein“ wechseln Sie die aktive Sprache.
- **Vorschau von Studio v0.4.1** – Öffnen Sie „Marketplace → Entdecken → Sprachen“ für neue Pakete. Mit „Sprache importieren und verwenden …“ laden Sie dort eine lokale Datei. Unter „Installiert → Sprachen“ können Sie ein Paket aktivieren oder über das Papierkorbsymbol entfernen.

## 1. Inhalt vorbereiten

- **Projektvorlage** – Wählen Sie „Datei → Als Vorlage speichern…“. Öffnen Sie in v0.4.0 „Marketplace → Meine Vorlagen“ oder in der Vorschau von v0.4.1 „Marketplace → Installiert → Projektvorlagen“. Wählen Sie auf der Karte „Vorlage exportieren“. Die Datei darf bis zu 4 MiB groß sein. Speichern Sie eine passende Vorschau als `preview.png` mit höchstens 1600 × 800 Pixeln und 256 KiB.
- **Sprachpaket** – Orientieren Sie sich am [Beispiel für Schweizer Hochdeutsch](../official/files/studio-0.4.0-de-CH-2.json). Wählen Sie eine freie Sprachkennung und behalten Sie die Platzhalter bei. Der Text zu `project.create` dient als Vorschau. Die JSON-Datei darf bis zu 192 KiB groß sein.
- **Design** – Verwenden Sie das [Beispiel für ein Design](../CONTRIBUTING.md#2-add-a-folder-in-your-fork) mit sechs Feldern. Für die Vorschau von v0.4.1 können Sie [weitere Farben und einen Eckenradius](#erweiterte-designs-für-studio-041) ergänzen. Die JSON-Datei darf bis zu 2 KiB groß sein.

Testen Sie die Datei in einem separaten Profil unter „Marketplace → Aus Datei laden“ und danach offline. Erstellen Sie bei Vorlagen ein Projekt aus der importierten Kopie. Verwenden Sie Beispieldaten. Prüfen Sie auch ausgeblendete Ebenen, Links, Bilder, Anhänge, Datenquellen und die Vorschau. Dateien und Änderungsverlauf sind öffentlich.

## 2. Dateien auf GitHub hinzufügen

1. [Erstellen Sie einen Fork](https://github.com/Koxora-Development/koxora-marketplace/fork) und darin einen neuen Branch.
2. Öffnen Sie die passende Kategorie und legen Sie einen Ordner an. Über „Add file → Create new file“ können Sie mit `harbor/item.json` Ordner und Metadaten gleichzeitig anlegen. Der Ordnername muss in der Kategorie frei sein, mit einem Kleinbuchstaben beginnen und darf bis zu 40 Zeichen aus a–z, 0–9 und Bindestrichen enthalten. Für Sprachpakete und Designs ist `item` reserviert, weil `item.json` die Metadaten enthält.
3. Benennen Sie Ihre Datei nach dem Ordner. Tragen Sie in `item.json` unter `file` den Dateinamen mit Endung ein.

| Kategorie | Ordner im Beispiel | `kind` | `file` |
| --- | --- | --- | --- |
| [Projektvorlage](../items/templates/) | `items/templates/harbor/` | `project` | `harbor.koxora` |
| [Sprachpaket](../items/languages/) | `items/languages/harbor/` | `language` | `harbor.json` |
| [Design](../items/themes/) | `items/themes/harbor/` | `appearance` | `harbor.json` |

Für Downloads in beiden Versionen vergibt der Marketplace automatisch die Endung `.template.koxora` für Vorlagen und `.appearance.json` für Designs. Sprachpakete behalten `.json`.

Folgen Sie dem [Beispiel für `item.json`](../CONTRIBUTING.md#2-add-a-folder-in-your-fork). Geben Sie Ihren öffentlichen Namen, Titel, Beschreibung, Lizenz und Quellen an. Für `locale` verwenden Sie die Sprachkennung, bei Designs `und`.

Tragen Sie für Projektvorlagen, Sprachpakete und einfache Designs `"studioVersion": "0.4.0"` ein. Testen Sie diese Dateien auch in v0.4.0, wenn Sie die Vorschau von v0.4.1 verwenden. Nur erweiterte Designs erhalten `"studioVersion": "0.4.1"`. Nennen Sie im Pull Request alle getesteten Versionen.

Legen Sie die Lizenzbedingungen und Urheberhinweise als `LICENSE` im selben Ordner ab. Sie müssen alle Bestandteile weitergeben dürfen. Projektvorlagen benötigen zusätzlich `preview.png`.

## 3. Prüfen und einreichen

Für die lokale Prüfung ab Node.js 22 genügt im Hauptverzeichnis des Forks folgender Befehl.

```sh
node scripts/check.mjs
```

Öffnen Sie auf GitHub einen Pull Request an **Koxora-Development/koxora-marketplace → main**. Füllen Sie die Vorlage auf Englisch aus und beschreiben Sie Ihren Test. Ergänzen Sie Änderungen im selben Branch. Das Koxora-Team prüft Funktion, Sicherheit, Herkunft und Nutzungsrechte. Nach dem Merge und einem erfolgreichen Abgleich erscheint Ihr Beitrag im Marketplace. Für ein späteres Update behalten Sie den Ordnernamen bei.

Probleme mit einem veröffentlichten Inhalt können Sie als [Issue](https://github.com/Koxora-Development/koxora-marketplace/issues) melden. Nutzen Sie bei Sicherheitsproblemen den [vertraulichen Meldeweg](https://github.com/Koxora-Development/koxora/blob/main/SECURITY.md).

## Erweiterte Designs für Studio 0.4.1

Setzen Sie für ein erweitertes Design in `item.json` den Wert `"studioVersion": "0.4.1"`. Behalten Sie in der Designdatei die sechs Grundwerte bei. Ergänzen Sie bei Bedarf `light` und `dark` mit jeweils mindestens einer Farbe im Format `#RRGGBB`. [Fjord](../official/files/fjord-2.appearance.json) enthält alle verfügbaren Felder.

| Feld | Bereich |
| --- | --- |
| `surface`, `panel` | Hintergrund und Leisten |
| `ink`, `muted` | Text und ergänzende Hinweise |
| `line`, `accent`, `primary` | Rahmen, Hervorhebungen und Schaltflächen |
| `canvas`, `grid` | Arbeitsfläche und Raster |
| `editorBackground`, `editorText` | Hintergrund und normaler Text im Code-Editor |
| `editorKeyword`, `editorSymbol`, `editorComment` | Schlüsselwörter, Symbole und Kommentare |
| `editorCaret` | Textcursor im Code-Editor |

Mit `"dark": { "editorCaret": "#87f7ef" }` ändern Sie zum Beispiel nur die Cursorfarbe im dunklen Modus. Prüfen Sie in beiden Modi, ob Sie den Code gut lesen und den Cursor in der aktiven Zeile erkennen können.

Der optionale Eckenradius `radius` ist eine ganze Zahl von 0 bis 12 und gilt für beide Modi. Studio ergänzt fehlende Farben und korrigiert bei Bedarf den Kontrast. Die einzelne JSON-Datei darf höchstens 2 KiB groß sein. Der Marketplace erzeugt daraus auch eine kompatible Datei für v0.4.0. Prüfen Sie die Grundfarben in v0.4.0 vor dem Pull Request.

## Versionsvorschau für Studio 0.5

Die aktuelle Ausgabe ist v0.4.1. Das neue Format wird geprüft. Erst nach Abnahme des Publishers und der Studio-Unterstützung dürfen versionierte Beiträge in die synchronisierten Verzeichnisse übernommen werden.

Reichen Sie Änderungen weiter per Pull Request auf GitHub ein. Behalten Sie Kategorie, Herausgeber, Kurzname und Sprachkennung bei. Vorlage und Design dürfen denselben Kurznamen tragen. Verwenden Sie für Designs `und`. Die Herausgeberkennung und das Prüfsiegel vergibt der Katalogdienst. Die Prüfer kontrollieren Urheber, Rechte, Herkunft und Lizenz auf GitHub.

Ergänzen Sie im bisherigen `item.json` die beiden Felder `"revision": 1` und `"changes": "Zwei bearbeitbare Labor-Switches ergänzt."`. Erhöhen Sie die ganze Zahl bei jeder Änderung bis höchstens 999999. Das gilt auch für Vorschaubilder und Urheberangaben. Beschreiben Sie die Änderungen in höchstens 240 Zeichen als Klartext. Tragen Sie in `studioVersion` die kleinste getestete Version ein. Für kompatible Dateien gilt 0.4.0, für erweiterte Designs 0.4.1 und für Dateien mit neuen Voraussetzungen 0.5.0. Für `license` stehen 100 Zeichen zur Verfügung, für `credits` 240. Legen Sie die vollständige LICENSE und alle Hinweise bei. Links gehören in den Pull Request.

Der bisherige Katalog behält seine Grenzen von 192 Einträgen und 96 KiB. Neue versionierte Beiträge erscheinen nur im eigenen 0.5-Katalog und in der Galerie. Beide sind auf je 384 Einträge und 512 KiB begrenzt. Es gibt Platz für 79 Community-Herausgeber. Der Dienst prüft Dateigrößen, Versionsfolge und SHA-256-Prüfsummen. Eine neue Datei erhält eine eigene Adresse. Aktualisierungen erfordern eine Bestätigung in Studio.

Prüfen Sie die Dateien mit den drei lokalen Befehlen aus der [Anleitung](../CONTRIBUTING.md). Die [Prüfsammlung](../staging/README.md) ist von der automatischen Synchronisierung ausgenommen. Offizielle Inhalte pflegt das Projektteam. Änderungen auf dem Hauptbranch können automatisch veröffentlicht werden.
