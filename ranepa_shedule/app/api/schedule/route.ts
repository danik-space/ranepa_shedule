import { NextRequest, NextResponse } from 'next/server';

// Апстрим института принимает HTTP; Node отклоняет их TLS как устаревший протокол.
const BASE_URL = 'http://services.niu.ranepa.ru';

const ALLOWED_ENDPOINTS = [
  'teacher/teachersAndGroupsList',
  'group/getSchedule',
  'teacher/getSchedule',
] as const;

const ENDPOINT_PATTERN = /^[a-zA-Z0-9/_-]+$/;
const MAX_BODY_SIZE = 262144;

function validateEndpoint(endpoint: string | null): NextResponse | string {
  if (!endpoint) {
    return NextResponse.json({ error: 'Missing endpoint parameter' }, { status: 400 });
  }
  if (!ENDPOINT_PATTERN.test(endpoint)) {
    return NextResponse.json({ error: 'Invalid endpoint format' }, { status: 400 });
  }
  if (!ALLOWED_ENDPOINTS.includes(endpoint as (typeof ALLOWED_ENDPOINTS)[number])) {
    return NextResponse.json({ error: 'Endpoint not allowed' }, { status: 403 });
  }
  return endpoint;
}

async function proxyResponse(response: Response) {
  if (!response.ok) {
    return NextResponse.json(
      { error: `API error: ${response.status}` },
      { status: response.status },
    );
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await response.json();
    return NextResponse.json(data);
  }

  const text = await response.text();
  return NextResponse.json(text);
}

export async function GET(request: NextRequest) {
  const endpoint = validateEndpoint(new URL(request.url).searchParams.get('endpoint'));
  if (endpoint instanceof NextResponse) return endpoint;

  try {
    const response = await fetch(`${BASE_URL}/API/public/${endpoint}`, {
      method: 'GET',
      headers: {
        Accept: '*/*',
        'Accept-Encoding': 'gzip, deflate',
      },
      cache: 'no-store',
    });
    return proxyResponse(response);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const contentLength = request.headers.get('content-length');
  if (contentLength && Number(contentLength) > MAX_BODY_SIZE) {
    return NextResponse.json({ error: 'Request body too large' }, { status: 413 });
  }

  try {
    const body = await request.text();
    if (body.length > MAX_BODY_SIZE) {
      return NextResponse.json({ error: 'Request body too large' }, { status: 413 });
    }

    const endpoint = validateEndpoint(new URL(request.url).searchParams.get('endpoint'));
    if (endpoint instanceof NextResponse) return endpoint;

    const response = await fetch(`${BASE_URL}/API/public/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: '*/*',
        'Accept-Encoding': 'gzip, deflate',
      },
      body,
      cache: 'no-store',
    });
    return proxyResponse(response);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
