# Gladiator der Formen

Ein Latein-Kampfspiel für Paul (Klasse 7, Gymnasium NRW) zur Klausur am **Dienstag, 15.12.2026**.
Lehrwerk: C.C. Buchner LATEIN, Lektion 1 (Das Geschenk), Lektion 2 (Auf Verbrecherjagd), Lektion 3 (Ein Sklave in Angst) und Lesetext I (Im Palast des Kaisers).

**Spielen:** https://nb-gsn.github.io/S27-Paul--Latein2/ (sobald GitHub Pages eingeschaltet ist)

![QR-Code](qr/qr-gladiator-der-formen.png)

## Worum es geht

Paul ist ein junger Gladiator und kämpft sich mit Huhn Pulla durch sechs Arenen des Römischen Reichs bis ins Kolosseum.
Jeder Kampf ist ein Duell im Arcade-Stil mit Lebensbalken, Treffern und Spezialangriff:

| Aktion | Was Paul tut |
|---|---|
| **Parieren** | eine Form bestimmen (Kasus, Numerus, Person, Imperativ …) |
| **Angreifen** | eine Form bilden (z. B. „Akk. Pl. von *mercator*“) |
| **Combo** | drei Treffer in Folge laden den Kampfruf auf |
| **Kampfruf** | einen lateinischen Satz übersetzen = Spezialangriff |

Zwischen den Kämpfen: Herold-Ansagen (kurze lateinische Texte zum Übersetzen), Vokabel-Aufwärmen und Satzbau.

## Arenen

| Arena | Gegner | Schwerpunkt | Code |
|---|---|---|---|
| Capua | Taurus | a- und o-Deklination, esse | TAURUS |
| Ostia | Hamatus | Personalendungen und Infinitiv, esse | HAMATUS |
| Pompeji | Vesuvia | Präpositionen mit Akkusativ, Personalpronomen | VESUVIA |
| Karthago | Hanno | 3. Deklination | HANNO |
| Germanien | Ursus | Vokativ, Imperativ | URSUS |
| Palatin | Rigidus | velle/nolle, Satzglieder (Satzbauplan) | RIGIDUS |
| Kolosseum | Invictus (Boss) | alles, Phase 3 = Klausurtext übersetzen | INVICTUS |

Die Codes schalten eine Arena frei, falls der Spielstand verloren geht (Browser gewechselt, Verlauf gelöscht).

## Weitere Bereiche

- **Generalprobe:** Probeklausur mit Vokabelteil, Übersetzung und Grammatikteil, Auswertung in Punkten.
- **Übungsplatz:** gezieltes Training einzelner Formen, Vokabeln nach Lektion, Übersetzungsdrill und „Auf Papier übersetzen“ (ganzer Text auf Papier, danach Musterübersetzung und Selbstcheck-Liste).
- **Liber:** Lernbuch mit Endungstabellen (druckbar), Vokabeln, „Meine Fehler“, Fortschritt sowie Eltern & Einstellungen. Falsch gelöste Formen kommen als Revanche-Gegner zurück.
- **Taberna:** Denare gegen Heiltränke und Ausrüstung (Helmbusch, Schild, Mini-Helm für Pulla).
- **Zwei Modi:** *Tiro* (Auswahl-Antworten) und *Gladiator* (Formen eintippen, Übersetzung mit Wortkarten).
- Das Spiel passt die Aufgaben an: Formen, die oft falsch sind, kommen häufiger dran.

Ein angefangener Kampf wird nach jeder Runde gespeichert und lässt sich auf der Karte fortsetzen (auch nach Neuladen oder Schließen des Tabs).

**Als App auf dem iPad:** In Safari Teilen → „Zum Home-Bildschirm“. Die App startet im Vollbild mit eigenem Symbol. Sie hat einen eigenen Speicher: den Spielstand vorher im Elternbereich als Sicherungscode kopieren und in der App auf dem Startbildschirm einfügen.

Der Spielstand wird nur lokal im Browser gespeichert (Schlüssel `gladiator-formarum-paul-v1`). Es gibt keine Anmeldung und keine Datenübertragung.

## Aufbau

```
index.html        fertiges Spiel (eine Datei, offline spielbar, keine Bibliotheken)
src/data.js       Vokabeln, Arenen, Texte, Kampfrufe, Generalprobe
src/grammar.js    Formen-Generatoren und Prüfung der Antworten
src/art.js        Grafiken (SVG): Kämpfer, Pulla, Arenen, Karte
src/core.js       Spielstand, Sounds, Bildschirm-Helfer
src/fight.js      Kampfsystem
src/screens.js    alle Bildschirme
src/style.css     Aussehen
src/head.html     HTML-Gerüst
src/build.js      baut index.html (bettet die Bilder aus img/ ein)
img/              gemalte Hintergründe (WebP): Arenen, Titelbild, Urkunde, Pergament
icons/            App-Symbole für den Home-Bildschirm
manifest.webmanifest  App-Beschreibung (Name, Symbol, Vollbild)
qr/               QR-Code-Poster (PNG) und Skript dazu
```

Nach Änderungen in `src/` neu bauen:

```
node src/build.js
```

## GitHub Pages einschalten

Settings → Pages → *Build and deployment*: Source „Deploy from a branch“, Branch = der Branch mit `index.html`, Ordner `/ (root)` → Save.
Nach ein bis zwei Minuten läuft das Spiel unter der Adresse oben, und der QR-Code funktioniert.
