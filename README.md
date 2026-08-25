# Rick and Morty Middleware

Middleware em Node.js/TypeScript entre a [API pública do Rick and Morty](https://rickandmortyapi.com/) e um front-end. Dado um ou mais episódios, retorna os personagens presentes neles.

## Requisitos

- Node.js 20.6+ (usa `process.loadEnvFile`, nativo do Node)

## Instalação

```bash
npm install
cp .env.example .env
```

## Rodando

```bash
npm run dev    # com reload automático (tsx watch)
npm start      # sem reload
```

Por padrão o servidor sobe em `http://localhost:3000`.

## Rodando com Docker

O [Dockerfile](Dockerfile) faz build multi-stage: compila o TypeScript (`npm run build` → `dist/`) num estágio, e o estágio final de produção só tem `dist/` + dependências de produção, rodando como usuário não-root, com healthcheck em `/character/1`.

```bash
docker build -t rick-morty-backend .
docker run -p 3000:3000 rick-morty-backend
```

Pra subir backend **e** frontend juntos com um comando só (via [docker-compose.yml](docker-compose.yml)), os dois repositórios precisam estar clonados **lado a lado, na mesma pasta pai**:

```
algum-diretorio/
├── rick-and-morty-backend/    (este repositório)
└── rick-and-morty-frontend/
```

```bash
git clone https://github.com/matheuspsb/rick-and-morty-backend.git
git clone https://github.com/matheuspsb/rick-and-morty-frontend.git
cd rick-and-morty-backend
docker compose up --build
```

> O `docker-compose.yml` referencia o frontend pelo caminho relativo `../rick-and-morty-frontend` — se a pasta tiver outro nome, o build falha. O mesmo arquivo existe em ambos os repositórios, então `docker compose up` funciona de dentro de qualquer um dos dois.

## Variáveis de ambiente

| Variável   | Obrigatória | Default                                | Descrição                              |
|------------|:-----------:|-----------------------------------------|------------------------------------------|
| `PORT`     | não          | `3000`                                  | Porta em que o servidor escuta          |
| `BASE_URL` | não          | `https://rickandmortyapi.com/api`       | Base da API externa consumida            |

## Endpoints

### `GET /character/:id`

Retorna um personagem pelo id.

```bash
curl http://localhost:3000/character/2
```

- `400` se `id` não for numérico.
- `404` se o personagem não existir.

### `GET /episodes/:ids/characters`

Dado um episódio (`28`) ou vários (`10,28`), retorna os personagens presentes neles, deduplicados e buscados em **uma única chamada em lote** à API externa.

```bash
curl http://localhost:3000/episodes/28/characters
curl http://localhost:3000/episodes/10,28/characters
```

- `400` se `ids` não for um número ou uma lista de números separados por vírgula.
- `404` se nenhum dos episódios existir.

### Rotas não mapeadas

Qualquer rota não definida responde `404` em JSON:

```json
{ "error": "Route GET /rota-que-nao-existe not found" }
```

## Testes

```bash
npm test         # roda a suíte uma vez
npm run test:watch
```

A suíte cobre utils, services e controllers (unitários, com `fetch` mockado) e as rotas de ponta a ponta via `supertest` contra a app Express real ([src/app.test.ts](src/app.test.ts)).

## Arquitetura

```
src/
  config/     # carregamento e validação de env vars
  types/      # tipos dos recursos da API externa (Character, Episode)
  utils/      # fetch genérico, extração de id, validação de id, HttpError
  services/   # comunicação com a API externa
  controllers/# validação de entrada e orquestração dos services
  routes/     # definição das rotas do Express
  app.ts      # composição do app (rotas, 404, error handler)
  server.ts   # entrypoint local (listen) — usado em dev/npm start/Docker
api/
  index.ts    # entrypoint serverless (Vercel) — reexporta o app do src/app.ts
```

Fluxo em camadas: `routes` → `controllers` → `services` → API externa, com tratamento de erro centralizado em [src/middlewares/errorHandler.ts](src/middlewares/errorHandler.ts).

## Deploy (Vercel)

O Express roda como uma única função serverless em [api/index.ts](api/index.ts) (reexporta o mesmo `app` de `src/app.ts` — `server.ts`/`app.listen` só é usado localmente). O [vercel.json](vercel.json) reescreve todas as rotas para essa função, então os endpoints continuam em `/character/:id` e `/episodes/:ids/characters`, sem prefixo `/api`.

1. Importe o repositório na Vercel (framework preset "Other" — não há build de frontend aqui).
2. Configure `BASE_URL` como variável de ambiente se quiser sobrescrever o default (`PORT` não é necessário, a Vercel gerencia isso).
3. CORS já está liberado para qualquer origem (`app.use(cors())`), então o frontend na Vercel funciona sem configuração extra.
4. Depois do deploy, aponte o `VITE_API_URL` do frontend para a URL gerada (ex.: `https://seu-projeto.vercel.app`).

> **Nota de versão:** o `typescript` deste projeto está fixado em `^6.0.x`. A versão `7.x` quebrava o build na Vercel
> (`TS2688: Cannot find type definition file for 'node'` — o builder usa o compilador nativo do TS 7 para transpilar
> a function em `api/`, que não resolve `@types/node` corretamente nesse ambiente).
