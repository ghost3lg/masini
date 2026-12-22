# Project memory

## Product intent & audience

- **Masini Hunedoara**: site de anunțuri auto cu acces public de vizualizare; publicul țintă e format din cumpărători de mașini second-hand din zona Hunedoara.
- Doar proprietarul poate publica/șterge anunțuri, printr-un panou admin ascuns: comandă de tastatură **Alt+G+4** + parolă (se stochează doar cerința de autentificare, nu valoarea parolei — parola e definită în `.bolt/prompt`/cod, nu în memorie).
- Vizitatorii văd cardurile de anunțuri și apasă „Contactează", care deschide aplicația de telefon cu `tel:` pe numărul din anunț.
- Anunțurile se persistă în baza de date (supraviețuiesc la reload); câmpuri: titlu, marcă, model, an, preț, km, combustibil, cutie, telefon, link foto, descriere.

## Brand personality & voice

- Nume afișat: **Masini Hunedoara** — local, de încredere, direct.
- Ton practic și prietenos; copy în limba română (UI și etichete: „Contactează", preț, km etc.).

## Visual design & UX direction

- Vite + React, Tailwind, Lucide React pentru iconuri (inclusiv logo).
- UI „fain" și ne-generic: hero atractiv pe landing, layout pe cards pentru anunțuri cu detalii cheie (preț, an, combustibil, cutie, kilometraj, descriere).
- Căutare/filtrare publică după marcă, model și titlu.
- Flux de contact optimizat pentru mobil (buton → aplicația de telefon).
- Panoul admin e o suprafață separată, ascunsă, declanșată din tastatură; include formular de adăugare și listă cu ștergere.
- Evitați stiluri cookie-cutter; design complet, pregătit de producție (conform directivei generale din `.bolt/prompt`).

## Decisions, constraints & rationale

- Autentificare admin prin combinație de taste + parolă, nu prin rute publice de login — pentru a ține panoul invizibil vizitatorilor obișnuiți.
- Nu se instalează pachete UI suplimentare decât dacă e necesar (constrângere globală din `.bolt/prompt`).
- Importuri cu alias `@/` → `src/` (constrângere globală din `.bolt/prompt`).
- Persistența în baza de date în loc de stocare locală, pentru ca anunțurile să fie vizibile tuturor și durable.

## Open questions & assumptions

- Parola admin e hard-codată în client — acceptabilă ca cerință a proprietarului, dar nu e securizată; o viitoare autentificare server-side ar fi mai sigură.
- Fotografii anunțuri: momentan prin link URL; nu e clar dacă e nevoie de upload local.
- Nu există detalii despre editarea anunțurilor existente (doar adăugare/ștergere confirmate).
- Nu e clar dacă vor fi necesare alte filtre (preț interval, an, combustibil) pe măsură ce crește numărul de anunțuri.