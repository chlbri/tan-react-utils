/** A simple record of environment variables. */
type EnvRecord = Record<string, string | undefined>;

/**
 * Reads an environment variable from the Node.js runtime first, then from the
 * bundler-provided `import.meta.env` object.
 *
 * The Node.js runtime is authoritative on the server, while `import.meta.env` is the
 * only source available in a Vite client bundle.
 *
 * @param name - Name of the environment variable to read.
 *
 * @returns The environment variable value, or `undefined` when it is not defined.
 */
export function readEnv(name: string): string | undefined {
  const processEnv = (
    globalThis as typeof globalThis & { process?: { env?: EnvRecord } }
  ).process?.env;

  const viteEnv = (import.meta as ImportMeta & { env?: EnvRecord }).env;

  return processEnv?.[name] ?? viteEnv?.[name];
}
