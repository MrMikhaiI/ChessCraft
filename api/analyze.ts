import type { VercelRequest, VercelResponse } from '@vercel/node';

const ANALYSIS_API_URL =
  'https://chesscraft-lgdc.onrender.com/api/analyze';

function readRawBody(req: VercelRequest): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];

    req.on('data', (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });

    req.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf8'));
    });

    req.on('error', reject);
  });
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ detail: 'Method Not Allowed' });
  }

  const apiKey = process.env.ANALYSIS_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      detail: 'ANALYSIS_API_KEY is not configured',
    });
  }

  try {
    const rawBody = await readRawBody(req);

    const response = await fetch(ANALYSIS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
      },
      body: rawBody,
    });

    const text = await response.text();

    let data: unknown;

    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }

    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Analysis proxy error:', error);

    return res.status(502).json({
      detail: 'Failed to connect to analysis backend',
    });
  }
}