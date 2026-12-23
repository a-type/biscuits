export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		if (url.pathname !== '/manifest.webmanifest' || request.method !== 'GET') {
			return env.ASSETS.fetch(request);
		}

		// Fetch the complete build artifact, without client validators or ranges.
		const asset = await env.ASSETS.fetch(new URL(url.pathname, url));
		if (!asset.ok) return asset;

		const manifest = await asset.json<Record<string, unknown>>();
		const dark = request.headers
			.get('Cookie')
			?.split(';')
			.some((cookie) => cookie.trim() === 'gnocchi-mode=dark');
		return Response.json(
			{
				...manifest,
				theme_color: dark ? '#000000' : '#ffffff',
				background_color: dark ? '#000000' : '#fdfdff',
			},
			{
				headers: {
					'Content-Type': 'application/manifest+json',
					'Cache-Control': 'private, no-store',
					Vary: 'Cookie',
				},
			},
		);
	},
} satisfies ExportedHandler<Env>;
