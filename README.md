# Versickerungs-Rechner (Mulde)

Rechnet das nötige Volumen einer Versickerungsmulde aus und zeigt jeden Rechenschritt.

**Im Browser öffnen:** https://thoresenleo.github.io/versickerung/

Oder `index.html` herunterladen und doppelklicken. Es wird nichts hochgeladen und nichts nachgeladen.

## Was gerechnet wird

```
V(D) = [ (A_u + A_s) · 10⁻⁷ · r_D(n) − A_s · k_f / 2 ] · D · 60 · f_Z
```

für jede Dauerstufe D. Das größte Volumen ist maßgebend. Dazu kommen Einstauhöhe und Entleerungszeit.

## Bedienung

- **Regendaten einfügen:** Tabelle von ehyd.gv.at (mm), KOSTRA oder aus Excel kopieren, Spalte der Jährlichkeit wählen, fertig.
  Regenhöhen werden mit `r = h · 10 000 / (D · 60)` umgerechnet.
- **Prüfen:** Entleerungszeit und (freiwillig) Einstauhöhe. Passt etwas nicht, wird die kleinste passende Muldenfläche vorgeschlagen.
- **Behalten:** Eingaben bleiben im Browser gespeichert. „Link kopieren“ steckt alle Werte in den Link selbst.
- **Drucken / PDF** gibt Eingaben, Diagramm und Rechenweg aus.

## Bitte beachten

- Der Ansatz stammt aus dem Arbeitsblatt DWA-A 138, Ausgabe **April 2005**. Es wurde im Oktober 2024 durch
  **DWA-A 138-1** ersetzt. Die neue Ausgabe ist hier **nicht** umgesetzt.
- Der Rechner enthält keine Normwerte. Regenspenden, Abflussbeiwerte, k_f und Zuschlagsfaktor trägst du selbst ein.
  Das Beispiel verwendet erfundene Übungszahlen.
- Nur Muldenversickerung ohne Drosselabfluss, keine Prüfung von Grundwasser, Abständen oder Stoffen.
- Zum Lernen und Nachrechnen gedacht. Ersetzt keine Fachplanung und keine Behörde.

Mit Hilfe von Claude Code entwickelt. Kein Produkt der DWA.

## Tests

```
node --test tests/*.test.mjs
```

## Lizenz

[MIT](LICENSE)
