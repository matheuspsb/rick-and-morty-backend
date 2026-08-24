try {
  process.loadEnvFile();
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
    throw error;
  }
}

function parsePort(value: string | undefined): number {
  const port = Number(value ?? 3000);

  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid PORT: "${value}"`);
  }

  return port;
}

export const config = {
  port: parsePort(process.env.PORT),
  baseUrl: process.env.BASE_URL ?? 'https://rickandmortyapi.com/api',
};
