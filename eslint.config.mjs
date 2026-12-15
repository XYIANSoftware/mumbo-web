import { defineConfig, globalIgnores } from 'eslint/config'
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'

export default defineConfig([
	...nextCoreWebVitals,
	{
		rules: {
			// Fires on normal async fetch + setState in useEffect; keep fetch-on-mount.
			'react-hooks/set-state-in-effect': 'off',
		},
	},
	globalIgnores(['playwright-report/**', 'test-results/**']),
])
