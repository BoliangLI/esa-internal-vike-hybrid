import type { Config } from 'vike/types';

export default {
  clientRouting: false,
  clientHooks: true,
  passToClient: ['data', 'fieldGuideTitle'],
} satisfies Config;

declare global {
  namespace Vike {
    interface PageContext { fieldGuideTitle?: string }
  }
}
