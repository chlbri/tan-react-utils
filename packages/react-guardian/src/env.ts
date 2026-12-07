/**
 * Record of environment variables provided by a runtime or a bundler.
 *
 * A value is `undefined` when the variable is not defined in that source.
 */
type EnvRecord = Record<string, string | undefined>;

/**
 * Returns the Node.js environment record.
 *
 * @returns The `process.env` record, or `undefined` outside Node.js.
 */
function getProcessEnv(): EnvRecord | undefined {
  return (globalThis as typeof globalThis & { process?: { env?: EnvRecord } })
    .process?.env;
}

/**
 * Returns the bundler-provided environment record.
 *
 * @returns The `import.meta.env` record, or `undefined` outside a Vite build.
 */
function getViteEnv(): EnvRecord | undefined {
  return (import.meta as ImportMeta & { env?: EnvRecord }).env;
}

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
  return getProcessEnv()?.[name] ?? getViteEnv()?.[name];
}

/**
 * Reads every non-empty environment variable whose name starts with a prefix.
 *
 * Sources are read in order, so `process.env` takes precedence over
 * `import.meta.env` for a given name. Equal values declared by several variables
 * are returned only once.
 *
 * @param prefix - Prefix shared by the environment variable names.
 * @param sources - Environment records to read, in priority order. Defaults to the
 *   Node.js runtime and the bundler-provided record.
 *
 * @returns The distinct non-empty values, in declaration order.
 */
export function readEnvs(
  prefix: string,
  sources: readonly (EnvRecord | undefined)[] = [getProcessEnv(), getViteEnv()],
): string[] {
  const names = new Set(sources.flatMap(source => Object.keys(source ?? {})));
  const values = new Set<string>();

  for (const name of names) {
    if (!name.startsWith(prefix)) continue;

    const value = sources.reduce<string | undefined>(
      (found, source) => found ?? source?.[name],
      undefined,
    );
    if (value) values.add(value);
  }

  return [...values];
}
