import type pg from "pg";

type ConnectCallback = (...args: any[]) => void;
const watchedPools = new WeakSet<object>();

/**
 * Observe errors from both promise- and callback-style Pool.connect calls, as
 * well as checked-out/idle clients. The hook never retries the failed query;
 * callers can schedule a separate connection-chain recovery probe.
 */
export function watchPoolConnectionErrors(pool: pg.Pool, onError: (error: unknown) => void): void {
  if (watchedPools.has(pool)) return;
  watchedPools.add(pool);
  const watchedClients = new WeakSet<object>();
  const watchClient = (client: pg.PoolClient) => {
    if (watchedClients.has(client)) return;
    watchedClients.add(client);
    client.on("error", onError);
  };

  const originalConnect = pool.connect.bind(pool) as (...args: any[]) => any;
  const wrappedConnect = ((callback?: ConnectCallback) => {
    if (callback) {
      return originalConnect((error: unknown, client?: pg.PoolClient, release?: (...args: any[]) => void) => {
        if (error) onError(error);
        if (client) watchClient(client);
        callback(error, client, release);
      });
    }

    return (originalConnect() as Promise<pg.PoolClient>).then(
      (client) => {
        watchClient(client);
        return client;
      },
      (error: unknown) => {
        onError(error);
        throw error;
      },
    );
  }) as typeof pool.connect;

  pool.connect = wrappedConnect;
  pool.on("error", onError);
}
