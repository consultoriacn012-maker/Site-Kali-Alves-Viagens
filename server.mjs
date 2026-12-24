import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const app = express();
const dist = fileURLToPath(new URL('./dist/', import.meta.url));
const port = Number(process.env.PORT || 10000);
app.disable('x-powered-by');
app.get('/healthz', (_req, res) => res.status(200).send('ok'));
app.use(express.static(dist, { index:'index.html', setHeaders(res,file){if(file.includes(path.sep+'assets'+path.sep)||file.includes(path.sep+'photos'+path.sep))res.setHeader('Cache-Control','public, max-age=604800, immutable');else if(file.endsWith('.html'))res.setHeader('Cache-Control','no-cache');} }));
app.get('*', (req, res) => {
  if (req.accepts('html')) return res.sendFile(path.join(dist, 'index.html'));
  res.sendStatus(404);
});
app.listen(port, '0.0.0.0', () => console.log('Kali Alves Destinos website listening on port '+port));
