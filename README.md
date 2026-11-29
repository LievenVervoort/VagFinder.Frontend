# AutoVinder — frontend

Een Nederlandstalige marktplaats voor alle automerken, met een gratis advertentie voor particuliere verkopers en dealerabonnementen.

## Lokaal starten

```powershell
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200). De Angular-app gebruikt de API op `http://localhost:5080/api`. Als de API niet actief is, toont de startpagina voorbeeldadvertenties en een melding.

## Functionaliteit

- Zoeken op merk, model en locatie, filteren op merk en sorteren van aanbod.
- Advertenties bewaren als favoriet in de browser.
- Registreren en inloggen als particulier of autodealer tegen de API.
- Particulieren plaatsen één auto tegelijk gratis en beheren hun eigen advertenties.
- Dealers krijgen een eigen voorraadportaal; de API handhaaft de advertentielimiet van het gekozen plan.
- Voorgestelde dealerprijzen: €39 per maand voor 10 advertenties, €79 voor 50 en €129 voor 150 (excl. btw). Prijzen zijn indicatief; betaling en facturatie zijn nog niet aangesloten.

## Technologie

Angular standalone components, TypeScript, SCSS en Angular HttpClient.
