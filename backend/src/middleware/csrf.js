export function requireTrustedOrigin(allowedOrigins) {
  return (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

    const origin = req.get('origin');
    const fetchSite = req.get('sec-fetch-site');
    if (!origin || !allowedOrigins.includes(origin) || fetchSite === 'cross-site') {
      return res.status(403).json({ message: 'Request origin is not allowed.' });
    }
    next();
  };
}
