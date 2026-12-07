const KEY_PASSAGGIO_INDEX = 'cubocentro_passaggio_index';
const KEY_AVVIO_GIOCO = 'cubocentro_avvio_gioco';
const KEY_CONFIG_PARTITA = 'cubocentro_config_partita_v1';
const KEY_STATO_PARTITA = 'cubocentro_stato_partita_v1';
const KEY_DEBUG_SBLOCCATO = 'cubocentro_debug_sbloccato';

// Verifica che l'accesso a gioco.html provenga da index.html o debug.html
let avvioAutorizzato = false;
let cfg = null;

try {
    avvioAutorizzato = sessionStorage.getItem(KEY_AVVIO_GIOCO) === '1';
    const rawCfg = sessionStorage.getItem(KEY_CONFIG_PARTITA);
    if (rawCfg) {
        cfg = JSON.parse(rawCfg);
    }
} catch (e) {
    avvioAutorizzato = false;
    cfg = null;
}

if (!avvioAutorizzato || !cfg || typeof cfg !== 'object') {
    window.location.replace('index.html');
    throw new Error('Accesso diretto a gioco.html non consentito');
}

// Lettura impostazioni passate tramite sessionStorage da index.html o debug.html
const nomeGiocatore = typeof cfg.giocatore === 'string' ? cfg.giocatore.trim() : '';
if (!nomeGiocatore) {
    window.location.replace('index.html');
    throw new Error('Nome giocatore obbligatorio');
}

function clampVal(val, min, max, fallback) {
    const n = parseInt(val, 10);
    if (isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
}

const modalitaSfida = Boolean(cfg.sfida);

let usaMaxTurni = modalitaSfida ? false : (typeof cfg.usaTurni === 'boolean' ? cfg.usaTurni : true);
let maxTurni = clampVal(cfg.turni, 1, 9999, 15);
let usaObiettivoBianchi = modalitaSfida ? false : (typeof cfg.obiettivoBianchiAttivo === 'boolean' ? cfg.obiettivoBianchiAttivo : true);
let obiettivoBianchi = clampVal(cfg.bianchi, 1, 9999, 50);
let usaObiettivoPunteggio = modalitaSfida ? false : (typeof cfg.obiettivoPunteggioAttivo === 'boolean' ? cfg.obiettivoPunteggioAttivo : true);
let obiettivoPunteggio = clampVal(cfg.punteggio, 1, 9999, 100);

// Conta Combo Massimo: influenza SOLO Combo (livello), mai Catena; max 12
let usaContaComboMassimo = modalitaSfida ? false : (typeof cfg.usaContaComboMax === 'boolean' ? cfg.usaContaComboMax : true);
let contaComboMassimo = clampVal(cfg.contaComboMax, 1, 12, 10);

// Multi Combo Massimo: influenza il Fattore (somma raggiunta); 999 se disattivato
const usaMultiComboMaxConfig = modalitaSfida
    ? false
    : (typeof cfg.usaMultiComboMax === 'boolean' ? cfg.usaMultiComboMax : true);
let usaMultiComboMassimo = modalitaSfida ? false : true;
let multiComboMax = modalitaSfida
    ? 999
    : (usaMultiComboMaxConfig ? clampVal(cfg.multiComboMax, 1, 999, 10) : 999);

const celleLampeggiantiAttive = modalitaSfida
    ? true
    : (typeof cfg.celleLampeggiantiAttive === 'boolean' ? cfg.celleLampeggiantiAttive : true);
const celleLampeggiantiMax = modalitaSfida
    ? 1
    : clampVal(cfg.celleLampeggiantiMax, 1, 12, 1);

let timerAttivo = modalitaSfida ? true : Boolean(cfg.timer);
let secondiPerTurno = modalitaSfida ? 60 : clampVal(cfg.secondi, 2, 999, 10);

// Opzioni Debug / Cheat
const debugAttivo = Boolean(cfg.debug);
const grigliaCustom = Array.isArray(cfg.griglia) ? cfg.griglia : [];
const numeriFissi = Boolean(cfg.numeriFissi);
const semeCustom = parseInt(cfg.seme, 10);
const semeFisso = Boolean(cfg.semeFisso);
const turniInfiniti = modalitaSfida ? true : Boolean(cfg.turniInf);
const flipsInfiniti = modalitaSfida ? true : Boolean(cfg.flipsInf);

if (debugAttivo && !modalitaSfida) {
    if (!turniInfiniti) {
        usaMaxTurni = true;
        maxTurni = clampVal(cfg.turniMaxNum, 1, 9999, 15);
    }
    if (!flipsInfiniti) {
        usaObiettivoBianchi = true;
        obiettivoBianchi = clampVal(cfg.flipsMaxNum, 1, 9999, 50);
    }
}

const punteggioInfinito = modalitaSfida ? true : (typeof cfg.punteggioInf === 'boolean' ? cfg.punteggioInf : true);

if (debugAttivo && !modalitaSfida) {
    if (punteggioInfinito) {
        usaObiettivoPunteggio = false;
    } else {
        usaObiettivoPunteggio = true;
        obiettivoPunteggio = clampVal(cfg.punteggioMaxNum, 1, 9999, 100);
    }
}

const bonusPermanentiAttivo = debugAttivo && Boolean(cfg.bonusPerm);
const bonusPermanentiCerte = clampVal(cfg.bonusPermNum, 1, 12, 1);

const partiTurnoAttivo = debugAttivo && Boolean(cfg.partiTurno);
const partiTurnoValore = clampVal(cfg.partiTurnoNum, 1, 9999, 1);
const partiFlipsAttivo = debugAttivo && Boolean(cfg.partiFlips);
const partiFlipsValore = clampVal(cfg.partiFlipsNum, 1, 9999, 1);
const partiPunteggioAttivo = debugAttivo && Boolean(cfg.partiPunteggio);
const partiPunteggioValore = clampVal(cfg.partiPunteggioNum, 1, 9999, 1);

const bloccatoRossa = Boolean(cfg.blkRossa);
const bloccatoBlue = Boolean(cfg.blkBlue);
const bloccatoVerde = Boolean(cfg.blkVerde);
const bloccatoFuchsia = Boolean(cfg.blkFuchsia);
const bloccatoGray = Boolean(cfg.blkGray);

const effettoFissoRossa = !bloccatoRossa && Boolean(cfg.effRossa);
const effettoFissoBlue = !bloccatoBlue && Boolean(cfg.effBlue);
const effettoFissoVerde = !bloccatoVerde && Boolean(cfg.effVerde);
const effettoFissoFuchsia = !bloccatoFuchsia && Boolean(cfg.effFuchsia);
const effettoFissoGray = !bloccatoGray && Boolean(cfg.effGray);

// Elementi Griglia e UI
const celleCentrali = document.querySelectorAll('td.centrale');
const celleEsterne = document.querySelectorAll('td.esterna');
const tutteLeCelle = document.querySelectorAll('#griglia td');

const displayTurno = document.getElementById('turno');
const displayMaxTurni = document.getElementById('max-turni-display');
const displaySeme = document.getElementById('seme');
const displayMultipli = document.getElementById('multipli-box');
const displayBianchiUsati = document.getElementById('bianchi-usati');
const displayObiettivoBianchi = document.getElementById('obiettivo-bianchi-display');
const displayContaCombo = document.getElementById('conta-combo-valore');
const displayMultiCombo = document.getElementById('multi-combo-valore');
const displayFestaCombo = document.getElementById('festa-combo-valore');
const displayPunteggio = document.getElementById('punteggio-valore');
const statTimer = document.getElementById('stat-timer');
const displayTimer = document.getElementById('timer-display');
const displaySomma = document.getElementById('somma');
const displayCentroIndicatore = document.getElementById('centro-indicatore');
const displayNotifica = document.getElementById('notifica');
const btnReset = document.getElementById('btn-reset');
const btnProssimo = document.getElementById('btn-prossimo');
const btnMenu = document.getElementById('btn-menu');

// Badge effetto nella legenda a destra
const tuttiBadgeColore = document.querySelectorAll('.badge-colore');
const badgeRossa = document.querySelector('.badge-colore.badge-rossa');
const badgeBlue = document.querySelector('.badge-colore.badge-blue');
const badgeVerde = document.querySelector('.badge-colore.badge-verde');
const badgeFuchsia = document.querySelector('.badge-colore.badge-fuchsia');
const badgeGray = document.querySelector('.badge-colore.badge-gray');

// Stato Partita
let turno = 1;
let seme = 2;
let bianchiUsatiTotali = 0;
let punteggio = 0;

// Celle speciali lampeggianti (ogni 5 turni o permanenti in Debug)
let celleLampeggianti = [];

// Effetti a durata singola (armati al Centro, attivi nel turno successivo)
let rossoArmatoProssimoTurno = false;
let blueArmatoProssimoTurno = false;
let grayArmatoProssimoTurno = false;
let valoreGrayArmato = null;

let rossoAttivoTurno = false;
let blueAttivoTurno = false;
let grayAttivoTurno = false;
let valoreGrayTurno = null;

// Stato separato Conta Combo (Combo = livello, Catena = quantità celle esterne usate)
let contaComboAttivo = false;
let contaComboLivello = 0;
let contaComboBonus = 0;
let contaComboCatena = null;
let ultimaQuantitaEsterna = null;

// Stato separato Multi Combo (Fattore = somma raggiunta / fattore attivo)
let multiComboAttivo = false;
let multiComboLivello = 0;
let multiComboBonus = 0;
let multiComboFattore = null;
let ultimaSommaCentro = null;

let ultimaCellaSelezionata = null;
let inAttesaProssimo = false;
let partitaFinita = false;
let recordSfidaSalvato = false;
let intervalloTimer = null;
let tempoRimasto = 0;
let valoriInizialiGriglia = [];

function impostaAbilitazioneProssimo(abilitato) {
    if (!btnProssimo) return;
    btnProssimo.disabled = partitaFinita || !abilitato;
}

function aggiornaIndicatoreCentro(somma, centraliCount) {
    if (!displayCentroIndicatore) return;
    const centroRaggiunto = !partitaFinita && centraliCount >= 1 && somma > 0 && somma % seme === 0;
    displayCentroIndicatore.textContent = centroRaggiunto ? 'Centro!' : '';
}

function aggiornaStatoUrgenzaTimer() {
    if (!statTimer) return;

    statTimer.classList.remove(
        'urgente',
        'timer-fascia-60',
        'timer-fascia-30',
        'timer-fascia-10'
    );

    if (!timerAttivo || partitaFinita || inAttesaProssimo || tempoRimasto <= 0) {
        return;
    }

    if (tempoRimasto <= 10) {
        statTimer.classList.add('urgente', 'timer-fascia-10');
    } else if (tempoRimasto <= 30) {
        statTimer.classList.add('urgente', 'timer-fascia-30');
    } else if (tempoRimasto <= 60) {
        statTimer.classList.add('urgente', 'timer-fascia-60');
    } else {
        statTimer.classList.add('urgente');
    }
}

function gestisciFineTempoSfida() {
    if (!modalitaSfida || debugAttivo || recordSfidaSalvato) return;
    if (typeof puoEntrareInClassifica !== 'function' || typeof registraRecordClassifica !== 'function') return;

    if (puoEntrareInClassifica(punteggio)) {
        registraRecordClassifica(nomeGiocatore, bianchiUsatiTotali, punteggio);
        recordSfidaSalvato = true;
        mostraNotifica(
            `TEMPO SCADUTO! ${nomeGiocatore}: ${punteggio} punti e ${bianchiUsatiTotali} flips salvati nella Top 10!`,
            'successo'
        );
    } else {
        mostraNotifica(
            `TEMPO SCADUTO! ${nomeGiocatore}: ${punteggio} punti e ${bianchiUsatiTotali} flips.`,
            'errore'
        );
    }
}

function salvaStatoPartita() {
    try {
        const listaCelle = Array.from(tutteLeCelle);
        const stato = {
            configSnapshot: cfg,
            turno,
            seme,
            bianchiUsatiTotali,
            punteggio,
            rossoArmatoProssimoTurno,
            blueArmatoProssimoTurno,
            grayArmatoProssimoTurno,
            valoreGrayArmato,
            rossoAttivoTurno,
            blueAttivoTurno,
            grayAttivoTurno,
            valoreGrayTurno,
            contaComboAttivo,
            contaComboLivello,
            contaComboBonus,
            contaComboCatena,
            ultimaQuantitaEsterna,
            multiComboAttivo,
            multiComboLivello,
            multiComboBonus,
            multiComboFattore,
            ultimaSommaCentro,
            ultimaCellaIndex: ultimaCellaSelezionata ? listaCelle.indexOf(ultimaCellaSelezionata) : -1,
            inAttesaProssimo,
            partitaFinita,
            recordSfidaSalvato,
            tempoRimasto,
            valoriInizialiGriglia,
            notificaHtml: displayNotifica.innerHTML,
            notificaClass: displayNotifica.className,
            celle: listaCelle.map(c => ({
                text: c.textContent,
                vuota: c.classList.contains('vuota'),
                selezionata: c.classList.contains('selezionata'),
                lampeggiante: celleLampeggianti.includes(c)
            }))
        };
        sessionStorage.setItem(KEY_STATO_PARTITA, JSON.stringify(stato));
    } catch (e) {}
}

function cancellaStatoPartita() {
    try {
        sessionStorage.removeItem(KEY_STATO_PARTITA);
    } catch (e) {}
}

function ripristinaStatoPartita() {
    try {
        const raw = sessionStorage.getItem(KEY_STATO_PARTITA);
        if (!raw) return false;

        const stato = JSON.parse(raw);
        if (!stato || JSON.stringify(stato.configSnapshot) !== JSON.stringify(cfg)) {
            return false;
        }
        if (!Array.isArray(stato.celle) || stato.celle.length !== tutteLeCelle.length) {
            return false;
        }

        fermaTimer();
        rimuoviLampeggio();

        turno = Number(stato.turno) || 1;
        seme = Number(stato.seme) || 2;
        bianchiUsatiTotali = Number(stato.bianchiUsatiTotali) || 0;
        punteggio = Number(stato.punteggio) || 0;

        rossoArmatoProssimoTurno = Boolean(stato.rossoArmatoProssimoTurno);
        blueArmatoProssimoTurno = Boolean(stato.blueArmatoProssimoTurno);
        grayArmatoProssimoTurno = Boolean(stato.grayArmatoProssimoTurno);
        valoreGrayArmato = stato.valoreGrayArmato ?? null;

        rossoAttivoTurno = Boolean(stato.rossoAttivoTurno);
        blueAttivoTurno = Boolean(stato.blueAttivoTurno);
        grayAttivoTurno = Boolean(stato.grayAttivoTurno);
        valoreGrayTurno = stato.valoreGrayTurno ?? null;

        contaComboAttivo = Boolean(stato.contaComboAttivo);
        contaComboLivello = Number(stato.contaComboLivello) || 0;
        contaComboBonus = Number(stato.contaComboBonus) || 0;
        contaComboCatena = stato.contaComboCatena ?? null;
        ultimaQuantitaEsterna = stato.ultimaQuantitaEsterna ?? null;

        multiComboAttivo = Boolean(stato.multiComboAttivo);
        multiComboLivello = Number(stato.multiComboLivello) || 0;
        multiComboBonus = Number(stato.multiComboBonus) || 0;
        multiComboFattore = stato.multiComboFattore ?? null;
        ultimaSommaCentro = stato.ultimaSommaCentro ?? null;

        inAttesaProssimo = Boolean(stato.inAttesaProssimo);
        partitaFinita = Boolean(stato.partitaFinita);
        recordSfidaSalvato = Boolean(stato.recordSfidaSalvato);
        tempoRimasto = typeof stato.tempoRimasto === 'number' ? stato.tempoRimasto : secondiPerTurno;
        valoriInizialiGriglia = Array.isArray(stato.valoriInizialiGriglia) ? stato.valoriInizialiGriglia : [];

        if (turniInfiniti) {
            displayMaxTurni.textContent = '—';
        } else if (usaMaxTurni) {
            displayMaxTurni.textContent = maxTurni;
        } else {
            displayMaxTurni.textContent = '—';
        }

        if (flipsInfiniti) {
            displayObiettivoBianchi.textContent = '—';
        } else if (usaObiettivoBianchi) {
            displayObiettivoBianchi.textContent = obiettivoBianchi;
        } else {
            displayObiettivoBianchi.textContent = '—';
        }

        if (timerAttivo) {
            statTimer.style.display = 'block';
            displayTimer.textContent = Math.max(0, tempoRimasto);
            aggiornaStatoUrgenzaTimer();
        } else {
            statTimer.style.display = 'none';
            aggiornaStatoUrgenzaTimer();
        }

        const listaCelle = Array.from(tutteLeCelle);
        let sommaRipristinata = 0;
        let centraliRipristinate = 0;

        listaCelle.forEach((cella, idx) => {
            const info = stato.celle[idx];
            cella.textContent = info.text ?? '';
            cella.classList.toggle('vuota', Boolean(info.vuota));
            cella.classList.toggle('selezionata', Boolean(info.selezionata));
            if (info.lampeggiante && !info.vuota) {
                cella.classList.add('lampeggio-lento');
                celleLampeggianti.push(cella);
            }
            if (info.selezionata) {
                const val = parseInt(cella.textContent, 10);
                if (!isNaN(val)) sommaRipristinata += val;
                if (cella.classList.contains('centrale')) centraliRipristinate++;
            }
        });

        ultimaCellaSelezionata =
            typeof stato.ultimaCellaIndex === 'number' && stato.ultimaCellaIndex >= 0
                ? listaCelle[stato.ultimaCellaIndex] || null
                : null;

        displaySeme.textContent = seme;
        displaySomma.textContent = sommaRipristinata;
        aggiornaIndicatoreCentro(sommaRipristinata, centraliRipristinate);
        aggiornaMultipli(sommaRipristinata);
        impostaAbilitazioneProssimo(inAttesaProssimo);
        aggiornaBadgeEffetto(ultimaCellaSelezionata);
        aggiornaUI();

        if (typeof stato.notificaHtml === 'string') {
            displayNotifica.innerHTML = stato.notificaHtml;
            displayNotifica.className = stato.notificaClass || 'notifica';
        }

        if (timerAttivo && !partitaFinita && !inAttesaProssimo && tempoRimasto > 0) {
            avviaTimerTurno(tempoRimasto);
        }

        return true;
    } catch (e) {
        return false;
    }
}

function numeroCasuale(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function rimuoviLampeggio() {
    tutteLeCelle.forEach(c => c.classList.remove('lampeggio-lento'));
    celleLampeggianti = [];
}

function aggiornaCellaLampeggianteTurno() {
    rimuoviLampeggio();

    if (!bonusPermanentiAttivo && (!celleLampeggiantiAttive || turno % 5 !== 0)) return;

    const esterneDisponibili = Array.from(celleEsterne).filter(
        c => !c.classList.contains('vuota') && c.textContent.trim() !== ''
    );

    if (esterneDisponibili.length === 0) return;

    let quantitaDaAttivare;
    if (bonusPermanentiAttivo) {
        quantitaDaAttivare = Math.min(bonusPermanentiCerte, esterneDisponibili.length, 12);
    } else {
        const limiteSuperiore = Math.min(celleLampeggiantiMax, esterneDisponibili.length, 12);
        quantitaDaAttivare = modalitaSfida ? 1 : numeroCasuale(1, limiteSuperiore);
    }

    const pool = [...esterneDisponibili];
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const scelte = pool.slice(0, quantitaDaAttivare);
    scelte.forEach(cella => {
        cella.classList.add('lampeggio-lento');
    });
    celleLampeggianti = scelte;
}

function aggiornaBadgeEffetto(cella) {
    tuttiBadgeColore.forEach(badge => badge.classList.remove('attivo'));

    if (bloccatoRossa) {
        rossoArmatoProssimoTurno = false;
        rossoAttivoTurno = false;
    }
    if (bloccatoBlue) {
        blueArmatoProssimoTurno = false;
        blueAttivoTurno = false;
    }
    if (bloccatoGray) {
        grayArmatoProssimoTurno = false;
        grayAttivoTurno = false;
        valoreGrayArmato = null;
        valoreGrayTurno = null;
    }
    if (bloccatoVerde) {
        contaComboAttivo = false;
    }
    if (bloccatoFuchsia) {
        multiComboAttivo = false;
    }

    if (!bloccatoRossa && (effettoFissoRossa || rossoAttivoTurno) && badgeRossa) badgeRossa.classList.add('attivo');
    if (!bloccatoBlue && (effettoFissoBlue || blueAttivoTurno) && badgeBlue) badgeBlue.classList.add('attivo');
    if (!bloccatoVerde && (effettoFissoVerde || contaComboAttivo) && badgeVerde) badgeVerde.classList.add('attivo');
    if (!bloccatoFuchsia && (effettoFissoFuchsia || multiComboAttivo) && badgeFuchsia) {
        badgeFuchsia.classList.add('attivo');
    }
    if (!bloccatoGray && (effettoFissoGray || grayAttivoTurno) && badgeGray) badgeGray.classList.add('attivo');

    if (!cella || !cella.classList.contains('esterna')) return;

    if (!bloccatoVerde && cella.classList.contains('verde') && badgeVerde) {
        badgeVerde.classList.add('attivo');
    } else if (!bloccatoFuchsia && cella.classList.contains('fuchsia') && badgeFuchsia) {
        badgeFuchsia.classList.add('attivo');
    }
}

function aggiornaMultipli(sommaCorrente = 0) {
    const ampiezzaBlocco = seme * 3;
    let blocco = 0;

    if (sommaCorrente > ampiezzaBlocco) {
        blocco = Math.floor((sommaCorrente - 1) / ampiezzaBlocco);
    }

    const primo = (blocco * 3 + 1) * seme;
    const secondo = (blocco * 3 + 2) * seme;
    const terzo = (blocco * 3 + 3) * seme;

    if (displayMultipli) {
        displayMultipli.textContent = `${primo} - ${secondo} - ${terzo}`;
    }
}

function assegnaValoreCellaEsterna(cella, index) {
    if (numeriFissi && valoriInizialiGriglia[index] !== undefined) {
        cella.textContent = valoriInizialiGriglia[index];
    } else {
        cella.textContent = numeroCasuale(1, 9);
    }
    cella.classList.remove('vuota', 'selezionata');
}

function ripristinaNumeriFissiCompleti() {
    tutteLeCelle.forEach((cella, index) => {
        if (valoriInizialiGriglia[index] !== undefined) {
            cella.textContent = valoriInizialiGriglia[index];
        }
        cella.classList.remove('vuota', 'selezionata');
    });
}

function ripristinaCelleEsterneCasuali() {
    const mancanti = [];
    tutteLeCelle.forEach((cella, index) => {
        if (cella.classList.contains('esterna') && cella.classList.contains('vuota')) {
            mancanti.push({ cella, index });
        }
    });

    // Ripristina celle esterne solo se quelle mancanti sono maggiori di 3
    if (mancanti.length <= 3) {
        return 0;
    }

    const quantitaDaRipristinare = numeroCasuale(1, mancanti.length);

    for (let i = mancanti.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [mancanti[i], mancanti[j]] = [mancanti[j], mancanti[i]];
    }

    const scelte = mancanti.slice(0, quantitaDaRipristinare);
    scelte.forEach(({ cella, index }) => {
        assegnaValoreCellaEsterna(cella, index);
    });

    return scelte.length;
}

function generaNuovoSeme(primoTurno = false) {
    if (primoTurno && !isNaN(semeCustom) && semeCustom >= 2) {
        seme = semeCustom;
    } else if (semeFisso && !primoTurno) {
        // Mantiene invariato il seme corrente
    } else {
        seme = numeroCasuale(2, 9);
    }

    displaySeme.textContent = seme;
    aggiornaMultipli(0);
}

function mostraNotifica(testo, tipo = '') {
    displayNotifica.innerHTML = testo;
    displayNotifica.className = 'notifica ' + tipo;
}

function aggiornaUI() {
    displayTurno.textContent = turno;
    displayBianchiUsati.textContent = bianchiUsatiTotali;

    if (displayContaCombo) {
        const comboTesto = contaComboAttivo ? contaComboLivello : '-';
        const catenaTesto = contaComboAttivo && contaComboCatena !== null ? contaComboCatena : '-';
        displayContaCombo.textContent = `Combo ${comboTesto} / Catena ${catenaTesto}`;
        displayContaCombo.classList.add('compatta');
    }

    if (displayMultiCombo) {
        const fattoreTesto = multiComboFattore !== null ? multiComboFattore : '-';
        displayMultiCombo.textContent = `Fattore ${fattoreTesto}`;
        displayMultiCombo.classList.add('compatta');
    }

    if (displayFestaCombo) {
        const valoreFesta = !bloccatoGray
            ? (grayAttivoTurno && valoreGrayTurno !== null
                ? valoreGrayTurno
                : (grayArmatoProssimoTurno && valoreGrayArmato !== null ? valoreGrayArmato : null))
            : null;
        displayFestaCombo.textContent = valoreFesta !== null ? `×${valoreFesta}` : '-';
        displayFestaCombo.classList.add('compatta');
    }

    if (displayPunteggio) {
        displayPunteggio.textContent = usaObiettivoPunteggio
            ? `${punteggio}/${obiettivoPunteggio}`
            : `${punteggio}`;
    }
}

function fermaTimer() {
    if (intervalloTimer) {
        clearInterval(intervalloTimer);
        intervalloTimer = null;
    }
}

function avviaTimerTurno(secondiIniziali = secondiPerTurno) {
    fermaTimer();
    if (!timerAttivo) {
        aggiornaStatoUrgenzaTimer();
        return;
    }

    tempoRimasto = secondiIniziali;
    displayTimer.textContent = tempoRimasto;
    aggiornaStatoUrgenzaTimer();
    salvaStatoPartita();

    intervalloTimer = setInterval(() => {
        tempoRimasto--;
        displayTimer.textContent = tempoRimasto;
        aggiornaStatoUrgenzaTimer();

        if (tempoRimasto <= 0) {
            fermaTimer();
            tempoRimasto = 0;
            displayTimer.textContent = '0';
            partitaFinita = true;
            inAttesaProssimo = false;
            impostaAbilitazioneProssimo(false);
            aggiornaStatoUrgenzaTimer();
            rimuoviLampeggio();
            rossoArmatoProssimoTurno = false;
            blueArmatoProssimoTurno = false;
            grayArmatoProssimoTurno = false;
            valoreGrayArmato = null;
            rossoAttivoTurno = false;
            blueAttivoTurno = false;
            grayAttivoTurno = false;
            valoreGrayTurno = null;
            contaComboAttivo = false;
            contaComboLivello = 0;
            contaComboBonus = 0;
            contaComboCatena = null;
            multiComboAttivo = false;
            multiComboLivello = 0;
            multiComboBonus = 0;
            multiComboFattore = null;
            tutteLeCelle.forEach(c => c.classList.remove('selezionata'));
            ultimaCellaSelezionata = null;
            aggiornaIndicatoreCentro(0, 0);
            aggiornaBadgeEffetto(null);
            aggiornaUI();
            mostraNotifica('TEMPO SCADUTO! Game Over!', 'errore');
            gestisciFineTempoSfida();
            salvaStatoPartita();
            return;
        }

        salvaStatoPartita();
    }, 1000);
}

function iniziaPartita() {
    fermaTimer();
    cancellaStatoPartita();

    turno = partiTurnoAttivo ? partiTurnoValore : 1;
    bianchiUsatiTotali = partiFlipsAttivo ? partiFlipsValore : 0;
    punteggio = partiPunteggioAttivo ? partiPunteggioValore : 0;

    rimuoviLampeggio();

    rossoArmatoProssimoTurno = false;
    blueArmatoProssimoTurno = false;
    grayArmatoProssimoTurno = false;
    valoreGrayArmato = null;
    rossoAttivoTurno = false;
    blueAttivoTurno = false;
    grayAttivoTurno = false;
    valoreGrayTurno = null;

    contaComboAttivo = false;
    contaComboLivello = 0;
    contaComboBonus = 0;
    contaComboCatena = null;
    ultimaQuantitaEsterna = null;

    multiComboAttivo = false;
    multiComboLivello = 0;
    multiComboBonus = 0;
    multiComboFattore = null;
    ultimaSommaCentro = null;

    ultimaCellaSelezionata = null;
    inAttesaProssimo = false;
    partitaFinita = false;
    recordSfidaSalvato = false;
    impostaAbilitazioneProssimo(false);
    aggiornaStatoUrgenzaTimer();
    valoriInizialiGriglia = [];

    if (turniInfiniti) {
        displayMaxTurni.textContent = '—';
    } else if (usaMaxTurni) {
        displayMaxTurni.textContent = maxTurni;
    } else {
        displayMaxTurni.textContent = '—';
    }

    if (flipsInfiniti) {
        displayObiettivoBianchi.textContent = '—';
    } else if (usaObiettivoBianchi) {
        displayObiettivoBianchi.textContent = obiettivoBianchi;
    } else {
        displayObiettivoBianchi.textContent = '—';
    }

    if (timerAttivo) {
        statTimer.style.display = 'block';
    } else {
        statTimer.style.display = 'none';
    }

    tutteLeCelle.forEach((cella, index) => {
        const valCustom = parseInt(grigliaCustom[index], 10);
        const valore = (!isNaN(valCustom) && valCustom >= 1) ? valCustom : numeroCasuale(1, 9);
        valoriInizialiGriglia[index] = valore;
        cella.textContent = valore;
        cella.classList.remove('selezionata', 'vuota');
    });

    generaNuovoSeme(true);
    aggiornaCellaLampeggianteTurno();
    aggiornaBadgeEffetto(null);
    displaySomma.textContent = '0';
    aggiornaIndicatoreCentro(0, 0);
    aggiornaUI();
    mostraNotifica(debugAttivo ? 'Modalità Debug attiva: seleziona una casella arancione!' : 'Seleziona almeno una casella arancione!');
    salvaStatoPartita();
    avviaTimerTurno();
}

function applicaEffettoColore(cella, numEsterneUsate, sommaRaggiunta) {
    let moltiplicatoreFlips = 1;
    const x3Attivo = !bloccatoRossa && (effettoFissoRossa || rossoAttivoTurno);
    const x2Attivo = !bloccatoBlue && (effettoFissoBlue || blueAttivoTurno);

    if (x3Attivo) {
        moltiplicatoreFlips *= 3;
    }
    if (x2Attivo) {
        moltiplicatoreFlips *= 2;
    }

    const flipsEffettivi = numEsterneUsate * moltiplicatoreFlips;
    let puntiBonus = 0;
    let descrizioneEffetto = '';

    const ultimaEVerde = !bloccatoVerde && Boolean(cella && cella.classList.contains('esterna') && cella.classList.contains('verde'));
    const ultimaEFuchsia = !bloccatoFuchsia && Boolean(cella && cella.classList.contains('esterna') && cella.classList.contains('fuchsia'));
    const festaComboAttiva = !bloccatoGray && (effettoFissoGray || grayAttivoTurno);

    // 1) CONTA COMBO: contaComboMassimo influenza SOLO il livello (Combo), mai la Catena
    let fallitaVerdeOra = false;
    let limiteContaSuperato = false;
    if (!bloccatoVerde) {
        const eraSpentoVerde = !contaComboAttivo;

        if (contaComboAttivo) {
            if (ultimaQuantitaEsterna !== null && numEsterneUsate === ultimaQuantitaEsterna) {
                const prossimoLivello = contaComboLivello + 1;
                if (usaContaComboMassimo && prossimoLivello > contaComboMassimo) {
                    limiteContaSuperato = true;
                    contaComboAttivo = false;
                    contaComboLivello = 0;
                    contaComboBonus = 0;
                    contaComboCatena = null;
                    descrizioneEffetto += ` | Conta Combo Massimo (${contaComboMassimo}) raggiunto: azzerata`;
                } else {
                    contaComboLivello = prossimoLivello;
                    contaComboCatena = numEsterneUsate;
                    const bonusContaCombo = contaComboLivello * contaComboCatena;
                    contaComboBonus = bonusContaCombo;
                    puntiBonus += bonusContaCombo;
                    descrizioneEffetto += ` | Conta Combo: <span class="notifica-contaCombo">${contaComboLivello}</span>×<span class="notifica-flips">${contaComboCatena}</span> = +${bonusContaCombo} pt`;
                }
            } else {
                contaComboAttivo = false;
                fallitaVerdeOra = true;
            }
        }

        if (!limiteContaSuperato && (effettoFissoVerde || ultimaEVerde)) {
            contaComboAttivo = true;
            contaComboCatena = numEsterneUsate;
            if (!effettoFissoVerde && ultimaEVerde) {
                if (fallitaVerdeOra) {
                    descrizioneEffetto += ` | Conta Combo <span class="notifica errore">resettata</span> (Catena ${contaComboCatena})`;
                } else if (eraSpentoVerde) {
                    descrizioneEffetto += ` | Conta Combo attivata (Catena ${contaComboCatena})`;
                }
            }
        } else if (fallitaVerdeOra) {
            descrizioneEffetto += ' | Conta Combo:';
        }

        if (!contaComboAttivo && !limiteContaSuperato) {
            contaComboLivello = 0;
            contaComboBonus = 0;
            contaComboCatena = null;
            if (fallitaVerdeOra) {
                descrizioneEffetto += ' <span class="notifica errore">Catena Fallita</span>';
            }
        }
    } else {
        contaComboAttivo = false;
        contaComboLivello = 0;
        contaComboBonus = 0;
        contaComboCatena = null;
    }

    // 2) MULTI COMBO: multiComboMax influenza il Fattore (999 se disattivato)
    let fallitaFuchsiaOra = false;
    let fattoreBloccatoDaMax = false;
    if (!bloccatoFuchsia) {
        const eraSpentoFuchsia = !multiComboAttivo;
        const fattoreSuperaMax = sommaRaggiunta > multiComboMax;
        const fattoreAttualeSuperaMax = ultimaSommaCentro !== null && ultimaSommaCentro > multiComboMax;

        if (multiComboAttivo || effettoFissoFuchsia) {
            if (!fattoreSuperaMax && !fattoreAttualeSuperaMax && ultimaSommaCentro !== null && sommaRaggiunta === ultimaSommaCentro) {
                const prossimoLivello = multiComboLivello + 1;
                const fattoreMultiCombo = ultimaSommaCentro;
                const catenaMultiCombo = numEsterneUsate;
                multiComboLivello = prossimoLivello;
                multiComboFattore = fattoreMultiCombo;
                const bonusMultiCombo = fattoreMultiCombo * catenaMultiCombo;
                multiComboBonus = bonusMultiCombo;
                puntiBonus += bonusMultiCombo;
                multiComboAttivo = true;
                descrizioneEffetto += ` | Multi Combo: <span class="notifica-multiCombo">${fattoreMultiCombo}</span>×<span class="notifica-flips">${catenaMultiCombo}</span> = +${bonusMultiCombo} pt`;
            } else if (!effettoFissoFuchsia) {
                multiComboAttivo = false;
                fallitaFuchsiaOra = true;
                if (fattoreSuperaMax || fattoreAttualeSuperaMax) {
                    fattoreBloccatoDaMax = true;
                }
            }
        }

        if (ultimaEFuchsia) {
            if (fattoreSuperaMax) {
                fattoreBloccatoDaMax = true;
                multiComboAttivo = false;
                descrizioneEffetto += ` | Multi Combo non impostata: fattore <span class="notifica-multiCombo">${sommaRaggiunta}</span> > ${multiComboMax}`;
            } else {
                multiComboAttivo = true;
                multiComboFattore = sommaRaggiunta;
                if (fallitaFuchsiaOra) {
                    descrizioneEffetto += ` | Multi Combo: resettata (Fattore <span class="notifica-multiCombo">${multiComboFattore}</span>)`;
                } else if (eraSpentoFuchsia) {
                    descrizioneEffetto += ` | Multi Combo attivata (Fattore <span class="notifica-multiCombo">${multiComboFattore}</span>)`;
                }
            }
        } else if (effettoFissoFuchsia && !fattoreSuperaMax) {
            multiComboAttivo = true;
            if (multiComboFattore === null) {
                multiComboFattore = sommaRaggiunta;
            }
        } else if (fallitaFuchsiaOra && !effettoFissoFuchsia) {
            descrizioneEffetto += fattoreBloccatoDaMax
                ? ` | Multi Combo non impostata (> ${multiComboMax})`
                : ' | Multi Combo: Fattore Errato';
        }

        if (!multiComboAttivo && !effettoFissoFuchsia) {
            multiComboLivello = 0;
            multiComboBonus = 0;
            multiComboFattore = null;
            if (fallitaFuchsiaOra && !fattoreBloccatoDaMax) {
                descrizioneEffetto += ' (<span class="notifica errore">Azzerato</span>)';
            }
        }
    } else {
        multiComboAttivo = false;
        multiComboLivello = 0;
        multiComboBonus = 0;
        multiComboFattore = null;
    }

    if (puntiBonus > 0) {
        descrizioneEffetto += ` (+${numEsterneUsate} pt Catena)`;
    }

    if (moltiplicatoreFlips > 1) {
        if (x3Attivo) {
            descrizioneEffetto += ' | Consumo <span class="notifica consumoX3">x3</span> usato';
        }
        if (x2Attivo) {
            descrizioneEffetto += ' | Consumo <span class="notifica consumoX2">x2</span> usato';
        }
    }

    let moltiplicatorePunteggio = 1;
    if (festaComboAttiva) {
        let valoreMoltiplicatore = null;
        if (valoreGrayTurno !== null && valoreGrayTurno >= 1) {
            valoreMoltiplicatore = valoreGrayTurno;
        }
        if (valoreMoltiplicatore === null && cella && cella.classList.contains('esterna') && cella.classList.contains('gray')) {
            const v = parseInt(cella.textContent, 10);
            if (!isNaN(v) && v >= 1) valoreMoltiplicatore = v;
        }
        if (valoreMoltiplicatore === null) {
            const primaGrigia = document.querySelector('td.esterna.gray:not(.vuota)');
            const v = primaGrigia ? parseInt(primaGrigia.textContent, 10) : NaN;
            valoreMoltiplicatore = (!isNaN(v) && v >= 1) ? v : 2;
        }
        moltiplicatorePunteggio = valoreMoltiplicatore;
        descrizioneEffetto += ` | Festa Combo ×<span class="notifica-punteggio">${moltiplicatorePunteggio}</span> pt`;
    }

    rossoArmatoProssimoTurno = false;
    blueArmatoProssimoTurno = false;
    grayArmatoProssimoTurno = false;
    valoreGrayArmato = null;

    if (cella && cella.classList.contains('esterna')) {
        if (!bloccatoRossa && cella.classList.contains('rossa')) {
            rossoArmatoProssimoTurno = true;
            descrizioneEffetto += ' | Consumo <span class="notifica consumoX3">x3</span> attivato';
        }
        if (!bloccatoBlue && cella.classList.contains('blue')) {
            blueArmatoProssimoTurno = true;
            descrizioneEffetto += ' | Consumo <span class="notifica consumoX2">x2</span> attivato';
        }
        if (!bloccatoGray && cella.classList.contains('gray')) {
            grayArmatoProssimoTurno = true;
            const v = parseInt(cella.textContent, 10);
            valoreGrayArmato = (!isNaN(v) && v >= 1) ? v : 2;
            descrizioneEffetto += ` | Festa Combo (×<span class="notifica festaCombo">${valoreGrayArmato}</span>) attivato`;
        }
    }

    return { flipsEffettivi, puntiBonus, moltiplicatorePunteggio, descrizioneEffetto };
}

function passaAlTurnoSuccessivo() {
    if (!inAttesaProssimo || partitaFinita) return;

    inAttesaProssimo = false;
    impostaAbilitazioneProssimo(false);
    aggiornaStatoUrgenzaTimer();

    rossoAttivoTurno = !bloccatoRossa && rossoArmatoProssimoTurno;
    blueAttivoTurno = !bloccatoBlue && blueArmatoProssimoTurno;
    grayAttivoTurno = !bloccatoGray && grayArmatoProssimoTurno;
    valoreGrayTurno = grayAttivoTurno ? valoreGrayArmato : null;

    rossoArmatoProssimoTurno = false;
    blueArmatoProssimoTurno = false;
    grayArmatoProssimoTurno = false;
    valoreGrayArmato = null;

    // Svuota le celle esterne usate solo quando si preme "Prossimo"
    document.querySelectorAll('td.esterna.selezionata').forEach(cella => {
        cella.textContent = '';
        cella.classList.add('vuota');
    });

    tutteLeCelle.forEach(c => c.classList.remove('selezionata'));
    ultimaCellaSelezionata = null;
    aggiornaBadgeEffetto(null);
    displaySomma.textContent = '0';
    aggiornaIndicatoreCentro(0, 0);

    const flipsRaggiunti = !usaObiettivoBianchi || bianchiUsatiTotali >= obiettivoBianchi;
    const punteggioRaggiunto = !usaObiettivoPunteggio || punteggio >= obiettivoPunteggio;
    const haObiettiviAttivi = usaObiettivoBianchi || usaObiettivoPunteggio;

    if (haObiettiviAttivi && flipsRaggiunti && punteggioRaggiunto) {
        partitaFinita = true;
        impostaAbilitazioneProssimo(false);
        aggiornaIndicatoreCentro(0, 0);
        aggiornaStatoUrgenzaTimer();
        rimuoviLampeggio();
        rossoAttivoTurno = false;
        blueAttivoTurno = false;
        grayAttivoTurno = false;
        valoreGrayTurno = null;
        aggiornaBadgeEffetto(null);
        const infoFlips = usaObiettivoBianchi
            ? `${bianchiUsatiTotali}/${obiettivoBianchi} flips`
            : `${bianchiUsatiTotali} flips`;
        const infoPunti = usaObiettivoPunteggio
            ? `${punteggio}/${obiettivoPunteggio} punti`
            : `${punteggio} punti`;
        mostraNotifica(`HAI VINTO! Hai totalizzato ${infoFlips} e ${infoPunti} al turno ${turno}!`, 'successo');
        salvaStatoPartita();
        return;
    }

    if (!turniInfiniti && usaMaxTurni && turno >= maxTurni) {
        partitaFinita = true;
        impostaAbilitazioneProssimo(false);
        aggiornaIndicatoreCentro(0, 0);
        aggiornaStatoUrgenzaTimer();
        rimuoviLampeggio();
        rossoAttivoTurno = false;
        blueAttivoTurno = false;
        grayAttivoTurno = false;
        valoreGrayTurno = null;
        aggiornaBadgeEffetto(null);
        const infoFlips = usaObiettivoBianchi
            ? `${bianchiUsatiTotali}/${obiettivoBianchi}`
            : `${bianchiUsatiTotali}`;
        const infoPunti = usaObiettivoPunteggio
            ? `${punteggio}/${obiettivoPunteggio}`
            : `${punteggio}`;
        mostraNotifica(`GAME OVER! Flips: ${infoFlips} | Punteggio: ${infoPunti}`, 'errore');
        salvaStatoPartita();
        return;
    }

    turno++;
    aggiornaUI();
    generaNuovoSeme(false);

    if (numeriFissi) {
        ripopolaCelleBianche();
        aggiornaCellaLampeggianteTurno();
        mostraNotifica(`Turno ${turno}: Numeri caselle fissi ripristinati!`, 'successo');
    } else if (turno >= 3) {
        const ripristinate = ripristinaCelleEsterneCasuali();
        aggiornaCellaLampeggianteTurno();
        if (ripristinate > 0) {
            const labelCaselle = ripristinate === 1 ? 'casella esterna ripristinata' : 'caselle esterne ripristinate';
            mostraNotifica(`Turno ${turno}: ${ripristinate} ${labelCaselle}!`, 'successo');
        } else {
            mostraNotifica(`Turno ${turno}: Trova un multiplo di ${seme}`);
        }
    } else {
        aggiornaCellaLampeggianteTurno();
        mostraNotifica(`Turno ${turno}: Trova un multiplo di ${seme}`);
    }

    salvaStatoPartita();
    avviaTimerTurno();
}

function ripopolaCelleBianche() {
    ripristinaNumeriFissiCompleti();
}

function calcolaEControlla() {
    if (partitaFinita) return;

    const selezionate = document.querySelectorAll('td.selezionata');
    const centraliSelezionate = document.querySelectorAll('td.centrale.selezionata');
    const esterneSelezionate = document.querySelectorAll('td.esterna.selezionata');

    let somma = 0;
    selezionate.forEach(cella => {
        somma += parseInt(cella.textContent, 10);
    });

    displaySomma.textContent = somma;
    aggiornaIndicatoreCentro(somma, centraliSelezionate.length);
    aggiornaMultipli(somma);

    if (centraliSelezionate.length >= 1 && somma > 0 && somma % seme === 0) {
        inAttesaProssimo = true;
        impostaAbilitazioneProssimo(true);
        fermaTimer();
        aggiornaStatoUrgenzaTimer();

        const numeroLampeggiantiPrese = (ultimaCellaSelezionata && celleLampeggianti.includes(ultimaCellaSelezionata))
            ? 1
            : 0;
        rimuoviLampeggio();

        const numEsterneUsate = esterneSelezionate.length;
        const { flipsEffettivi, puntiBonus, moltiplicatorePunteggio, descrizioneEffetto } = applicaEffettoColore(
            ultimaCellaSelezionata,
            numEsterneUsate,
            somma
        );

        rossoAttivoTurno = false;
        blueAttivoTurno = false;
        grayAttivoTurno = false;
        valoreGrayTurno = null;

        const bonusLampeggioPunti = numeroLampeggiantiPrese * 100;
        const bonusLampeggioFlips = numeroLampeggiantiPrese;
        const bonusTempoSfida = (numeroLampeggiantiPrese > 0 && modalitaSfida && timerAttivo)
            ? numeroLampeggiantiPrese * 10
            : 0;

        if (bonusTempoSfida > 0) {
            tempoRimasto += bonusTempoSfida;
            if (displayTimer) {
                displayTimer.textContent = tempoRimasto;
            }
            aggiornaStatoUrgenzaTimer();
        }

        const flipsGuadagnatiTurno = flipsEffettivi + bonusLampeggioFlips;
        const puntiBaseTurno = numEsterneUsate;
        const puntiTurno = (puntiBaseTurno + puntiBonus) * moltiplicatorePunteggio + bonusLampeggioPunti;
        punteggio += puntiTurno;
        bianchiUsatiTotali += flipsGuadagnatiTurno;

        const testoFlipsOttenuti = numEsterneUsate > 0
            ? ` | +${flipsGuadagnatiTurno} flips ottenuti`
            : '';

        const testoLampeggio = numeroLampeggiantiPrese > 0
            ? ` | Bonus Cella: +${bonusLampeggioPunti} punti, +${bonusLampeggioFlips} flip,${bonusTempoSfida > 0 ? ` +${bonusTempoSfida}sec` : ''}`
            : '';

        ultimaQuantitaEsterna = numEsterneUsate;
        ultimaSommaCentro = somma;

        aggiornaUI();
        aggiornaBadgeEffetto(null);
        mostraNotifica(
            `Centro! (${somma} è multiplo di ${seme})${descrizioneEffetto}${testoLampeggio}${testoFlipsOttenuti} — Premi "Prossimo"`,
            'successo'
        );
        salvaStatoPartita();
        return;
    }

    const celleDisponibili = document.querySelectorAll('#griglia td:not(.vuota)');
    if (celleDisponibili.length > 0 && selezionate.length === celleDisponibili.length) {
        fermaTimer();
        partitaFinita = true;
        aggiornaIndicatoreCentro(0, 0);
        aggiornaStatoUrgenzaTimer();
        rimuoviLampeggio();
        impostaAbilitazioneProssimo(false);
        mostraNotifica('Fuori', 'errore');
        salvaStatoPartita();
        return;
    }

    salvaStatoPartita();
}

tutteLeCelle.forEach(cella => {
    cella.addEventListener('click', () => {
        if (partitaFinita || inAttesaProssimo) return;
        if (cella.classList.contains('vuota')) return;

        if (cella.classList.contains('selezionata')) {
            mostraNotifica('Casella già selezionata in questo turno!', 'errore');
            salvaStatoPartita();
            return;
        }

        const centraliAttive = document.querySelectorAll('td.centrale.selezionata').length;
        if (cella.classList.contains('esterna') && centraliAttive === 0) {
            mostraNotifica('Devi prima selezionare almeno un numero arancione!', 'errore');
            salvaStatoPartita();
            return;
        }

        cella.classList.add('selezionata');
        ultimaCellaSelezionata = cella;
        aggiornaBadgeEffetto(ultimaCellaSelezionata);
        mostraNotifica('');

        calcolaEControlla();
    });
});

if (btnProssimo) {
    btnProssimo.addEventListener('click', () => {
        if (partitaFinita || btnProssimo.disabled) return;
        passaAlTurnoSuccessivo();
    });
}

btnReset.addEventListener('click', iniziaPartita);

btnMenu.addEventListener('click', () => {
    fermaTimer();
    cancellaStatoPartita();
    try {
        sessionStorage.setItem(KEY_PASSAGGIO_INDEX, '1');
        if (debugAttivo) {
            sessionStorage.setItem(KEY_DEBUG_SBLOCCATO, '1');
        }
        sessionStorage.removeItem(KEY_AVVIO_GIOCO);
        sessionStorage.removeItem(KEY_CONFIG_PARTITA);
    } catch (e) {}
    window.location.href = debugAttivo ? 'debug.html' : 'index.html';
});

if (!ripristinaStatoPartita()) {
    iniziaPartita();
}