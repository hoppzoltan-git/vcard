PVH DIGITÁLIS NÉVJEGYRENDSZER – TELEPÍTÉS ÉS KARBANTARTÁS
==========================================================

1. A REPÓ GYÖKERÉBEN EZEKNEK KELL LENNIÜK
-----------------------------------------
index.html            – a teljes felület (címtár, keresés, szűrés, profiloldal)
vercel.json           – útvonal-átírás: /valaki-slugja -> index.html
README.txt            – ez a leírás
data/contacts.json    – a munkatársak adatai
api/vcard.js          – a „Kapcsolat mentése” gomb ezt hívja, valódi .vcf fájlt ad vissza
assets/pvh-logo.svg   – (opcionális) helyi logó; ha nincs, a külső URL-ről tölt be

Nincs build, nincs package.json, nincs telepítendő csomag.

2. FELTÖLTÉS GITHUBRA BÖNGÉSZŐBŐL
---------------------------------
A ZIP-et NE töltsd fel egyben: a GitHub nem csomagolja ki.
Csomagold ki a gépeden, majd:

  a) Repó -> „Add file” -> „Upload files”.
  b) Nyisd meg a kicsomagolt „pvh-nevjegyek” mappát, jelöld ki a BENNE lévő
     összes elemet (index.html, vercel.json, README.txt, data, api),
     és HÚZD rá az egérrel a GitHub feltöltő mezőjére. (Chrome / Edge ajánlott.)
     A „choose your files” gombbal mappát nem lehet kiválasztani, csak húzással.
  c) Lent „Commit changes”.
  d) Ellenőrizd: a repó főoldalán látszik-e a „data” és az „api” mappa,
     és benne a contacts.json, illetve a vcard.js.

Ha a mappák így sem jönnek át, kézzel is létrehozhatók:
  „Add file” -> „Create new file” -> a fájlnév mezőbe írd: data/contacts.json
  (a „/” leütésekor a GitHub automatikusan mappát csinál), majd másold be a
  fájl tartalmát és „Commit changes”. Ugyanígy: api/vcard.js.

3. VERCEL
---------
vercel.com -> Add New -> Project -> a GitHub-repó importálása.
  Framework Preset: Other
  Build Command: üres
  Output Directory: üres
  Root Directory: ./  (a repó gyökere)
Deploy. Minden későbbi GitHub-commit automatikusan új deployt indít.

Ellenőrzés deploy után:
  https://<domain>/                       -> címtár
  https://<domain>/jedlicska-zsofia       -> profiloldal (frissítés után is!)
  https://<domain>/api/vcard?slug=jedlicska-zsofia -> névjegy letöltése
  https://<domain>/data/contacts.json     -> az adatfájl

4. ÚJ MUNKATÁRS FELVÉTELE
-------------------------
A data/contacts.json egy lista. Új rekordot a meglévő után, VESSZŐVEL
elválasztva kell beírni. Minta:

  {
    "slug": "minta-janos",
    "name": "Minta János",
    "familyName": "Minta",
    "givenName": "János",
    "title": "Beosztás",
    "organization": "Pécsi Vagyonhasznosító Zrt.",
    "department": "Szervezeti egység neve",
    "prefix": "",
    "nickname": "",
    "team": "Csoport neve",
    "phone": "+36301234567",
    "phoneOffice": "+3672518620",
    "email": "minta.janos@pvh.hu",
    "website": "",
    "linkedin": "",
    "photo": ""
  }

Szabályok:
  - slug: egyedi, csak kisbetű a–z, szám és kötőjel (ékezet és szóköz nélkül).
    Ez lesz az URL: https://<domain>/minta-janos  – ez kerül az NFC-kártyára.
    Kiadott slugot később ne változtass, mert a kártyák arra mutatnak.
  - familyName / givenName: a névjegy (vCard) helyes névsorrendjéhez.
    Ha üresen hagyod, a név első szava lesz a családnév.
  - phone: céges mobil, phoneOffice: vezetékes szám; nemzetközi formátumban (+36…).
    Belső mellék (pl. „(737)”) önmagában nem hívható, ezért nem kerül be.
  - prefix: pl. "dr." (a vCardban előtagként jelenik meg).
  - nickname: becenév, pl. "Tünde".
  - team: csoport / témaszám-megnevezés, a profilon az egység mellett látszik.
  - Férjezett „-né” névnél a familyName a teljes név (pl. "Strung Györgyné"),
    a givenName üres.
  - department: ha legalább egy munkatársnál ki van töltve, a címtárban
    megjelenik a szervezeti egység szerinti szűrő.
  - photo: opcionális, pl. "/photos/minta-janos.jpg" (a fájlt a photos mappába
    kell feltölteni). Ha üres, a profilon a PVH-logó látszik.
  - Az utolsó rekord után NEM lehet vessző.

Mentés előtt érdemes a JSON-t ellenőrizni pl. a https://jsonlint.com oldalon.
Hibás JSON esetén az oldal érthető hibaüzenetet ír ki, és nem tölt be adatot.

5. HELYI LOGÓ (AJÁNLOTT)
------------------------
Töltsd le a logót:
  https://pvhdev.pecsikommunikacio.hu/wp-content/uploads/2026/07/pvh-menu-logo.svg
és töltsd fel a repóba ezen a néven: assets/pvh-logo.svg
Az oldal először a helyi fájlt keresi, ha az nincs, a külső URL-t, és ha az
sem érhető el, monogramot mutat.

6. NFC-KÁRTYA
-------------
NFC Tools -> Write -> Add a record -> URL/URI
  https://<domain>/<slug>
Ne a .vcf linket írd a kártyára, hanem a profiloldalét.
Írás után próbáld ki legalább egy iPhone-on és egy Androidon.

7. ADATVÉDELEM
--------------
Minden adat nyilvános (a contacts.json is letölthető).
Csak a szervezet által közzétételre jóváhagyott munkahelyi adatot vegyél fel.
