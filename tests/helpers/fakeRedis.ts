// An in-memory stand-in for the Upstash client, with the commands the site uses.
// Values go through JSON, as they do in the real one.
const data    = new Map<string, unknown>();
const expires = new Map<string, number>();

const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value));

function read(key: string): unknown {
  const expiry = expires.get(key);
  if (expiry !== undefined && expiry <= Date.now()) remove(key);
  return data.has(key) ? copy(data.get(key)) : null;
}

function remove(key: string): number {
  expires.delete(key);
  return data.delete(key) ? 1 : 0;
}

const hash = (key: string) => (read(key) ?? {}) as Record<string, unknown>;

const commands = {
  async get(key: string) { return read(key); },
  async mget(...keys: string[]) { return keys.map(read); },
  async set(key: string, value: unknown, options: { nx?: boolean; ex?: number } = {}) {
    if (options.nx && read(key) !== null) return null;
    data.set(key, copy(value));
    expires.delete(key);
    if (options.ex) expires.set(key, Date.now() + options.ex * 1000);
    return 'OK';
  },
  async del(key: string) { return remove(key); },
  async expire(key: string, seconds: number) {
    if (read(key) === null) return 0;
    expires.set(key, Date.now() + seconds * 1000);
    return 1;
  },
  async incr(key: string) {
    const next = Number(read(key) ?? 0) + 1;
    data.set(key, next);
    return next;
  },
  async lpush(key: string, value: unknown) {
    const list = [value, ...((read(key) ?? []) as unknown[])];
    data.set(key, list);
    return list.length;
  },
  async lrange(key: string) { return (read(key) ?? []) as unknown[]; }, // always the whole list
  async hgetall(key: string) { return read(key); },
  async hexists(key: string, field: string) { return Object.hasOwn(hash(key), field) ? 1 : 0; },
  async hset(key: string, values: Record<string, unknown>) {
    data.set(key, { ...hash(key), ...copy(values) });
    return Object.keys(values).length;
  },
  async hsetnx(key: string, field: string, value: unknown) {
    if (Object.hasOwn(hash(key), field)) return 0;
    data.set(key, { ...hash(key), [field]: copy(value) });
    return 1;
  },
  async hdel(key: string, field: string) {
    const { [field]: removed, ...rest } = hash(key);
    if (Object.keys(rest).length) data.set(key, rest);
    else remove(key); // Redis drops a hash once it is empty
    return removed === undefined ? 0 : 1;
  },
};

export const fakeRedis = {
  ...commands,
  // Only the chain used by withinLimit()
  multi() {
    const queue: (() => Promise<unknown>)[] = [];
    const chain = {
      set:  (...args: Parameters<typeof commands.set>) => { queue.push(() => commands.set(...args)); return chain; },
      incr: (key: string) => { queue.push(() => commands.incr(key)); return chain; },
      exec: async () => {
        const results = [];
        for (const run of queue) results.push(await run());
        return results;
      },
    };
    return chain;
  },
  clear() { data.clear(); expires.clear(); },
};
