# Summit Arena

Forslag til forside for NORSTEC Summit 2027 med Sluppen Arena som snurrende strektegning. En skisse, ikke den offisielle nettsiden. Den ligger på https://summit.norstec.no/.

## Se den

```bash
python3 server.py
```

Åpne http://localhost:4220. Siden har to versjoner: utsiden, og innsiden med lyskastere. Utsiden vises fram til 10. mars 2027, dagen før konferansen. Da tar innsiden over av seg selv. Datoen heter `INNSIDEN_FRA` og står nederst i `site/index.html`.

`?v=utsiden` og `?v=innsiden` overstyrer datoen. Velgeren øverst («Før Summit» er utsiden, «Under Summit» er innsiden) er bare for utvikling. Den vises på localhost, og på nettsiden når adressen har `?v=`.

## Filer

| Fil | Innhold |
|---|---|
| `site/index.html` | Siden: tekst, nedtelling, knapper og bakgrunn. |
| `site/arena.js` | Tegner og beveger alt. Ren WebGL2 uten biblioteker. Lyskasternes bevegelse styres av `SWEEP`. |
| `site/apning.js` | Åpningen: mørke, lyskasterne blinker seg på som gamle buelamper, og teksten tennes med dem. Tidene og blinkene står øverst i filen. Idet de går på, sender de ut en lysbølge som avdekker bygget og landskapet (`wave` og `SHOW` i `arena.js`). Scenelyset tennes til slutt. |
| `site/bygg-plan.js` | Selve bygget, i meter. |
| `site/bygg-ute.js` | Versjonen med bare utsiden: tette vegger, kledning, lysende vinduer og skilt. |
| `site/kart.js`, `site/kartdata.js` | Strekkartet over Trondheim som kommer fram når man scroller. 18 kB data, ingen karttjeneste. De små bygningene tegnes i `MODELS` i `kart.js`. |
| `site/buss.js` | Rutetabellen. Tidene ligger i `kartdata.js`. |
| `kart/` | Kilden til kartet: rådata fra OpenStreetMap, stedene og `lag.py`, som lager `kartdata.js`. `hent-buss.py` henter busstidene. Trengs ikke på nettsiden. |
| `site/musikk.js` | Musikkspilleren nede til venstre og bølgen som følger lyden. |
| `site/lyd/in-time.m4a` | Sangen, 4,5 MB. Hentes først når noen trykker på play. |
| `server.py` | Lokal server som støtter spoling i lydfilen. |
| `vercel.json` | Sier til Vercel at bare `site/` skal publiseres. |

## Musikken

«In Time» av Stellardrone, fra albumet Light Years. Lisens: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Kilde: https://stellardrone.bandcamp.com/track/in-time

Sangen spiller bare når noen trykker på play, og alltid fra starten. Den første delen er veldig stille, i rundt ti sekunder. Stopper man musikken, blir spilleren liten igjen. På mobil ligger bølgen og navnet på en egen linje over knappen.

Noen sekunder etter at musikken starter, glir en liten lenke til spillelisten [NORSTEC Summit på Spotify](https://open.spotify.com/playlist/5PlJhY1IhXIMN3ZDlTImmo) inn i spilleren og lyser kort opp, med tre grønne søyler som følger musikken. Trykker man på den, toner musikken her ut. Tiden står i `MORE` i `site/musikk.js`.

Lisensen krever at artist, låt og lisens oppgis, og at man kommer seg til lisensen. Navnet og artisten står i spilleren. Holder man musen over sangnavnet, eller trykker på det på mobil, kommer et lite kort med lisensen og en lenke til Bandcamp. Kortet må bli stående. Filen er konvertert fra mp3 til AAC, 160 kbit/s. Ellers er sangen uendret.

## Kartet

Scroll ned, eller trykk «Sluppen Arena» eller «Find us», så trekker kameraet seg ut til hele byen. Dataene er hentet én gang fra OpenStreetMap (14. desember 2026, ODbL), og krediteringen på siden må bli stående. Bygget ligger på riktig sted og er dreid 17,1 grader fra nord, lest av mot bygningsomrisset på Sluppenvegen 9.

Stedene er Teknologihallen, Teknostallen, NTNU Gløshaugen, Trondheim Spektrum og Studentersamfundet. De står i `ST` i `kart/lag.py`. Symbolene er forstørret, og de er forenklede tegninger, ikke riktige bygningsmodeller.

## Busstidene

Linje 1 og 2 fra Studentersamfundet til Sluppen torsdag 11. mars 2027, hentet fra Entur 14. desember 2026. Det er planlagte tider, ikke sanntid. Hent dem på nytt rett før arrangementet:

```bash
cd kart && python3 hent-buss.py && python3 lag.py
```

Hentedatoen i tabellen på siden står i `site/index.html` og må endres for hånd.

## Bygget

Modellen er forenklet. Rommene og ytterveggene har riktige mål, og det er 9 m under taket i arenaen. Høyden på inngangsfløyen og mesaninen, taktykkelsen, stolene, standsene, storskjermen og riggen er anslag.

Teknologihallen er for ny for kartene, så symbolet står omtrentlig, midt på NTNU Valgrinda.
