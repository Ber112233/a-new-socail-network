import { Amplify } from 'aws-amplify'
import { generateClient } from 'aws-amplify/api'

/**
 * `amplifyconfiguration.json` is written by `amplify push` and is git-ignored.
 * Using `import.meta.glob` means the build does NOT fail when the file is
 * absent (e.g. before you have provisioned the backend) — the app just runs
 * in an unconfigured state and logs a warning.
 */
const configModules = import.meta.glob('./amplifyconfiguration.json', {
  eager: true,
}) as Record<string, { default: Record<string, unknown> }>

let configured = false

export function configureAmplify(): void {
  if (configured) return
  const mod = configModules['./amplifyconfiguration.json']
  if (mod?.default) {
    Amplify.configure(mod.default)
    configured = true
  } else {
    // eslint-disable-next-line no-console
    console.warn(
      '[Amplify] amplifyconfiguration.json not found. Run `amplify push` and ' +
        '`amplify codegen` to generate the backend config. GraphQL calls will fail until then.',
    )
  }
}

/** Shared GraphQL client (Cognito User Pool auth). */
export const client = generateClient()
