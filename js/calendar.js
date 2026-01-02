/**
 * Mars Calendar - Gestione festività e generazione calendario
 */

// Festività marziane
const MARS_HOLIDAYS = [
    {
        sol: 1,
        month: 0, // Sagittarius
        name: 'Capodanno marziano',
        description: 'Celebrazione del nuovo anno marziano, in coincidenza con l\'equinozio di primavera dell\'emisfero nord.',
        icon: '🎆',
        type: 'major'
    },
    {
        sol: 14,
        month: 1, // Dhanus
        name: 'Giorno del pioniere',
        description: 'In onore dei primi esploratori e coloni che hanno reso possibile la vita su Marte.',
        icon: '🚀',
        type: 'major'
    },
    {
        sol: 1,
        month: 6, // Pisces
        name: 'Solstizio d\'estate',
        description: 'Il giorno più lungo dell\'anno nell\'emisfero nord. Festival della luce e dell\'energia solare.',
        icon: '☀️',
        type: 'seasonal'
    },
    {
        sol: 28,
        month: 13, // Mithuna
        name: 'Festival dell\'acqua',
        description: 'Commemorazione della scoperta dei depositi di ghiaccio ai poli marziani.',
        icon: '💧',
        type: 'major'
    },
    {
        sol: 1,
        month: 12, // Gemini
        name: 'Equinozio d\'autunno',
        description: 'Giorno in cui luce e buio si equivalgono. Celebrazione dell\'equilibrio.',
        icon: '🍂',
        type: 'seasonal'
    },
    {
        sol: 15,
        month: 19, // Kanya
        name: 'Giorno dell\'unità marziana',
        description: 'Festa dell\'unità tra tutte le colonie marziane. Celebrazione della cooperazione interplanetaria.',
        icon: '🤝',
        type: 'major'
    },
    {
        sol: 1,
        month: 18, // Virgo
        name: 'Solstizio d\'inverno',
        description: 'La notte più lunga dell\'anno. Tradizionalmente si accendono luci per simboleggiare la speranza.',
        icon: '❄️',
        type: 'seasonal'
    },
    {
        sol: 27,
        month: 23, // Vrishchika (o 28 negli anni bisestili)
        name: 'Vigilia del nuovo anno',
        description: 'L\'ultimo giorno dell\'anno marziano. Riflessione e preparazione per il nuovo ciclo.',
        icon: '✨',
        type: 'major'
    }
];

/**
 * Verifica se un sol specifico è festivo
 */
function isHoliday(sol, monthIndex, year) {
    return MARS_HOLIDAYS.find(h => {
        if (h.month !== monthIndex) return false;

        // Caso speciale per la vigilia di capodanno (ultimo giorno dell'anno)
        if (h.month === 23 && h.sol === 27) {
            const lastSol = MarsTime.isMarsLeapYear(year) ? 28 : 27;
            return sol === lastSol;
        }

        return h.sol === sol;
    });
}

/**
 * Ottiene tutte le festività di un mese
 */
function getHolidaysInMonth(monthIndex, year) {
    return MARS_HOLIDAYS.filter(h => {
        if (h.month !== monthIndex) return false;

        // Caso speciale per la vigilia
        if (h.month === 23 && h.sol === 27) {
            return true; // Mostra sempre, ma il sol corretto verrà calcolato
        }

        return true;
    }).map(h => {
        // Aggiusta il sol per la vigilia negli anni bisestili
        if (h.month === 23 && h.sol === 27 && MarsTime.isMarsLeapYear(year)) {
            return { ...h, sol: 28 };
        }
        return h;
    });
}

/**
 * Genera la griglia del calendario per un mese
 */
function generateMonthGrid(year, monthIndex) {
    const solsInMonth = MarsTime.getSolsInMonth(monthIndex, year);
    const monthName = MarsTime.MARS_MONTHS[monthIndex].name;
    const holidays = getHolidaysInMonth(monthIndex, year);

    const days = [];
    for (let sol = 1; sol <= solsInMonth; sol++) {
        const holiday = holidays.find(h => h.sol === sol);
        days.push({
            sol: sol,
            holiday: holiday || null,
            isHoliday: !!holiday
        });
    }

    return {
        monthIndex: monthIndex,
        monthName: monthName,
        year: year,
        solsInMonth: solsInMonth,
        days: days,
        season: MarsTime.MARS_SEASONS[Math.floor(monthIndex / 6)]
    };
}

/**
 * Genera il calendario completo per un anno
 */
function generateYearCalendar(year) {
    const months = [];
    for (let i = 0; i < 24; i++) {
        months.push(generateMonthGrid(year, i));
    }
    return {
        year: year,
        isLeapYear: MarsTime.isMarsLeapYear(year),
        totalSols: MarsTime.getSolsInYear(year),
        months: months
    };
}

// Export
window.MarsCalendar = {
    MARS_HOLIDAYS,
    isHoliday,
    getHolidaysInMonth,
    generateMonthGrid,
    generateYearCalendar
};
