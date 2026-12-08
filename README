# FleetOps

**Real-time aircraft and maritime tracking platform built with an event-driven, horizontally scalable architecture.**

FleetOps provides a unified operational dashboard for monitoring live aircraft and maritime vessels across the New York metropolitan region. It combines independent data ingestion, Redis-backed state management, WebSocket streaming, interactive geospatial visualization, and load-balanced API services.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?logo=nginx&logoColor=white)

## Performance Highlights

| Metric | Result |
|---|---:|
| HTTP throughput | 4,642 requests/sec |
| Concurrent HTTP connections | 200 |
| Successful requests in final benchmark | 139,259 |
| HTTP failures in final benchmark | 0 |
| Horizontal scaling improvement | 2.39× |
| Average response latency | 42.57 ms |
| P99 response latency | 137 ms |

Results obtained through local Docker-based load testing using Autocannon. These measurements represent controlled local benchmarks, not production capacity guarantees.

## Overview

FleetOps addresses the challenge of aggregating, processing, and distributing continuously changing geospatial data while maintaining responsive client experiences and minimizing redundant external API requests.

The system separates external data ingestion from client-facing services, allowing API replicas to scale independently without multiplying requests to upstream data providers.

All tracked aircraft and vessel positions originate from external data providers rather than synthetic datasets.

## Features

### Fleet Monitoring

- Live aircraft tracking using OpenSky Network.
- Maritime vessel tracking using AISStream.
- Unified aircraft and vessel visualization.
- Search by callsign, aircraft identifier, vessel name, or MMSI.
- Aircraft and vessel status filtering.
- Fleet statistics and connection status indicators.
- Interactive asset selection and detailed information panels.

### Geospatial Intelligence

- Interactive MapLibre GL map.
- Heading-aware aircraft and vessel markers.
- Historical trajectory visualization.
- Aircraft altitude history.
- Vessel speed history.
- Recorded travel distance and observation duration.
- Automatic map focus on selected assets.

### Backend Infrastructure

- Independent data ingestion service.
- Redis-backed fleet snapshots and vessel state.
- Atomic trajectory storage using Redis Lua scripts.
- Bounded trajectory history with expiration policies.
- Event-driven updates through Redis Pub/Sub.
- WebSocket-based fleet streaming.
- Stateless, horizontally scalable API replicas.
- Nginx least-connections load balancing.
- Persistent upstream HTTP connections.
- Graceful service shutdown and client reconnection.

## System Architecture

```mermaid
flowchart TD
    OS[OpenSky Network]
    AIS[AISStream]

    OS -->|Periodic HTTP requests| ING[Ingestion Worker]
    AIS -->|AIS WebSocket stream| ING

    ING -->|Fleet state and trajectories| REDIS[(Redis)]
    ING -->|Publish fleet events| PUB[Redis Pub/Sub]

    REDIS --- PUB

    REDIS <-->|Read cached state| API1[API Replica 1]
    REDIS <-->|Read cached state| API2[API Replica 2]
    REDIS <-->|Read cached state| API3[API Replica 3]

    PUB --> API1
    PUB --> API2
    PUB --> API3

    NG[Nginx Reverse Proxy]

    NG <-->|HTTP and WebSocket| API1
    NG <-->|HTTP and WebSocket| API2
    NG <-->|HTTP and WebSocket| API3

    UI[React and MapLibre Dashboard]

    UI <-->|REST and WebSocket| NG
```

## Data Flow

1. The ingestion worker retrieves aircraft observations and receives maritime AIS messages.
2. Incoming observations are normalized into internal data models.
3. Fleet state and historical positions are stored in Redis.
4. The ingestion service publishes fleet update notifications through Redis Pub/Sub.
5. API replicas receive notifications and retrieve the latest cached state.
6. Connected clients receive fleet updates over WebSockets.
7. The frontend updates map markers, fleet statistics, and selected asset information.

Periodic reconciliation provides an additional mechanism for refreshing connected clients when event notifications are missed.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI | Tailwind CSS, shadcn/ui, Lucide |
| Geospatial visualization | MapLibre GL JS |
| Charts | Recharts |
| Backend | Node.js, Express, TypeScript |
| Real-time communication | WebSockets |
| State management and caching | Redis |
| Event distribution | Redis Pub/Sub |
| Atomic operations | Redis Lua scripting |
| Reverse proxy | Nginx |
| Containerization | Docker, Docker Compose |
| Load testing | Autocannon |
| Aircraft data | OpenSky Network |
| Maritime data | AISStream |

## Engineering Decisions

### Independent Ingestion and API Services

External data collection runs independently from client-facing API services.

This prevents additional API replicas or incoming client requests from directly increasing the number of upstream provider requests. It also allows ingestion and request-serving workloads to be managed separately.

### Redis as the Shared State Layer

Redis provides a centralized state layer for fleet snapshots, individual vessel records, and recent trajectory observations.

Expiration policies and bounded history reduce unbounded memory growth. The architecture prioritizes recent operational state over permanent historical storage.

### Atomic Trajectory Storage

Trajectory updates use Lua scripts to perform validation and storage operations atomically.

The storage logic rejects older observations, avoids consecutive duplicate positions, limits retained history, and refreshes expiration policies.

| Configuration | Aircraft | Vessels |
|---|---:|---:|
| Maximum trajectory observations | 60 | 300 |
| Trajectory expiration | 24 hours | 24 hours |

Fleet snapshots and individual vessel records use shorter expiration periods.

### Event-Driven Updates

Redis Pub/Sub distributes fleet update notifications to API replicas.

Instead of relying exclusively on frequent polling, replicas respond to published events and broadcast updated fleet state to connected WebSocket clients.

Maritime update notifications are batched to reduce unnecessary event traffic.

Redis Pub/Sub does not guarantee durable delivery. Periodic reconciliation helps recover from missed notifications.

### Horizontal Scaling

API replicas share Redis-backed state rather than maintaining independent authoritative fleet databases.

Nginx distributes incoming HTTP and WebSocket connections across replicas using least-connections load balancing.

This allows request-serving capacity to increase without duplicating the external ingestion workload.

### Connection Reuse

Initial load testing exposed HTTP 502 failures caused by upstream connection establishment errors.

Nginx logs reported `EADDRNOTAVAIL`, indicating a local address allocation failure. Ephemeral port exhaustion was identified as the leading hypothesis due to repeated upstream TCP connection creation.

Upstream HTTP keepalive was enabled to reuse connections and reduce connection churn.

Subsequent benchmarks completed without HTTP failures and demonstrated improved throughput. Socket observations supported the connection-exhaustion hypothesis, although historical port exhaustion was not conclusively measured.

### WebSocket Reliability

The WebSocket implementation includes:

- Connection heartbeat and liveness detection.
- Automatic client reconnection with exponential backoff and jitter.
- Initial fleet snapshots.
- Backpressure protection for slow clients.
- Periodic state reconciliation.
- Graceful connection termination during service shutdown.

Automatic reconnection was observed during a controlled API replica shutdown. Full production-grade failover and state consistency guarantees remain outside the current project scope.

## Performance Benchmarks

### Test Configuration

- Endpoint: `/api/aircraft`
- Benchmark tool: Autocannon v9.0.0
- Node.js: v22.14.0
- Concurrent connections: 200
- HTTP pipelining: 1
- Test duration: approximately 30 seconds per configuration
- Environment: Local Docker Desktop on macOS
- Shared Redis instance and independent ingestion worker
- Requests served through Nginx

### Benchmark Results

| Configuration | Requests/sec | Avg latency | P99 latency | HTTP failures |
|---|---:|---:|---:|---:|
| 1 replica, original | 1,463 | 135.77 ms | 335 ms | 4,994 |
| 3 replicas, original | 3,882 | 50.97 ms | 173 ms | 0 |
| 1 replica, keepalive | 1,939 | 102.56 ms | 213 ms | 0 |
| 3 replicas, keepalive | 4,642 | 42.57 ms | 137 ms | 0 |

### Measured Improvements

- 32.5% higher total request throughput for the single-replica configuration after enabling upstream keepalive.
- 19.6% higher throughput for the three-replica configuration after enabling upstream keepalive.
- 2.39× throughput improvement when scaling the optimized configuration from one to three replicas.
- 58.5% lower average latency when scaling the optimized configuration from one to three replicas.
- Zero HTTP failures in both optimized benchmark runs.

### Reproduce the Benchmark

```bash
npx --yes autocannon@9.0.0 \
  -c 200 \
  -p 1 \
  -d 30 \
  http://localhost:8080/api/aircraft
```

Raw benchmark results are available in the [benchmarks](./benchmarks) directory.

### Benchmark Limitations

These results are based on short local benchmark runs. Live aircraft response sizes may vary between tests. The measurements do not establish sustained production capacity, internet-facing performance, or WebSocket concurrency limits.

The optimized single-replica benchmark also recorded occasional latency outliers beyond its P99 measurement.

## API Reference

All REST endpoints are read-only.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/info` | Application metadata |
| GET | `/api/aircraft` | Latest cached aircraft snapshot |
| GET | `/api/aircraft/:id/trajectory` | Recorded aircraft trajectory |
| GET | `/api/ships` | Current cached vessel records |
| GET | `/api/ships/:id/trajectory` | Recorded vessel trajectory |
| WebSocket | `/ws` | Fleet snapshots and live updates |

Aircraft identifiers use six-character hexadecimal ICAO24 identifiers. Vessel identifiers use nine-digit MMSI values.

### WebSocket Events

| Event | Description |
|---|---|
| `connected` | Connection established |
| `fleet:snapshot` | Initial fleet state |
| `aircraft:update` | Updated aircraft snapshot |
| `ships:update` | Updated vessel state |
| `error` | Server-reported error |

## Getting Started

### Prerequisites

- Docker
- Docker Compose
- AISStream API key for maritime tracking, subject to provider availability and access terms

Node.js 22 or later is recommended for local development outside Docker.

### 1. Clone the Repository

```bash
git clone https://github.com/aniketsingh222/FleetOps.git
cd FleetOps
```

### 2. Configure Environment Variables

```bash
cp apps/api/.env.example apps/api/.env
```

Add your own maritime data provider API key to `apps/api/.env`.

```dotenv
AISSTREAM_API_KEY=your_api_key
REDIS_URL=redis://127.0.0.1:6379
```

Docker Compose configures the internal Redis connection automatically.

### 3. Start FleetOps

```bash
docker compose up -d --build --scale api=3
```

### 4. Open the Dashboard

Visit:

http://localhost:8080

### 5. Verify Running Services

```bash
docker compose ps
```

### 6. Inspect Service Logs

```bash
docker compose logs -f ingestion
```

```bash
docker compose logs -f api
```

### Stop the Application

```bash
docker compose down
```

Redis data is retained in a Docker volume unless that volume is explicitly removed.

## Repository Structure

```text
FleetOps/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/
│       ├── src/
│       ├── Dockerfile
│       ├── nginx.conf
│       ├── package.json
│       └── vite.config.ts
├── benchmarks/
├── docker-compose.yml
└── README.md
```

## Testing

The backend includes integration tests for atomic Redis trajectory storage.

Covered scenarios include:

- Concurrent duplicate observations.
- Rejection of older observations.
- Bounded trajectory history.
- Expiration policy configuration.

With Redis running and the local environment configured:

```bash
cd apps/api
npm ci
npm test
```

Type checking and production builds:

```bash
npm run typecheck
npm run build
```

## Security

FleetOps is designed as a read-only operational dashboard.

- External provider credentials are managed through environment variables.
- API services communicate over an internal Docker network.
- Redis host access is restricted to the loopback interface.
- Aircraft and vessel trajectory identifiers are validated.
- WebSocket connections include heartbeat and backpressure protection.
- Production dependency audits reported zero known vulnerabilities at the time of testing.

The current REST and WebSocket interfaces do not require authentication.

Before internet-facing deployment, HTTPS, request rate limiting, WebSocket connection limits, provider licensing verification, and additional operational security controls should be configured.

## Data Sources and Coverage

FleetOps uses real observations from:

- [OpenSky Network](https://opensky-network.org/)
- [AISStream](https://aisstream.io/)

The ingestion region is currently limited to the bounding box covering approximately 40°–42° latitude and −75°–−72° longitude, including the New York metropolitan area.

The map supports broader navigation, but live ingestion remains restricted to the configured region.

Aircraft observations are retrieved periodically, while maritime observations are received through a streaming connection.

Data availability, accuracy, freshness, access restrictions, and redistribution rights depend on the external providers. Users must comply with the applicable provider terms. This repository does not grant rights to redistribute third-party tracking data.

## Known Limitations

- Regional rather than global tracking coverage.
- External data provider availability and rate limits.
- AISStream service availability and future provider compatibility.
- Bounded, temporary trajectory history rather than permanent historical storage.
- Single Redis instance, ingestion worker, and Nginx proxy remain potential single points of failure.
- Redis Pub/Sub does not provide durable event delivery.
- No production authentication, rate limiting, or distributed observability infrastructure.
- Local performance benchmarks rather than production-scale capacity testing.

FleetOps is an engineering portfolio project and is not intended for safety-critical aviation or maritime navigation.

## Future Improvements

- Additional compatible data providers.
- Geographic subscription-based ingestion.
- Distributed tracing and operational metrics.
- HTTP and WebSocket rate limiting.
- Longer-duration performance and reliability testing.
- Durable historical storage.
- Highly available shared infrastructure.

