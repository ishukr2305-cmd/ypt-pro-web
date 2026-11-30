module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });

  try {
    const { host = 'https://pi.tgclab.com', path, method = 'GET', jwt, body } = req.body || {};

    // Safety check: only allow official YPT servers
    const ALLOWED_HOSTS = ['https://pi.tgclab.com'];
    if (!ALLOWED_HOSTS.includes(host)) {
      return res.status(400).json({ error: 'Host not allowed' });
    }
    if (!path || typeof path !== 'string' || !path.startsWith('/') || path.includes('..')) {
      return res.status(400).json({ error: 'Invalid path' });
    }

    const headers = {
      'Content-Type': 'application/json',
      'Accept-Encoding': 'gzip',
      'User-Agent': 'Dart/3.11 (dart:io)'
    };
    if (jwt) headers['authorization'] = `JWT ${jwt}`;

    const upperMethod = method.toUpperCase();
    const upstream = await fetch(`${host}${path}`, {
      method: upperMethod,
      headers,
      body: ['GET', 'HEAD'].includes(upperMethod) || body == null ? undefined : JSON.stringify(body)
    });

    const text = await upstream.text();
    res.status(upstream.status);
    try {
      return res.json(JSON.parse(text));
    } catch {
      return res.send(text);
    }
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Proxy error' });
  }
};
