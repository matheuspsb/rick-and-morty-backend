try {
  process.loadEnvFile();
} catch {
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  baseUrl: process.env.BASE_URL ?? 'https://rickandmortyapi.com/api',
};
