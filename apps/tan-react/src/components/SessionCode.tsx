import { useCode } from '../services/guardian';

/**
 * Displays the decrypted code stored in the selected browser storage.
 *
 * @returns The session code paragraph.
 *
 * @see {@linkcode useCode}
 */
export function SessionCode() {
  const code = useCode();

  return (
    <p>
      Decrypted session code: <code>{code ?? 'not connected'}</code>
    </p>
  );
}
