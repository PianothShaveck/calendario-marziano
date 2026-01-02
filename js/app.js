/**
 * Mars Calendar App - Logica principale dell'interfaccia
 */

// Stato dell'applicazione
const AppState = {
    currentTab: 'today',
    currentMarsTime: null,
    displayYear: null,
    timerInterval: null
};

/**
 * Inizializza l'applicazione
 */
function initApp() {
    // Imposta l'anno corrente
    AppState.currentMarsTime = MarsTime.getCurrentMarsTime();
    AppState.displayYear = AppState.currentMarsTime.year;

    // Setup navigazione tabs
    setupTabs();

    // Avvia il timer
    startTimer();

    // Mostra la tab iniziale
    showTab('today');

    console.log('🔴 Calendario marziano inizializzato');
}

/**
 * Configura la navigazione a tabs
 */
function setupTabs() {
    const tabs = document.querySelectorAll('[data-tab]');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            showTab(tabName);
        });
    });
}

/**
 * Mostra una specifica tab
 */
function showTab(tabName) {
    AppState.currentTab = tabName;

    // Aggiorna stili tabs
    document.querySelectorAll('[data-tab]').forEach(tab => {
        const isActive = tab.dataset.tab === tabName;
        tab.classList.toggle('tab-active', isActive);
        tab.classList.toggle('text-orange-400', isActive);
        tab.classList.toggle('border-orange-500', isActive);
        tab.classList.toggle('text-gray-400', !isActive);
        tab.classList.toggle('border-transparent', !isActive);
    });

    // Nascondi tutte le sezioni
    document.querySelectorAll('[data-section]').forEach(section => {
        section.classList.add('hidden');
    });

    // Mostra la sezione corretta
    const section = document.querySelector(`[data-section="${tabName}"]`);
    if (section) {
        section.classList.remove('hidden');

        // Render contenuto specifico
        switch (tabName) {
            case 'today':
                renderTodaySection();
                break;
            case 'calendar':
                renderCalendarSection();
                break;
            case 'converter':
                initConverterSection();
                break;
            case 'holidays':
                renderHolidaysSection();
                break;
            case 'info':
                // Info è statico, nessun render necessario
                break;
        }
    }
}

/**
 * Avvia il timer che aggiorna ogni secondo
 */
function startTimer() {
    updateTimer();
    AppState.timerInterval = setInterval(updateTimer, 1000);
}

/**
 * Aggiorna il display del tempo
 */
function updateTimer() {
    AppState.currentMarsTime = MarsTime.getCurrentMarsTime();

    // Aggiorna elementi del timer nella pagina
    const timeEl = document.getElementById('mars-time');
    const dateEl = document.getElementById('mars-date');
    const yearEl = document.getElementById('mars-year');
    const seasonEl = document.getElementById('mars-season');

    if (timeEl) {
        timeEl.textContent = MarsTime.formatMarsTime(AppState.currentMarsTime);
    }
    if (dateEl) {
        dateEl.textContent = `Sol ${AppState.currentMarsTime.sol} ${AppState.currentMarsTime.monthName}`;
    }
    if (yearEl) {
        yearEl.textContent = `Anno marziano ${AppState.currentMarsTime.year}`;
    }
    if (seasonEl) {
        const season = AppState.currentMarsTime.season;
        seasonEl.innerHTML = `${season.icon} ${season.name}`;
    }
}

/**
 * Render della sezione "Oggi"
 */
function renderTodaySection() {
    const mt = AppState.currentMarsTime;
    const container = document.getElementById('today-content');
    if (!container) return;

    // Verifica se oggi è festivo
    const holiday = MarsCalendar.isHoliday(mt.sol, mt.month, mt.year);

    let holidayHTML = '';
    if (holiday) {
        holidayHTML = `
            <div class="mt-8 p-6 bg-gradient-to-r from-orange-900/50 to-red-900/50 rounded-2xl border border-orange-500/30">
                <div class="text-4xl mb-2">${holiday.icon}</div>
                <h3 class="text-xl font-semibold text-orange-300">${holiday.name}</h3>
                <p class="text-gray-300 mt-2">${holiday.description}</p>
            </div>
        `;
    }

    container.innerHTML = `
        <div class="text-center">
            <!-- Orologio principale -->
            <div class="mb-8">
                <div class="inline-block px-4 py-2 bg-orange-900/30 rounded-full text-orange-400 text-sm mb-4">
                    ${mt.season.icon} ${mt.season.name} • Fuso orario di Olympia (MTC)
                </div>
                <div id="mars-time" class="text-7xl md:text-9xl font-mono font-bold bg-gradient-to-r from-orange-400 via-red-400 to-orange-500 bg-clip-text text-transparent">
                    ${MarsTime.formatMarsTime(mt)}
                </div>
            </div>
            
            <!-- Data -->
            <div class="mb-8">
                <div id="mars-date" class="text-3xl md:text-4xl font-semibold text-white">
                    Sol ${mt.sol} ${mt.monthName}
                </div>
                <div id="mars-year" class="text-xl text-gray-400 mt-2">
                    Anno marziano ${mt.year}
                </div>
            </div>
            
            <!-- Info boxes -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
                <div class="bg-gray-800/50 backdrop-blur rounded-xl p-4 border border-gray-700/50">
                    <div class="text-gray-400 text-sm">Sol dell'anno</div>
                    <div class="text-2xl font-bold text-white">${mt.solOfYear}</div>
                    <div class="text-xs text-gray-500">di ${mt.totalSolsInYear}</div>
                </div>
                <div class="bg-gray-800/50 backdrop-blur rounded-xl p-4 border border-gray-700/50">
                    <div class="text-gray-400 text-sm">Mese</div>
                    <div class="text-2xl font-bold text-white">${mt.month + 1}</div>
                    <div class="text-xs text-gray-500">di 24</div>
                </div>
                <div class="bg-gray-800/50 backdrop-blur rounded-xl p-4 border border-gray-700/50">
                    <div class="text-gray-400 text-sm">Stagione</div>
                    <div class="text-2xl font-bold text-white">${mt.season.icon}</div>
                    <div class="text-xs text-gray-500">${mt.season.name}</div>
                </div>
                <div class="bg-gray-800/50 backdrop-blur rounded-xl p-4 border border-gray-700/50">
                    <div class="text-gray-400 text-sm">Anno bisestile</div>
                    <div class="text-2xl font-bold text-white">${mt.isLeapYear ? 'Sì' : 'No'}</div>
                    <div class="text-xs text-gray-500">${mt.isLeapYear ? '669 sol' : '668 sol'}</div>
                </div>
            </div>
            
            ${holidayHTML}
        </div>
    `;
}

/**
 * Render della sezione calendario
 */
function renderCalendarSection() {
    const container = document.getElementById('calendar-content');
    if (!container) return;

    const year = AppState.displayYear;
    const calendar = MarsCalendar.generateYearCalendar(year);
    const currentMt = AppState.currentMarsTime;

    // Header con navigazione anno
    let html = `
        <div class="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h2 class="text-2xl md:text-3xl font-bold text-white">
                Anno marziano ${year}
                ${calendar.isLeapYear ? '<span class="text-sm text-orange-400 ml-2">(bisestile)</span>' : ''}
            </h2>
            <div class="flex items-center gap-4">
                <button onclick="changeYear(-1)" class="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors">
                    ← Anno precedente
                </button>
                <button onclick="goToCurrentYear()" class="px-4 py-2 bg-orange-600 hover:bg-orange-500 rounded-lg transition-colors">
                    Oggi
                </button>
                <button onclick="changeYear(1)" class="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors">
                    Anno successivo →
                </button>
            </div>
        </div>
    `;

    // Griglia mesi per stagione
    MarsTime.MARS_SEASONS.forEach((season, seasonIndex) => {
        html += `
            <div class="mb-10">
                <h3 class="text-xl font-semibold mb-4 flex items-center gap-2 text-gray-200">
                    <span class="text-2xl">${season.icon}</span>
                    ${season.name}
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        `;

        season.months.forEach(monthIndex => {
            const month = calendar.months[monthIndex];
            html += renderMonthCard(month, currentMt, year);
        });

        html += `
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Render di un singolo mese
 */
function renderMonthCard(month, currentMt, displayYear) {
    const isCurrentMonth = currentMt.year === displayYear && currentMt.month === month.monthIndex;

    // Calcola il giorno della settimana del primo sol del mese
    const firstDayOffset = MarsTime.getFirstWeekdayOfMonth(displayYear, month.monthIndex);

    let html = `
        <div class="bg-gray-800/60 backdrop-blur rounded-xl p-4 border ${isCurrentMonth ? 'border-orange-500/50 ring-2 ring-orange-500/20' : 'border-gray-700/50'}">
            <div class="flex justify-between items-center mb-3">
                <h4 class="font-semibold text-lg ${isCurrentMonth ? 'text-orange-400' : 'text-white'}">
                    ${month.monthName}
                </h4>
                <span class="text-xs text-gray-500">${month.solsInMonth} sol</span>
            </div>
            <div class="grid grid-cols-7 gap-1 text-center text-xs">
    `;

    // Header con nomi dei giorni della settimana
    MarsTime.MARS_WEEK_DAYS.forEach(day => {
        html += `<div class="text-gray-500 py-1 font-medium" title="${day.name} - ${day.meaning}">${day.short}</div>`;
    });

    // Celle vuote per l'offset (allineamento del primo giorno)
    for (let i = 0; i < firstDayOffset; i++) {
        html += `<div class="py-1.5"></div>`;
    }

    // Giorni del mese
    month.days.forEach(day => {
        const isToday = isCurrentMonth && day.sol === currentMt.sol;
        const isHoliday = day.isHoliday;

        // Calcola il giorno della settimana per questo sol
        const weekday = MarsTime.getWeekdayForSol(displayYear, month.monthIndex, day.sol);
        const weekdayName = MarsTime.MARS_WEEK_DAYS[weekday].name;

        let classes = 'py-1.5 rounded transition-colors cursor-default ';
        if (isToday) {
            classes += 'bg-orange-500 text-white font-bold';
        } else if (isHoliday) {
            classes += 'bg-red-900/50 text-red-300';
        } else {
            classes += 'text-gray-300 hover:bg-gray-700/50';
        }

        const title = isHoliday
            ? `${weekdayName} - ${day.holiday.name}`
            : weekdayName;

        html += `<div class="${classes}" title="${title}">${day.sol}</div>`;
    });

    html += `
            </div>
        </div>
    `;

    return html;
}

/**
 * Render sezione festività
 */
function renderHolidaysSection() {
    const container = document.getElementById('holidays-content');
    if (!container) return;

    const currentMt = AppState.currentMarsTime;

    let html = `
        <h2 class="text-2xl md:text-3xl font-bold text-white mb-8">Festività marziane</h2>
        <div class="grid gap-4">
    `;

    MarsCalendar.MARS_HOLIDAYS.forEach(holiday => {
        const monthName = MarsTime.MARS_MONTHS[holiday.month].name;
        const isMajor = holiday.type === 'major';
        const isToday = currentMt.month === holiday.month && currentMt.sol === holiday.sol;

        html += `
            <div class="bg-gray-800/60 backdrop-blur rounded-xl p-6 border ${isToday ? 'border-orange-500 ring-2 ring-orange-500/30' : 'border-gray-700/50'} ${isMajor ? 'bg-gradient-to-r from-gray-800/60 to-orange-900/20' : ''}">
                <div class="flex items-start gap-4">
                    <div class="text-4xl">${holiday.icon}</div>
                    <div class="flex-1">
                        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                            <h3 class="text-xl font-semibold ${isToday ? 'text-orange-400' : 'text-white'}">
                                ${holiday.name}
                                ${isToday ? '<span class="text-sm bg-orange-500 text-white px-2 py-0.5 rounded ml-2">Oggi!</span>' : ''}
                            </h3>
                            <div class="text-sm text-gray-400">
                                Sol ${holiday.sol} ${monthName}
                            </div>
                        </div>
                        <p class="text-gray-300 mt-2">${holiday.description}</p>
                        ${isMajor ? '<span class="inline-block mt-2 text-xs bg-orange-900/50 text-orange-300 px-2 py-1 rounded">Festività maggiore</span>' : '<span class="inline-block mt-2 text-xs bg-blue-900/50 text-blue-300 px-2 py-1 rounded">Evento stagionale</span>'}
                    </div>
                </div>
            </div>
        `;
    });

    html += '</div>';
    container.innerHTML = html;
}

/**
 * Cambia l'anno visualizzato nel calendario
 */
function changeYear(delta) {
    AppState.displayYear += delta;
    renderCalendarSection();
}

/**
 * Torna all'anno corrente
 */
function goToCurrentYear() {
    AppState.displayYear = AppState.currentMarsTime.year;
    renderCalendarSection();
}

/**
 * Inizializza la sezione convertitore
 */
function initConverterSection() {
    const monthSelect = document.getElementById('mars-month-input');
    if (monthSelect && monthSelect.options.length === 0) {
        MarsTime.MARS_MONTHS.forEach((month, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${index + 1}. ${month.name}`;
            monthSelect.appendChild(option);
        });
    }

    // Imposta data corrente come default per l'input Terra
    const earthDateInput = document.getElementById('earth-date-input');
    if (earthDateInput && !earthDateInput.value) {
        const today = new Date();
        earthDateInput.value = today.toISOString().split('T')[0];
    }

    // Imposta valori correnti di Marte come default
    const mt = AppState.currentMarsTime;
    const yearInput = document.getElementById('mars-year-input');
    const solInput = document.getElementById('mars-sol-input');

    if (yearInput && !yearInput.value) {
        yearInput.value = mt.year;
    }
    if (solInput && !solInput.value) {
        solInput.value = mt.sol;
    }
}

/**
 * Converte da Terra a Marte
 */
function convertEarthToMars() {
    const dateInput = document.getElementById('earth-date-input');
    const timeInput = document.getElementById('earth-time-input');
    const resultDiv = document.getElementById('earth-to-mars-result');

    if (!dateInput.value) {
        resultDiv.innerHTML = '<p class="text-red-400">Inserisci una data valida</p>';
        resultDiv.classList.remove('hidden');
        return;
    }

    // Crea la data completa
    const dateStr = dateInput.value;
    const timeStr = timeInput.value || '12:00';
    const earthDate = new Date(`${dateStr}T${timeStr}:00`);

    // Converti in tempo marziano
    const mt = MarsTime.earthToMarsTime(earthDate);
    const weekday = MarsTime.getWeekdayForSol(mt.year, mt.month, mt.sol);
    const weekdayName = MarsTime.MARS_WEEK_DAYS[weekday].name;

    resultDiv.innerHTML = `
        <div class="text-center">
            <div class="text-orange-400 text-lg font-bold mb-2">
                ${weekdayName}
            </div>
            <div class="text-2xl font-bold text-white">
                Sol ${mt.sol} ${mt.monthName}
            </div>
            <div class="text-gray-400 mt-1">
                Anno marziano ${mt.year}
            </div>
            <div class="text-lg font-mono text-orange-300 mt-2">
                ${MarsTime.formatMarsTime(mt)} MTC
            </div>
            <div class="text-xs text-gray-500 mt-2">
                ${mt.season.icon} ${mt.season.name} ${mt.isLeapYear ? '(anno bisestile)' : ''}
            </div>
        </div>
    `;
    resultDiv.classList.remove('hidden');
}

/**
 * Converte da Marte a Terra
 */
function convertMarsToEarth() {
    const yearInput = document.getElementById('mars-year-input');
    const monthInput = document.getElementById('mars-month-input');
    const solInput = document.getElementById('mars-sol-input');
    const hourInput = document.getElementById('mars-hour-input');
    const minuteInput = document.getElementById('mars-minute-input');
    const resultDiv = document.getElementById('mars-to-earth-result');

    const year = parseInt(yearInput.value);
    const monthIndex = parseInt(monthInput.value);
    const sol = parseInt(solInput.value);
    const hours = parseInt(hourInput.value) || 0;
    const minutes = parseInt(minuteInput.value) || 0;

    // Validazione
    if (isNaN(year) || isNaN(sol)) {
        resultDiv.innerHTML = '<p class="text-red-400">Inserisci anno e sol validi</p>';
        resultDiv.classList.remove('hidden');
        return;
    }

    if (!MarsTime.isValidMarsDate(year, monthIndex, sol)) {
        const maxSol = MarsTime.getSolsInMonth(monthIndex, year);
        resultDiv.innerHTML = `<p class="text-red-400">Data non valida. Il mese ${MarsTime.MARS_MONTHS[monthIndex].name} ha ${maxSol} sol.</p>`;
        resultDiv.classList.remove('hidden');
        return;
    }

    // Converti in data terrestre
    const earthDate = MarsTime.marsToEarthTime(year, monthIndex, sol, hours, minutes, 0);

    // Formatta la data in italiano
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
    };
    const formattedDate = earthDate.toLocaleDateString('it-IT', options);

    resultDiv.innerHTML = `
        <div class="text-center">
            <div class="text-2xl font-bold text-white capitalize">
                ${formattedDate}
            </div>
            <div class="text-gray-400 mt-2 text-sm">
                ${earthDate.toISOString().split('T')[0]}
            </div>
        </div>
    `;
    resultDiv.classList.remove('hidden');
}

// Avvia l'app quando il DOM è pronto
document.addEventListener('DOMContentLoaded', initApp);

