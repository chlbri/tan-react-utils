import { getCode } from '@bemedev/react-guardian';
import { useEffect, useState } from 'react';

/**
 * Displays the decrypted code stored in `sessionStorage`.
 *
 * @returns The session code paragraph.
 *
 * @see {@linkcode getCode}
 */
export function SessionCode() {
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getCode().then(value => {
      if (active) setCode(value);
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <p>
      Decrypted session code: <code>{code ?? 'not connected'}</code>
    </p>
  );
}
