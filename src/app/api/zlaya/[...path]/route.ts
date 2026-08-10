import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function backendBase() {
  const raw = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:4000').trim();
  // Prefer 127.0.0.1 over localhost to avoid IPv6 (::1) connection failures on Windows.
  const base = (raw || 'http://127.0.0.1:4000').replace(/\/$/, '');
  return base.replace('://localhost', '://127.0.0.1');
}

async function fetchUpstream(target: string, init: RequestInit, attempts = 2) {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fetch(target, init);
    } catch (err) {
      lastErr = err;
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw lastErr;
}

async function proxy(req: NextRequest, ctx: { params: { path: string[] } }) {
  const parts = ctx.params.path || [];
  const targetPath = parts.join('/');
  const search = req.nextUrl.search || '';
  const target = `${backendBase()}/api/${targetPath}${search}`;

  const headers = new Headers();
  const contentType = req.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);

  const init: RequestInit = {
    method: req.method,
    headers,
    cache: 'no-store',
  };

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = await req.text();
  }

  try {
    const upstream = await fetchUpstream(target, init);
    const body = await upstream.arrayBuffer();
    const out = new NextResponse(body, { status: upstream.status });
    const ct = upstream.headers.get('content-type');
    if (ct) out.headers.set('content-type', ct);
    return out;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'proxy_failed';
    return NextResponse.json(
      {
        error: 'backend_unreachable',
        message,
        target,
        hint: 'Start the backend on port 4000 (cd Zlaya_backend && npm run dev).',
      },
      { status: 502 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
