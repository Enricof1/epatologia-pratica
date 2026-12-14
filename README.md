# Epatologia pratica

Sito statico (HTML, CSS e JavaScript, senza build) con calcolatori di epatologia per medici e la pagina della guida "I dieci errori che invalidano un FibroScan".

Autore e titolare: Dott. Enrico Fulco, specialista in Medicina Interna.

## Contenuto
- `index.html`: home con calcolatore FIB-4
- `fib-4.html`: FIB-4 e percorso MASLD (EASL-EASD-EASO 2024), con le soglie per la terapia della MASH (guida EASL-EASD-EASO 2026)
- `baveno-viii.html`: malattia epatica avanzata e ipertensione portale (Baveno VIII, 2026)
- `guida-fibroscan.html`: pagina della guida
- `note-legali.html`: note legali e privacy
- `site.js`: calcoli e interfaccia; le funzioni di calcolo sono pure e testabili con Node
- `style.css`, `fonts/`: stile e caratteri IBM Plex Sans ospitati in locale (licenza SIL OFL 1.1, `fonts/OFL.txt`)

Il sito non usa cookie, statistiche né risorse di terzi. I valori inseriti nei calcolatori restano nel browser.

## Test
```
node test/calcolatori.test.js
```

## Pubblicazione
GitHub Pages: Settings → Pages → Deploy from a branch → `main`, cartella `/ (root)`.

## Da completare prima del lancio della vendita
- [ ] Email di contatto e partita IVA nel piè di pagina e nelle note legali
- [ ] Link di acquisto nella pagina della guida
- [ ] Modulo newsletter, quando sarà scelto il servizio
- [ ] Dominio personalizzato, `robots.txt` e `sitemap.xml`

Le informazioni del sito supportano, ma non sostituiscono, il giudizio clinico e la valutazione sul singolo paziente.
