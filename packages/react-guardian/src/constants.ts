/** Name of the `.env` variable holding the expected access code. */
export const CODE_ENV = 'BEMEDEV_CODE_ENV';

/** Key used to persist the access code in `sessionStorage`. */
export const SESSION_KEY = 'bemedev:react-guardian:code';

/** Key used to persist the access code in `document.cookie`. */
export const COOKIE_KEY = 'bemedev_react_guardian_code';

/** Query parameter carrying the code during a seamless connection. */
export const CODE_PARAM = 'code';

/** Query parameter carrying the page to open after a connection. */
export const REDIRECT_PARAM = 'redirect';

/** Value stored when the website has no access code configured. */
export const OPEN_CODE = 'bemedev:open';

/** Default page opened after a successful connection. */
export const DEFAULT_REDIRECT = '/';

/** Secret used to derive the AES-GCM session key. */
export const ENCRYPTION_SECRET = 'bemedev:react-guardian:v1';

/** AES-GCM encryption algorithm. */
export const ENCRYPTION_ALGORITHM = 'AES-GCM';

/** Length of the AES-GCM initialization vector, in bytes. */
export const IV_LENGTH = 12;
