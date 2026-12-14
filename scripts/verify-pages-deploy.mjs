const DEFAULT_BASE_URL = 'https://rhpiyas.github.io/chobi-craft';
const rawBase = (process.argv[2] || process.env.PAGES_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');

function buildExpectedUrls() {
  const urls = [
    '/',
    '/index.html',
    '/favicon.svg',
    '/assets/logos/chobi-craft-logo.svg',
    '/assets/models/hand_landmarker.task',
    '/assets/models/wasm/vision_wasm_internal.wasm',
  ];
  for (const diff of ['easy', 'medium', 'hard']) {
    for (let i = 1; i <= 10; i += 1) {
      urls.push(`/assets/puzzles/${diff}/level-${String(i).padStart(2, '0')}.webp`);
    }
  }
  return urls;
}

async function fetchResource(path, { text = false, acceptEncoding } = {}) {
  const target = `${rawBase}${path}`;
  const headers = {
    'Cache-Control': 'no-cache, no-store',
    Pragma: 'no-cache',
  };
  if (acceptEncoding) {
    headers['Accept-Encoding'] = acceptEncoding;
  }
  const res = await fetch(target, { headers });
  const buf = await res.arrayBuffer();
  return {
    path,
    status: res.status,
    bytes: buf.byteLength,
    age: res.headers.get('age'),
    lastModified: res.headers.get('last-modified'),
    bodyText: text ? new TextDecoder().decode(buf) : null,
  };
}

function extractBundlePaths(html) {
  const matches = [...html.matchAll(/(?:src|href)="\.?\/(assets\/[^"]+)"/g)];
  return [...new Set(matches.map((m) => `/${m[1]}`))];
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function verifyOnce() {
  const [indexRes, indexIdentityRes] = await Promise.all([
    fetchResource('/', { text: true, acceptEncoding: 'gzip, deflate, br, zstd' }),
    fetchResource('/', { text: true, acceptEncoding: 'identity' }),
  ]);
  if (
    indexRes.status !== 200 ||
    indexRes.bytes === 0 ||
    !indexRes.bodyText.includes('id="app"') ||
    indexIdentityRes.status !== 200 ||
    indexIdentityRes.bytes === 0 ||
    !indexIdentityRes.bodyText.includes('id="app"')
  ) {
    return {
      ok: false,
      failures: [
        `Root "/" invalid: gzip(status=${indexRes.status} bytes=${indexRes.bytes} age=${indexRes.age}) identity(status=${indexIdentityRes.status} bytes=${indexIdentityRes.bytes} age=${indexIdentityRes.age})`,
      ],
      checked: 2,
    };
  }

  const bundleUrls = extractBundlePaths(indexRes.bodyText);
  if (bundleUrls.length === 0) {
    return {
      ok: false,
      failures: ['No built JS/CSS bundle URLs found inside root index.html'],
      checked: 1,
    };
  }

  const allUrls = [...new Set([...buildExpectedUrls(), ...bundleUrls])];
  const results = await Promise.all(allUrls.map((u) => fetchResource(u)));
  const failures = results
    .filter((r) => r.status !== 200 || r.bytes <= 0)
    .map(
      (r) =>
        `${r.path}: status=${r.status} bytes=${r.bytes} age=${r.age} lastmod=${r.lastModified}`
    );

  return {
    ok: failures.length === 0,
    failures,
    checked: results.length,
  };
}

async function main() {
  const maxAttempts = 4;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const result = await verifyOnce();
    if (result.ok) {
      console.warn(
        `Verified ${result.checked} deployed Pages resources cleanly on attempt ${attempt}.`
      );
      return;
    }
    console.error(`Attempt ${attempt}/${maxAttempts} failures:`, result.failures);
    if (attempt < maxAttempts) {
      await sleep(8000);
    }
  }
  process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
