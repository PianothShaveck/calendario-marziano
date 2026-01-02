/**
 * Mars Time Calculator
 * Conversione tempo terrestre → tempo marziano (MTC - Mars Coordinated Time)
 * Basato sul calendario Darian
 */

// Costanti fondamentali (Fonte: Allison & McEwen 2000, NASA GISS)
const EARTH_SECONDS_PER_SOL = 88775.244147; // Durata precisa del Sol (giorno solare medio) in secondi SI
const SOLS_PER_MARS_YEAR = 668.59216;       // Anno tropico medio in sol (per sincronizzazione stagionale)
const MARS_EPOCH_JD = 2405522.0;            // Julian Date dell'epoca marziana (29 Dec 1873 12:00 UTC)

// Nomi dei mesi marziani (calendario Darian con 24 mesi)
const MARS_MONTHS = [
    // Primavera (mesi 1-6)
    { name: 'Sagittarius', sols: 28 },
    { name: 'Dhanus', sols: 28 },
    { name: 'Capricornus', sols: 28 },
    { name: 'Makara', sols: 28 },
    { name: 'Aquarius', sols: 28 },
    { name: 'Kumbha', sols: 27 }, // Ultimo del trimestre
    // Estate (mesi 7-12)
    { name: 'Pisces', sols: 28 },
    { name: 'Mina', sols: 28 },
    { name: 'Aries', sols: 28 },
    { name: 'Mesha', sols: 28 },
    { name: 'Taurus', sols: 28 },
    { name: 'Rishabha', sols: 27 }, // Ultimo del trimestre
    // Autunno (mesi 13-18)
    { name: 'Gemini', sols: 28 },
    { name: 'Mithuna', sols: 28 },
    { name: 'Cancer', sols: 28 },
    { name: 'Karka', sols: 28 },
    { name: 'Leo', sols: 28 },
    { name: 'Simha', sols: 27 }, // Ultimo del trimestre
    // Inverno (mesi 19-24)
    { name: 'Virgo', sols: 28 },
    { name: 'Kanya', sols: 28 },
    { name: 'Libra', sols: 28 },
    { name: 'Tula', sols: 28 },
    { name: 'Scorpius', sols: 28 },
    { name: 'Vrishchika', sols: 28 } // 28 negli anni bisestili, altrimenti 27
];

// Stagioni marziane
const MARS_SEASONS = [
    { name: 'Primavera', icon: '🌱', months: [0, 1, 2, 3, 4, 5] },
    { name: 'Estate', icon: '☀️', months: [6, 7, 8, 9, 10, 11] },
    { name: 'Autunno', icon: '🍂', months: [12, 13, 14, 15, 16, 17] },
    { name: 'Inverno', icon: '❄️', months: [18, 19, 20, 21, 22, 23] }
];

// Giorni della settimana marziana (7 giorni, nomi dal calendario Darian)
// I nomi derivano dal latino (Sol, Luna, Marte, Mercurio, Giove, Venere, Saturno)
const MARS_WEEK_DAYS = [
    { name: 'Sol Solis', short: 'Sol', meaning: 'Giorno del Sole' },
    { name: 'Sol Lunae', short: 'Lun', meaning: 'Giorno della Luna' },
    { name: 'Sol Martis', short: 'Mar', meaning: 'Giorno di Marte' },
    { name: 'Sol Mercurii', short: 'Mer', meaning: 'Giorno di Mercurio' },
    { name: 'Sol Iovis', short: 'Gio', meaning: 'Giorno di Giove' },
    { name: 'Sol Veneris', short: 'Ven', meaning: 'Giorno di Venere' },
    { name: 'Sol Saturni', short: 'Sab', meaning: 'Giorno di Saturno' }
];

/**
 * Converte una data JavaScript in Julian Date
 */
function dateToJulianDate(date) {
    return (date.getTime() / 86400000) + 2440587.5;
}

/**
 * Verifica se un anno marziano è bisestile (regole Darian complete, Gangale 2006)
 * 
 * Regole di intercalazione:
 * - Gli anni dispari sono bisestili (669 sol)
 * - Gli anni pari sono comuni (668 sol)
 * - Eccezione: gli anni divisibili per 10 sono comuni
 * - Eccezione all'eccezione: gli anni divisibili per 100 sono bisestili
 * - Eccezione finale: gli anni divisibili per 1000 sono comuni
 * 
 * Questo ciclo produce una lunghezza media dell'anno di ~668.591 sol,
 * estremamente vicino al valore astronomico dell'equinozio vernale.
 */
function isMarsLeapYear(year) {
    // Gli anni dispari sono sempre bisestili
    if (year % 2 !== 0) return true;

    // Gli anni pari: applica le eccezioni
    if (year % 1000 === 0) return false;  // Divisibili per 1000 → comuni
    if (year % 100 === 0) return true;    // Divisibili per 100 → bisestili
    if (year % 10 === 0) return false;    // Divisibili per 10 → comuni

    // Tutti gli altri anni pari sono comuni
    return false;
}

/**
 * Calcola il numero totale di sol in un anno marziano
 */
function getSolsInYear(year) {
    return isMarsLeapYear(year) ? 669 : 668;
}

/**
 * Calcola il numero di sol in un mese specifico
 */
function getSolsInMonth(monthIndex, year) {
    // Ultimo mese (Vrishchika) ha 28 sol negli anni bisestili, 27 altrimenti
    if (monthIndex === 23) {
        return isMarsLeapYear(year) ? 28 : 27;
    }
    return MARS_MONTHS[monthIndex].sols;
}

/**
 * Converte tempo terrestre in tempo marziano completo
 */
function earthToMarsTime(earthDate = new Date()) {
    // Calcola Julian Date
    const jd = dateToJulianDate(earthDate);

    // Calcola sol totali dall'epoca
    const solsSinceEpoch = (jd - MARS_EPOCH_JD) * 86400 / EARTH_SECONDS_PER_SOL;

    // Calcola anno marziano
    let year = Math.floor(solsSinceEpoch / SOLS_PER_MARS_YEAR);

    // Calcola sol dell'anno corrente
    let solOfYear = solsSinceEpoch - (year * SOLS_PER_MARS_YEAR);

    // Aggiusta se necessario
    while (solOfYear < 0) {
        year--;
        solOfYear += getSolsInYear(year);
    }
    while (solOfYear >= getSolsInYear(year)) {
        solOfYear -= getSolsInYear(year);
        year++;
    }

    // Calcola mese e sol del mese
    let month = 0;
    let solOfMonth = solOfYear;

    for (let i = 0; i < 24; i++) {
        const solsInThisMonth = getSolsInMonth(i, year);
        if (solOfMonth < solsInThisMonth) {
            month = i;
            break;
        }
        solOfMonth -= solsInThisMonth;
        if (i === 23) month = 23; // Sicurezza
    }

    // Estrai la parte frazionaria per l'ora
    const solFraction = solOfMonth - Math.floor(solOfMonth);
    solOfMonth = Math.floor(solOfMonth) + 1; // Sol inizia da 1

    // Converti frazione di sol in ore:minuti:secondi marziani
    // Un sol marziano ha 24 ore marziane (leggermente più lunghe di quelle terrestri)
    const totalMarsSeconds = solFraction * 24 * 60 * 60;
    const hours = Math.floor(totalMarsSeconds / 3600);
    const minutes = Math.floor((totalMarsSeconds % 3600) / 60);
    const seconds = Math.floor(totalMarsSeconds % 60);

    // Determina la stagione
    const seasonIndex = Math.floor(month / 6);

    return {
        year: year,
        month: month,
        monthName: MARS_MONTHS[month].name,
        sol: solOfMonth,
        solOfYear: Math.floor(solOfYear) + 1,
        hours: hours,
        minutes: minutes,
        seconds: seconds,
        season: MARS_SEASONS[seasonIndex],
        isLeapYear: isMarsLeapYear(year),
        totalSolsInYear: getSolsInYear(year)
    };
}

/**
 * Formatta l'ora marziana in stringa leggibile
 */
function formatMarsTime(marsTime) {
    const pad = (n) => n.toString().padStart(2, '0');
    return `${pad(marsTime.hours)}:${pad(marsTime.minutes)}:${pad(marsTime.seconds)}`;
}

/**
 * Formatta la data marziana completa
 */
function formatMarsDate(marsTime) {
    return `Sol ${marsTime.sol} ${marsTime.monthName}, Anno ${marsTime.year}`;
}

/**
 * Ottiene il tempo marziano corrente
 */
function getCurrentMarsTime() {
    return earthToMarsTime(new Date());
}

/**
 * Calcola il sol totale dall'inizio dell'anno marziano 0
 * Usato per calcolare il giorno della settimana
 */
function getTotalSolsSinceEpochForDate(year, monthIndex, sol) {
    // Calcola sol totali degli anni precedenti (Ottimizzato O(1))
    // 668 sol per anno comune + 1 per ogni anno bisestile passato
    const commonSols = 668;

    // Calcolo anni bisestili passati (da 0 a year-1)
    // Regole:
    // 1. Dispari sono bisestili (+ floor(year/2))
    // 2. Multipli di 100 sono bisestili (invece di comuni come i pari normali)
    // 3. Multipli di 1000 sono comuni (eccezione ai 100)

    // Contiamo quante volte occorrono le eccezioni nel range [0, year-1]
    // Nota: L'anno 0 è comune (divisibile per 1000).
    const prevYears = year > 0 ? year - 1 : 0;

    // Anni bisestili "base" (anni dispari)
    const oddLeaps = Math.floor(year / 2);

    // Anni bisestili "extra" (anni divisibili per 100 ma non per 1000)
    // Questi sono anni pari che sarebbero comuni ma diventano bisestili
    // Escludiamo 0 dal conteggio dei multipli positivi
    const hundreds = year > 0 ? Math.floor(prevYears / 100) : 0;
    const thousands = year > 0 ? Math.floor(prevYears / 1000) : 0;
    const exceptionalLeaps = hundreds - thousands;

    const totalSolsYears = (year * commonSols) + oddLeaps + exceptionalLeaps;

    // Sol dei mesi precedenti nell'anno corrente
    let totalSolsMonths = 0;
    for (let m = 0; m < monthIndex; m++) {
        totalSolsMonths += getSolsInMonth(m, year);
    }

    // Aggiungi il sol corrente (1-indexed, quindi -1)
    return totalSolsYears + totalSolsMonths + (sol - 1);
}

/**
 * Calcola il giorno della settimana (0-6) per un sol specifico
 * Assumiamo che Sol 1 del mese 0 dell'anno 0 sia Sol Solis (giorno 0)
 */
function getWeekdayForSol(year, monthIndex, sol) {
    const totalSols = getTotalSolsSinceEpochForDate(year, monthIndex, sol);
    return totalSols % 7;
}

/**
 * Calcola a quale giorno della settimana inizia un dato mese
 */
function getFirstWeekdayOfMonth(year, monthIndex) {
    return getWeekdayForSol(year, monthIndex, 1);
}

/**
 * Converte Julian Date in data JavaScript
 */
function julianDateToDate(jd) {
    return new Date((jd - 2440587.5) * 86400000);
}

/**
 * Converte tempo marziano in tempo terrestre
 * @param {number} year - Anno marziano
 * @param {number} monthIndex - Indice del mese (0-23)
 * @param {number} sol - Sol del mese (1-28)
 * @param {number} hours - Ore marziane (0-23)
 * @param {number} minutes - Minuti marziani (0-59)
 * @param {number} seconds - Secondi marziani (0-59)
 * @returns {Date} Data terrestre corrispondente
 */
function marsToEarthTime(year, monthIndex, sol, hours = 0, minutes = 0, seconds = 0) {
    // Calcola sol totali dall'epoca marziana fino all'inizio di questo giorno
    let totalSols = getTotalSolsSinceEpochForDate(year, monthIndex, sol);

    // Aggiungi frazione del sol per l'orario
    const solFraction = (hours * 3600 + minutes * 60 + seconds) / (24 * 3600);
    totalSols += solFraction;

    // Converti sol totali in Julian Date
    const jd = MARS_EPOCH_JD + (totalSols * EARTH_SECONDS_PER_SOL / 86400);

    // Converti Julian Date in data JavaScript
    return julianDateToDate(jd);
}

/**
 * Valida una data marziana
 */
function isValidMarsDate(year, monthIndex, sol) {
    if (monthIndex < 0 || monthIndex > 23) return false;
    if (sol < 1) return false;
    const maxSol = getSolsInMonth(monthIndex, year);
    if (sol > maxSol) return false;
    return true;
}

// Export per uso in altri moduli
window.MarsTime = {
    MARS_MONTHS,
    MARS_SEASONS,
    MARS_WEEK_DAYS,
    EARTH_SECONDS_PER_SOL,
    earthToMarsTime,
    marsToEarthTime,
    formatMarsTime,
    formatMarsDate,
    getCurrentMarsTime,
    isMarsLeapYear,
    getSolsInYear,
    getSolsInMonth,
    getWeekdayForSol,
    getFirstWeekdayOfMonth,
    isValidMarsDate
};
