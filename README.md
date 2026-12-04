# CUBOCENTRO

**Cubocentro** è un gioco browser di logica matematica e calcolo rapido basato sulla ricerca di multipli, combinazioni strategiche di colori e una **Modalità Sfida** a tempo con classifica **Top 10**.

---

## 🎮 Come si gioca

L'obiettivo del gioco è formare somme che siano **multipli del Seme** indicato al centro della schermata, combinando le caselle della griglia $4 \times 4$:

1. **Parti dal centro:** in ogni turno devi selezionare **almeno una casella centrale arancione** prima di poter selezionare le caselle esterne.
2. **Raggiungi un multiplo del Seme:** aggiungi caselle fino a quando la **Somma selezionata** diventa un multiplo esatto del numero **Seme** (i multipli immediati sono mostrati anche nella barra dedicata).
3. **Conferma il turno:** quando centri un multiplo, ottieni **flips** e **punti** in base alle caselle esterne utilizzate e agli effetti attivi, quindi premi **Prossimo** per passare al turno successivo.
4. **Ricarica della griglia:** dal 3° turno in poi, alcune caselle esterne consumate vengono ripopolate casualmente.

---

## 🎨 Effetti delle Caselle Esterne

L'ultima casella esterna selezionata nel turno (o gli effetti armati dal turno precedente) attiva bonus e moltiplicatori specifici:

| Colore | Effetto | Descrizione |
| :--- | :--- | :--- |
| **Rosso** | **Consumo x3** | Triplica i flips guadagnati nel turno successivo. |
| **Blu** | **Consumo x2** | Raddoppia i flips guadagnati nel turno successivo. |
| **Verde** | **Conta Combo** | Premia le catene consecutive con lo stesso numero di caselle esterne usate ($\text{Livello Combo} \times \text{Flips}$). |
| **Fucsia** | **Multi Combo** | Premia i turni consecutivi in cui si ottiene la stessa somma al centro ($\text{Fattore} \times \text{Catena}$). |
| **Grigio** | **Festa Combo** | Nel turno successivo moltiplica i punti totalizzati per il valore numerico della casella grigia selezionata. |
| **Lampeggiante** | **Cella Bonus** | Compare ogni 5 turni: se selezionata come chiusura del multiplo assegna **+100 punti**, **+1 flip** e (in Modalità Sfida) **+10 secondi**. |

---

## 🕹️ Modalità di Gioco

* **Partita Personalizzata:** permette di impostare liberamente turni massimi, flips da raggiungere, punteggio obiettivo, limiti delle combo, numero massimo di celle bonus e timer per turno.
* **Modalità Sfida (60 secondi):** turni e flips illimitati con timer unico da **60 secondi** (estendibile con le celle bonus lampeggianti). Al termine del tempo il risultato viene registrato automaticamente nella **Top 10** se supera uno dei punteggi in classifica.

> **Nota:** per avviare qualsiasi partita è obbligatorio inserire il **Nome giocatore** nella schermata iniziale.

---

## 📂 Struttura del Progetto

```text
cubocentro/
├── index.html       # Schermata iniziale, regole partita e tabella Top 10
├── gioco.html       # Interfaccia principale della griglia di gioco
├── debug.html       # Pannello di test/debug (accessibile con ?debug=1)
├── style.css        # Stili grafici, animazioni e layout responsive
├── script.js        # Logica di gioco, calcolo multipli, combo e timer
├── classifica.js    # Gestione ordinamento e salvataggio Top 10
└── README.md        # Documentazione del progetto
```

---

## 🚀 Avvio e Pubblicazione

### Esecuzione in locale
Il progetto non richiede dipendenze esterne né build step:
1. Clona o scarica il repository.
2. Apri `index.html` con un browser moderno (oppure usa un server locale come *Live Server* di VS Code per condividere correttamente `localStorage` e `sessionStorage` tra tutte le pagine).

### Pubblicazione su GitHub Pages
1. Carica i file nella branch `main` del repository.
2. Vai su **Settings → Pages**.
3. Imposta **Source** su **Deploy from a branch**, seleziona `main` e `/ (root)`, quindi salva.

---

## 💾 Persistenza della Classifica

Attualmente la **Top 10** è salvata localmente nel browser tramite `localStorage` (`cubocentro_classifica_top10_v1`).  
Il modulo `classifica.js` è già strutturato con le funzioni `caricaClassifica()` e `registraRecordClassifica()` isolate per collegare facilmente un database esterno condiviso (ad esempio **Supabase** o **Firebase**).