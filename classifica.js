// Modulo Classifica Top 10 (Modalità Sfida)
// Qui in futuro basterà sostituire caricaClassifica() e salvaNuovoRecordClassifica()
// con le chiamate al database condiviso (es. Firebase / Supabase).

const STORAGE_KEY_CLASSIFICA = 'cubocentro_classifica_top10_v1';
const MAX_POSIZIONI_CLASSIFICA = 10;

const CLASSIFICA_INIZIALE_DEMO = [
    { nick: '', flips: 0, punteggio: 0 },
    { nick: '', flips: 0, punteggio: 0 },
    { nick: '', flips: 0, punteggio: 0 },
    { nick: '', flips: 0, punteggio: 0 },
    { nick: '', flips: 0, punteggio: 0 },
    { nick: '', flips: 0, punteggio: 0 },
    { nick: '', flips: 0, punteggio: 0 },
    { nick: '', flips: 0, punteggio: 0 },
    { nick: '', flips: 0, punteggio: 0 },
    { nick: '', flips: 0, punteggio: 0 }
];

function normalizzaRecordClassifica(item) {
    if (!item || typeof item !== 'object') return null;
    const nick = typeof item.nick === 'string' && item.nick.trim() !== ''
        ? item.nick.trim().slice(0, 24)
        : 'Giocatore';
    const flips = Math.max(0, parseInt(item.flips, 10) || 0);
    const punteggio = Math.max(0, parseInt(item.punteggio, 10) || 0);
    return { nick, flips, punteggio };
}

function ordinaEFiltraTop10(lista) {
    return lista
        .map(normalizzaRecordClassifica)
        .filter(Boolean)
        .sort((a, b) => {
            if (b.punteggio !== a.punteggio) {
                return b.punteggio - a.punteggio;
            }
            return b.flips - a.flips;
        })
        .slice(0, MAX_POSIZIONI_CLASSIFICA);
}

// TODO (Futuro DB online): rendere async e leggere dal database condiviso
function caricaClassifica() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY_CLASSIFICA);
        if (!raw) {
            const iniziale = ordinaEFiltraTop10(CLASSIFICA_INIZIALE_DEMO);
            localStorage.setItem(STORAGE_KEY_CLASSIFICA, JSON.stringify(iniziale));
            return iniziale;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return ordinaEFiltraTop10(CLASSIFICA_INIZIALE_DEMO);
        }
        return ordinaEFiltraTop10(parsed);
    } catch (e) {
        return ordinaEFiltraTop10(CLASSIFICA_INIZIALE_DEMO);
    }
}

// Verifica se il punteggio supera strettamente almeno un giocatore presente in classifica
// (oppure se la classifica ha meno di 10 voci e punteggio > 0)
function puoEntrareInClassifica(punteggioFinale, listaClassifica = caricaClassifica()) {
    const punti = Math.max(0, parseInt(punteggioFinale, 10) || 0);
    if (punti <= 0) return false;

    const top10 = ordinaEFiltraTop10(listaClassifica);
    if (top10.length < MAX_POSIZIONI_CLASSIFICA) {
        return true;
    }

    return top10.some(record => punti > record.punteggio);
}

// TODO (Futuro DB online): inviare il nuovo record al database condiviso e restituire la Top 10 aggiornata
function registraRecordClassifica(nick, flips, punteggio) {
    const attuale = caricaClassifica();
    if (!puoEntrareInClassifica(punteggio, attuale)) {
        return attuale;
    }

    const nuovoRecord = normalizzaRecordClassifica({
        nick: (typeof nick === 'string' && nick.trim() !== '') ? nick.trim() : 'Giocatore',
        flips,
        punteggio
    });

    const aggiornata = ordinaEFiltraTop10([...attuale, nuovoRecord]);
    try {
        localStorage.setItem(STORAGE_KEY_CLASSIFICA, JSON.stringify(aggiornata));
    } catch (e) {}

    return aggiornata;
}