/* Links inside the site, in the visitor's language. */

import { type Locale, localizeHref } from '#lib/paraglide/runtime.js'

/** The address of a page in a language, the current one unless told otherwise. A home page comes back without the trailing slash, which would cost a redirect. */
export const pageHref = (path: string, locale?: Locale) => localizeHref(path, { locale }).replace(/(.)\/$/, '$1')
