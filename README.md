<div align="center">

# PulseBoard Backend

Backend de PulseBoard, API de analitica e-commerce con Express + PostgreSQL, metricas agregadas, exportacion CSV y broadcasting en tiempo real por WebSocket.

<p>
	<img src="https://img.shields.io/badge/Status-Active-16a34a?style=for-the-badge" alt="Status Active">
	<img src="https://img.shields.io/badge/API-REST%20%2B%20WS-0ea5e9?style=for-the-badge" alt="REST + WS">
	<img src="https://img.shields.io/badge/Security-Hardened-2563eb?style=for-the-badge" alt="Security Hardened">
</p>

<p>
	<img src="https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 20+">
	<img src="https://img.shields.io/badge/Express-5.x-000000?style=flat-square&logo=express" alt="Express 5.x">
	<img src="https://img.shields.io/badge/TypeScript-6.x-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6.x">
	<img src="https://img.shields.io/badge/PostgreSQL-15%2B-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 15+">
	<img src="https://img.shields.io/badge/WebSocket-ws%208.x-7c3aed?style=flat-square" alt="ws 8.x">
	<img src="https://img.shields.io/badge/Helmet-8.x-22c55e?style=flat-square" alt="Helmet 8.x">
</p>

</div>

## Tabla de contenido

1. [Vision del proyecto](#vision-del-proyecto)
2. [Capacidades del backend](#capacidades-del-backend)
3. [Stack y versiones](#stack-y-versiones)
4. [Arquitectura backend](#arquitectura-backend)
5. [Modelo de datos](#modelo-de-datos)
6. [Endpoints disponibles](#endpoints-disponibles)
7. [Seguridad aplicada](#seguridad-aplicada)
8. [Ejecucion local](#ejecucion-local)
9. [Variables de entorno](#variables-de-entorno)
10. [Scripts disponibles](#scripts-disponibles)
11. [Estructura del proyecto](#estructura-del-proyecto)

## Vision del proyecto

PulseBoard Backend fue diseñado para entregar datos de negocio de forma confiable y simple:

- Consultas agregadas de ventas y ordenes.
- Endpoint de exportacion para reporte rapido.
- Push de metricas en tiempo real por WebSocket.
- Seeder para inicializacion de datos.
- Simulador de actividad para entornos de demo.

## Capacidades del backend

- API REST con filtros por fecha, region y categoria.
- Recalculo de metricas consolidado en una sola capa de servicio.
- Canal WebSocket para actualizaciones periodicas.
- Healthcheck para wake-up en despliegues con cold start.
- Esquema SQL e indices creados automaticamente al iniciar.

## Stack y versiones

| Tecnologia | Version | Uso principal |
| --- | --- | --- |
| Node.js | 20+ | Runtime |
| Express | 5.x | API HTTP |
| TypeScript | 6.x | Tipado estatico |
| pg | 8.20.x | Driver PostgreSQL |
| ws | 8.20.x | Servidor WebSocket |
| helmet | 8.x | Hardening de cabeceras |
| cors | 2.8.x | Control de origen |
| express-rate-limit | 8.x | Rate limiting |

## Arquitectura backend

### Capa HTTP

- `src/index.ts` arranca Express, middlewares y rutas.
- `src/routes/metrics.ts` expone lectura de metricas y export CSV.

### Capa de datos

- `src/db/pool.ts` centraliza el pool de PostgreSQL.
- `src/db/schema.ts` garantiza tablas e indices requeridos.

### Capa realtime

- `src/ws/server.ts` levanta `WebSocketServer` en `/ws`.
- Emite payload consolidado de metricas en intervalos regulares.

### Capa de simulacion

- `src/seed/index.ts` pobla tablas con dataset inicial.
- `src/seed/simulator.ts` rota filas para mantener dinamica continua.

## Modelo de datos

Tablas principales:

- `sales`: monto, region, categoria, fecha.
- `orders`: estado, total, fecha.
- `active_users_log`: conteo de usuarios activos por timestamp.

Indices incluidos para consultas frecuentes por fecha y segmentacion.

## Endpoints disponibles

### Salud

- `GET /health`

### Metricas

- `GET /api/metrics`
- `GET /api/metrics/export`

### Tiempo real

- `WS /ws`

## Seguridad aplicada

- Helmet para cabeceras de seguridad.
- Referrer policy `no-referrer`.
- HSTS en produccion.
- CORS con lista de origenes permitidos.
- Validacion de origin en handshake WebSocket.
- Rate limit en `/api/metrics`.
- Llamadas SQL parametrizadas para evitar inyeccion.

## Ejecucion local

### Requisitos

- Node.js 20+
- npm 10+
- PostgreSQL 15+

### 1) Instalar dependencias

```bash
npm install
```

### 2) Configurar entorno

Crear `.env` tomando como base `.env.example`.

### 3) Seed inicial

```bash
npm run seed
```

### 4) Levantar en desarrollo

```bash
npm run dev
```

Servidor por defecto: `http://localhost:4000`

## Variables de entorno

Variables esperadas:

- `DATABASE_URL`
- `PORT`
- `NODE_ENV`
- `ALLOWED_ORIGIN`
- `WS_SECRET`

## Scripts disponibles

```bash
npm run dev
npm run build
npm run start
npm run seed
```

## Estructura del proyecto

```text
src/
	db/
		pool.ts
		schema.ts
	middleware/
		security.ts
	routes/
		metrics.ts
	seed/
		index.ts
		simulator.ts
	ws/
		server.ts
	index.ts
```

## Autor

Desarrollado como proyecto de portafolio y producto real por Seyi.

