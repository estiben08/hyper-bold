/**
 * Hyper Bold - Business Plan Interactive Engine
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Models for Scenarios
    const scenariosData = {
        conservador: {
            name: "Conservador (Año 1)",
            badge: "🔴 Conservador",
            dcSessions: 4,
            dcKwh: 35,
            acSessions: 2,
            acKwh: 22,
            ingresosDC: 63000000,
            ingresosAC: 21384000,
            ingresosTotal: 84384000,
            energiaCost: 45423000,
            fijosCost: 17800000,
            comisionesICA: 2700000,
            gastosTotal: 65923000,
            utilidadAntesRenta: 18461000,
            impuestoRenta: 1579000,
            netoMes: 16882000,
            netoAno: 202584000,
            retornoAnos: 6.9,
            margenNeto: "20.0%"
        },
        moderado: {
            name: "Moderado (Año 2)",
            badge: "🟡 Moderado",
            dcSessions: 7,
            dcKwh: 38,
            acSessions: 4,
            acKwh: 25,
            ingresosDC: 119700000,
            ingresosAC: 48600000,
            ingresosTotal: 168300000,
            energiaCost: 91728000,
            fijosCost: 17800000,
            comisionesICA: 5386000,
            gastosTotal: 114914000,
            utilidadAntesRenta: 53386000,
            impuestoRenta: 13803000,
            netoMes: 39583000,
            netoAno: 474996000,
            retornoAnos: 2.9,
            margenNeto: "23.5%"
        },
        optimista: {
            name: "Optimista (Año 3+)",
            badge: "🟢 Optimista",
            dcSessions: 12,
            dcKwh: 42,
            acSessions: 6,
            acKwh: 28,
            ingresosDC: 226800000,
            ingresosAC: 81648000,
            ingresosTotal: 308448000,
            energiaCost: 166698000,
            fijosCost: 17800000,
            comisionesICA: 9870000,
            gastosTotal: 194368000,
            utilidadAntesRenta: 114080000,
            impuestoRenta: 35046000,
            netoMes: 79034000,
            netoAno: 948408000,
            retornoAnos: 1.5,
            margenNeto: "25.6%"
        }
    };

    // Helper to format currency COP
    const formatCOP = (num) => {
        return '$' + new Intl.NumberFormat('es-CO').format(Math.round(num));
    };

    // 2. Scenario Switcher Logic
    const scenarioBtns = document.querySelectorAll('.btn-scenario');
    
    function switchScenario(key) {
        const data = scenariosData[key];
        if (!data) return;

        // Active state on buttons
        scenarioBtns.forEach(btn => {
            if (btn.getAttribute('data-scenario') === key) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update elements with data-field
        document.querySelectorAll('[data-field]').forEach(el => {
            const field = el.getAttribute('data-field');
            if (data[field] !== undefined) {
                if (typeof data[field] === 'number' && field !== 'retornoAnos' && field !== 'dcSessions' && field !== 'acSessions') {
                    // Animate number change with GSAP
                    const rawVal = parseFloat(el.textContent.replace(/[^0-9.-]+/g, "")) || 0;
                    gsap.to({ val: rawVal }, {
                        val: data[field],
                        duration: 0.8,
                        ease: "power2.out",
                        onUpdate: function() {
                            el.textContent = formatCOP(this.targets()[0].val);
                        }
                    });
                } else if (field === 'retornoAnos') {
                    el.textContent = `${data[field]} años`;
                } else {
                    el.textContent = data[field];
                }
            }
        });
    }

    scenarioBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.getAttribute('data-scenario');
            switchScenario(key);
        });
    });

    // Default scenario
    switchScenario('moderado');

    // 3. Interactive ROI Calculator Logic
    const inputDcSessions = document.getElementById('calc-dc-sessions');
    const inputAcSessions = document.getElementById('calc-ac-sessions');
    const inputDcPrice = document.getElementById('calc-dc-price');
    const inputAcPrice = document.getElementById('calc-ac-price');

    const valDcSessions = document.getElementById('val-dc-sessions');
    const valAcSessions = document.getElementById('val-ac-sessions');
    const valDcPrice = document.getElementById('val-dc-price');
    const valAcPrice = document.getElementById('val-ac-price');

    // Custom Calculator Outputs
    const outIngresos = document.getElementById('calc-out-ingresos');
    const outGastos = document.getElementById('calc-out-gastos');
    const outNetoMes = document.getElementById('calc-out-neto-mes');
    const outNetoAno = document.getElementById('calc-out-neto-ano');
    const outPayback = document.getElementById('calc-out-payback');

    const inversionInicial = 1406000000; // Con exclusión IVA (~$1,406M)
    const deprecMensual = 13950000;
    const fijosMensuales = 17800000;

    function recalculateCustomROI() {
        if (!inputDcSessions) return;

        const dcSess = parseInt(inputDcSessions.value);
        const acSess = parseInt(inputAcSessions.value);
        const dcPrice = parseInt(inputDcPrice.value);
        const acPrice = parseInt(inputAcPrice.value);

        valDcSessions.textContent = `${dcSess} /día`;
        valAcSessions.textContent = `${acSess} /día`;
        valDcPrice.textContent = formatCOP(dcPrice) + '/kWh';
        valAcPrice.textContent = formatCOP(acPrice) + '/kWh';

        // Monthly kWh generated:
        // DC: 6 chargers * sessions/day * 38 kWh avg * 30 days
        const kwhDC = 6 * dcSess * 38 * 30;
        // AC: 9 chargers * sessions/day * 25 kWh avg * 30 days
        const kwhAC = 9 * acSess * 25 * 30;

        const revDC = kwhDC * dcPrice;
        const revAC = kwhAC * acPrice;
        const totalIngresos = revDC + revAC;

        // Energy Cost (ElectroHuila estimated avg $1,225/kWh)
        const totalKwh = kwhDC + kwhAC;
        const costEnergia = totalKwh * 1225;

        // Fees & ICA (~3.2% combined)
        const costComisiones = totalIngresos * 0.032;

        const totalGastosDirectos = fijosMensuales + costEnergia + costComisiones;
        const utilidadAntesDeprecRenta = totalIngresos - totalGastosDirectos;

        // Renta calculation with depreciation tax shelter
        const baseGravable = Math.max(0, utilidadAntesDeprecRenta - deprecMensual);
        const impuestoRenta = baseGravable * 0.35;

        const netoLibreMes = Math.max(0, utilidadAntesDeprecRenta - impuestoRenta);
        const netoLibreAno = netoLibreMes * 12;

        let paybackAnos = (inversionInicial / (netoLibreAno || 1)).toFixed(1);
        if (paybackAnos > 20) paybackAnos = "> 20";

        // Display results
        if (outIngresos) outIngresos.textContent = formatCOP(totalIngresos);
        if (outGastos) outGastos.textContent = formatCOP(totalGastosDirectos);
        if (outNetoMes) outNetoMes.textContent = formatCOP(netoLibreMes);
        if (outNetoAno) outNetoAno.textContent = formatCOP(netoLibreAno);
        if (outPayback) outPayback.textContent = `${paybackAnos} años`;
    }

    if (inputDcSessions) {
        [inputDcSessions, inputAcSessions, inputDcPrice, inputAcPrice].forEach(input => {
            input.addEventListener('input', recalculateCustomROI);
        });
        recalculateCustomROI();
    }
});
