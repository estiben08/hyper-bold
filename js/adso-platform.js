/**
 * Hyper Bold - ADSO Platform Interactive Real-Time Simulator
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Neiva Stations Telemetry Data
    const neivaStations = {
        station1: {
            id: 'station1',
            name: 'CC San Pedro Plaza (Zona Norte)',
            type: 'Supercarga DC (150 kW)',
            timeEst: '30 - 40 min',
            status: 'busy',
            statusText: '🔴 En Carga Activa',
            vehicle: 'BYD Yuan Plus EV',
            battery: 78,
            secondsRemaining: 434, // ~7 min 14 sec
            connectors: 'CCS2 / CHAdeMO',
            price: '$2,500 / kWh'
        },
        station2: {
            id: 'station2',
            name: 'Zona Centro - Cra 5a (Neiva)',
            type: 'Supercarga DC (150 kW)',
            timeEst: '30 - 40 min',
            status: 'available',
            statusText: '🟢 Disponible',
            vehicle: 'Ninguno (Libre)',
            battery: 100,
            secondsRemaining: 0,
            connectors: 'CCS2 Ultrarrápido',
            price: '$2,500 / kWh'
        },
        station3: {
            id: 'station3',
            name: 'Zona Sur - Calle 8 Sur',
            type: 'Carga Convencional AC (22 kW)',
            timeEst: '2 Horas',
            status: 'busy',
            statusText: '🔴 En Carga Activa',
            vehicle: 'Nissan Leaf 2024',
            battery: 45,
            secondsRemaining: 2530, // ~42 min 10 sec
            connectors: 'Tipo 2 (Mennekes)',
            price: '$1,800 / kWh'
        },
        station4: {
            id: 'station4',
            name: 'Avenida 26 - Zona Gastronómica',
            type: 'Carga Convencional AC (22 kW)',
            timeEst: '2 Horas',
            status: 'available',
            statusText: '🟢 Disponible',
            vehicle: 'Ninguno (Libre)',
            battery: 100,
            secondsRemaining: 0,
            connectors: 'Tipo 2 / GB/T AC',
            price: '$1,800 / kWh'
        }
    };

    let activeStationId = 'station1';

    // Helper: format seconds to MM:SS
    function formatTime(seconds) {
        if (seconds <= 0) return '00m 00s';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
    }

    // Render Telemetry Card UI
    function renderStationTelemetry(id) {
        const st = neivaStations[id];
        if (!st) return;

        activeStationId = id;

        // UI elements
        const elName = document.getElementById('telemetry-name');
        const elType = document.getElementById('telemetry-type');
        const elStatus = document.getElementById('telemetry-status');
        const elVehicle = document.getElementById('telemetry-vehicle');
        const elBatteryPercent = document.getElementById('telemetry-battery-percent');
        const elProgressBar = document.getElementById('telemetry-progress-bar');
        const elTimer = document.getElementById('telemetry-timer');
        const elConnectors = document.getElementById('telemetry-connectors');
        const elPrice = document.getElementById('telemetry-price');

        if (elName) elName.textContent = st.name;
        if (elType) elType.textContent = `${st.type} • Tiempo std: ${st.timeEst}`;
        if (elStatus) {
            elStatus.textContent = st.statusText;
            elStatus.className = st.status === 'busy' ? 'badge-financial' : 'badge-financial positive';
        }
        if (elVehicle) elVehicle.textContent = st.vehicle;
        if (elBatteryPercent) elBatteryPercent.textContent = `${st.battery}%`;
        if (elProgressBar) elProgressBar.style.width = `${st.battery}%`;
        if (elTimer) elTimer.textContent = st.status === 'busy' ? formatTime(st.secondsRemaining) : '00m 00s (Estación Libre)';
        if (elConnectors) elConnectors.textContent = st.connectors;
        if (elPrice) elPrice.textContent = st.price;
    }

    // Map Pin Clicks
    document.querySelectorAll('.map-pin').forEach(pin => {
        pin.addEventListener('click', () => {
            const stId = pin.getAttribute('data-station');
            renderStationTelemetry(stId);

            // Highlight selected pin
            document.querySelectorAll('.map-pin .pin-badge').forEach(b => b.style.boxShadow = '0 10px 25px rgba(0,0,0,0.5)');
            const badge = pin.querySelector('.pin-badge');
            if (badge) badge.style.boxShadow = '0 0 20px rgba(255,255,255,0.8)';
        });
    });

    // Real-Time Countdown Tick Interval
    setInterval(() => {
        Object.keys(neivaStations).forEach(key => {
            const st = neivaStations[key];
            if (st.status === 'busy' && st.secondsRemaining > 0) {
                st.secondsRemaining -= 1;
                // Slowly increment battery percentage as timer decreases
                if (st.secondsRemaining % 20 === 0 && st.battery < 99) {
                    st.battery += 1;
                }
            }
        });
        // Update active card telemetry UI
        renderStationTelemetry(activeStationId);
    }, 1000);

    // Initial render
    renderStationTelemetry('station1');

    // 2. Interactive Loyalty Simulator ("Carga & Gana")
    let userChargesCompleted = 0;
    const btnSimulateCharge = document.getElementById('btn-simulate-charge');
    const elLoyaltyCounter = document.getElementById('loyalty-counter-val');
    const elLoyaltyRewardMsg = document.getElementById('loyalty-reward-msg');
    const stepDots = document.querySelectorAll('.charge-step-dot');

    if (btnSimulateCharge) {
        btnSimulateCharge.addEventListener('click', () => {
            userChargesCompleted++;
            if (userChargesCompleted > 10) {
                userChargesCompleted = 0; // reset loop for demo
            }

            if (elLoyaltyCounter) elLoyaltyCounter.textContent = `${userChargesCompleted} / 10`;

            // Update step dots
            stepDots.forEach((dot, index) => {
                if (index < userChargesCompleted) {
                    dot.classList.add('completed');
                } else {
                    dot.classList.remove('completed');
                }
            });

            // Reward alert at 10 charges
            if (userChargesCompleted === 10) {
                if (elLoyaltyRewardMsg) {
                    elLoyaltyRewardMsg.classList.remove('d-none');
                }
                gsap.from('#loyalty-reward-msg', { scale: 0.8, opacity: 0, duration: 0.5, ease: "back.out(1.7)" });
            } else {
                if (elLoyaltyRewardMsg) elLoyaltyRewardMsg.classList.add('d-none');
            }
        });
    }

    // 3. Referral Program Calculator
    const inputRefFriends = document.getElementById('ref-friends-slider');
    const valRefFriends = document.getElementById('ref-friends-val');
    const outRefKwh = document.getElementById('ref-out-kwh');
    const outRefCash = document.getElementById('ref-out-cash');

    function updateReferralCalc() {
        if (!inputRefFriends) return;
        const friends = parseInt(inputRefFriends.value);
        if (valRefFriends) valRefFriends.textContent = `${friends} amigos`;

        // Reward logic: Each friend gives 25 kWh free + $15,000 COP cashback balance
        const freeKwh = friends * 25;
        const cashback = friends * 15000;

        if (outRefKwh) outRefKwh.textContent = `${freeKwh} kWh Gratis`;
        if (outRefCash) outRefCash.textContent = '$' + new Intl.NumberFormat('es-CO').format(cashback) + ' COP';
    }

    if (inputRefFriends) {
        inputRefFriends.addEventListener('input', updateReferralCalc);
        updateReferralCalc();
    }
});
