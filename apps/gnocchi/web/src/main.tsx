import { requestPersistentStorage } from '@/lib/platform.js';
import { getResolvedColorMode, subscribeToColorModeChange } from '@a-type/ui';
import '@a-type/ui/main.css';
import '@biscuits/client/global.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App.js';
import { attachToPwaEvents } from './pwaEventListener.js';

function syncManifestColorMode() {
	const mode = getResolvedColorMode();
	document.cookie = `gnocchi-mode=${mode}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;

	// Prompt Chrome to request the manifest again after the cookie changes.
	const manifest = document.querySelector<HTMLLinkElement>(
		'link[rel="manifest"]',
	);
	if (manifest) manifest.href = `/manifest.webmanifest?mode=${mode}`;
}

function main() {
	syncManifestColorMode();
	subscribeToColorModeChange(syncManifestColorMode);
	window
		.matchMedia('(prefers-color-scheme: dark)')
		.addEventListener('change', syncManifestColorMode);

	const root = createRoot(document.getElementById('root')!);
	root.render(
		<StrictMode>
			<App />
		</StrictMode>,
	);
}

main();

attachToPwaEvents();
requestPersistentStorage();

function debugUno() {
	setTimeout(
		() =>
			navigator.clipboard.writeText(
				document.querySelector('[data-vite-dev-id="/__uno.css"]')
					?.textContent ?? 'failed to copy',
			),
		3000,
	);
}
(window as any).debugUno = debugUno;
