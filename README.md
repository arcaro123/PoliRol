# PoliRol

Catàleg de quatre jocs de taula al navegador: Catan, Kronos, L’Illa Prohibida i La Selva Prohibida.

El catàleg és a `index.html`. L’estil comú del catàleg, dels menús i de la navegació es manté a `assets/polirol.css`. Les regles, els taulers i les dades desades continuen gestionats per cada joc als seus directoris originals.

Per provar-ho en local, serveix el repositori amb un servidor HTTP (per exemple, `python -m http.server 8000`). A GitHub Pages es publica la branca `gh-pages`; mantén-la al dia amb `main`.

## Sales privades de BANG!, Carcassonne i Risk

Les entrades noves són a `games/`. La interfície és estàtica, però les jugades es validen i es projecten per jugador des de `/polirol/v1` al servei de Kronos a Render. El servidor viu a `CORONA-CEGA/server/polirol`, amb proves a `npm run test:polirol`. Les sales són temporals i una reinicialització del servei no conserva una partida.

Les tres versions són adaptacions web no oficials amb portades i peces pròpies. Carcassonne utilitza un conjunt propi de llosetes i les expansions són propostes. Risk és domini mundial amb repartiment inicial aleatori, sense missions secretes.
