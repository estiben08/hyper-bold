# ⚡ HYPER BOLD: PROJECT CHARTER & MASTER SYSTEM SPECIFICATION
### Documento Rector de Arquitectura, Visión Estratégica y Contexto para Agentes de IA

---

## 1. Declaración de Misión, Visión y Propósito

### 🎯 Visión
Convertir a **Hyper Bold** en el sistema operativo líder de infraestructura de recarga para vehículos eléctricos (EV) en el sur de Colombia (Huila, Tolima, Caquetá, Putumayo) y expandirse como plataforma SaaS/CPO a nivel nacional e internacional en Latinoamérica.

### 🚀 Misión
Desarrollar y operar una plataforma tecnológica integral de hardware y software (CPMS, App Móvil, Pasarelas de Pago y Protocolos OCPP) que permita a inversionistas de capital desplegar estaciones de carga rápida de manera rentable, automatizada (0 empleados en sitio) y con una experiencia de usuario prémium para conductores de vehículos eléctricos.

### 💡 ¿Por qué existe este proyecto? (El Problema y la Oportunidad)
- **El Problema:** La transición hacia la movilidad eléctrica en ciudades intermedias como Neiva está frenada por la falta de estaciones de carga rápida y la "ansiedad de rango". Los cargadores existentes en el mercado internacional carecen de integración nativa con métodos de pago colombianos (Nequi, Daviplata, PSE) y de software adaptado a las tarifas e impuestos locales.
- **La Solución:** Hyper Bold provee el ecosistema digital completo:
  1. Servidor de Gestión de Puntos de Carga (**CPMS**) basado en el estándar mundial **OCPP (1.6-J y 2.0.1)**.
  2. Aplicación móvil para conductores con telemetría en tiempo real (mapa de disponibilidad, tiempo restante de carga y estado de batería).
  3. Estrategias de retención automatizadas: programa de fidelización **"Carga & Gana"** (10 cargas = 5 gratis), suscripciones mensuales y red de afiliados/referidos.

---

## 2. Arquitectura Global del Sistema

```
                               ┌────────────────────────────────────────────────────────┐
                               │                    HYPER BOLD CLOUD                    │
                               └────────────────────────────────────────────────────────┘
                                                           │
               ┌───────────────────────────┬───────────────┴───────────────┬───────────────────────────┐
               ▼                           ▼                               ▼                           ▼
    [ OCPP IOT GATEWAY ]         [ CORE REST & EVENT API ]       [ APP & CLIENT INTERFACES ]   [ PERSISTENCE & CACHE ]
    • Lenguaje: Go (Golang)      • Framework: NestJS / Go        • Mobile: Flutter (Dart)      • PostgreSQL 16 (Relacional)
    • Protocolo: OCPP 1.6J/2.0.1 • Mensajería: Redis Streams     • Web CPMS: Next.js 14        • TimescaleDB (Telemetría IoT)
    • Conexión: WebSockets mTLS  • Pagos: Wompi / Bold Webhooks  • UI: Dark Glassmorphism      • Redis Cluster (Sessions/Cache)
```

---

## 3. Estructura de Directorios del Repositorio (Monorepo)

```
hyper-bold/
├── .github/workflows/          # CI/CD pipelines automatizados
├── backend/                    # Backend Core & API REST
│   ├── cmd/server/             # Punto de entrada de la aplicación Go
│   ├── internal/
│   │   ├── ocpp/               # Servidor WebSocket y manejadores OCPP 1.6-J / 2.0.1
│   │   ├── billing/            # Liquidación de tarifas, impuestos y pasarelas (Wompi)
│   │   ├── stations/           # Gestión de estaciones, conectores y disponibilidad
│   │   └── users/              # Autenticación, perfiles y programa de referidos
│   ├── pkg/models/             # Estructuras de datos compartidas
│   └── docker-compose.yml      # Configuración de servicios locales (Postgres, Redis)
├── mobile_app/                 # Aplicación Móvil en Flutter (iOS & Android)
│   ├── lib/
│   │   ├── core/               # Temas, constantes, clientes HTTP y WebSockets
│   │   ├── features/
│   │   │   ├── map/            # Mapa interactivo de Neiva (Mapbox SDK)
│   │   │   ├── charging/       # Telemetría en vivo, batería % y cronómetro
│   │   │   ├── loyalty/        # Programa Carga & Gana (10+5)
│   │   │   └── wallet/         # Billetera digital y recargas PSE/Nequi
│   │   └── main.dart
├── cpms_web/                   # Dashboard Administrativo Web en Next.js
│   ├── src/
│   │   ├── app/                # App Router Next.js 14
│   │   ├── components/         # Componentes UI (Shadcn, gráficos Tremor)
│   │   └── lib/                # Conectores API y utilidades
├── docs/                       # Documentación técnica, diagramas y contratos OpenAPI
├── css/                        # Estilos de la Landing Page pública
├── js/                         # Scripts de la Landing Page pública
├── index.html                  # Landing Page Principal
├── plan-de-negocio.html        # Página del Modelo Financiero
├── plataforma-adso.html        # Página del Ecosistema Tecnológico ADSO
└── PROJECT_CHARTER.md          # Este documento rector
```

---

## 4. Contratos de Datos y Protocolo OCPP

### A. Mensajes OCPP Soportados (1.6-J JSON over WebSocket)
1. **`BootNotification`**: Registra un cargador en el sistema, envía modelo, fabricante y firmware.
2. **`Authorize`**: Valida token RFID o ID de usuario de la App antes de energizar.
3. **`StartTransaction`**: Inicia el flujo eléctrico, vincula el conector con el usuario y la tarifa.
4. **`MeterValues`**: Transmite periódicamente (cada 10-30s) el consumo en kWh, potencia (kW), voltaje (V) y porcentaje de batería (SoC).
5. **`StopTransaction`**: Finaliza la sesión, calcula el costo total, liquida el impuesto (IVA/ICA) y descuenta de la billetera.
6. **`RemoteStartTransaction` / `RemoteStopTransaction`**: Comandos enviados desde la App Móvil para encender o apagar el cargador.

### B. Entidades Principales de Base de Datos
- **`stations`**: `id`, `name`, `latitude`, `longitude`, `status` (available, busy, offline), `address`, `city`.
- **`connectors`**: `id`, `station_id`, `type` (CCS2_DC, CHAdeMO_DC, TYPE2_AC), `max_kw` (150, 22), `tariff_kwh`.
- **`charging_sessions`**: `id`, `user_id`, `connector_id`, `start_time`, `end_time`, `total_kwh`, `total_cost`, `status`.
- **`telemetry_logs`** *(TimescaleDB)*: `time`, `session_id`, `power_kw`, `soc_battery_percent`, `voltage`, `current`.
- **`wallets` & `transactions`**: Saldo prepagado, recargas vía Wompi/Bold, bonificaciones de referidos y cashback.

---

## 5. Directrices para Agentes de IA (Claude Code, Antigravity, Codex, Cursor)

> [!IMPORTANT]
> **Instrucciones para cualquier Inteligencia Artificial que lea o modifique este repositorio:**

1. **Lenguaje y Convenciones de Backend:**
   - Escribir código en **Go 1.22+** idiomático.
   - Respetar la separación de responsabilidades: Handlers -> Services/UseCases -> Repositories.
   - Manejar siempre errores de forma explícita (`if err != nil`).
   - Usar `context.Context` en todas las operaciones de I/O y base de datos.
2. **Lenguaje y Convenciones de Frontend Móvil:**
   - Escribir código en **Flutter 3.x / Dart**.
   - Seguir la paleta estética corporativa: Fondo oscuro profundo (`#050505`, `#0A0A0A`), acentos en plata (`#C0C0C0`, `#E5E5E5`) y efectos *Glassmorphism*.
   - Usar arquitectura desacoplada con gestión de estado (**Riverpod** o **BLoC**).
3. **Seguridad y Fintech:**
   - Nunca quemar claves API, tokens de pasarela ni credenciales en código fuente; usar siempre variables de entorno (`.env`).
   - Validar las firmas criptográficas de los Webhooks de pagos (Wompi/Bold) antes de abonar saldo.
