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
  server.ts   # entrypoint (listen)
```

Fluxo em camadas: `routes` → `controllers` → `services` → API externa, com tratamento de erro centralizado em [src/middlewares/errorHandler.ts](src/middlewares/errorHandler.ts).
