// Optional loopback server for the module entry and the frame capture API.
// Opening index.html directly uses the bundled build and needs no server.
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');

const host = '127.0.0.1';
const port = Number(process.argv[2] || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new RangeError('Provide a port between 1 and 65535.');
}

const files = new Map();
function publish(name) {
  files.set('/' + name, path.join(__dirname, name));
}
for (const file of ['index.html', 'offline.js', 'README.md', 'vendor/LICENSE']) publish(file);
for (const dir of ['src', 'vendor']) {
  const entries = fs.readdirSync(path.join(__dirname, dir), { withFileTypes: true });
  for (const file of entries) {
    if (file.isFile() && file.name.endsWith('.js')) publish(dir + '/' + file.name);
  }
}
files.set('/', files.get('/index.html'));
const types = { '.js': 'text/javascript', '.html': 'text/html', '.md': 'text/plain' };
const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const file = files.get(req.url.split('?')[0]);
  if (!file) {
    res.writeHead(404).end();
    return;
  }
  fs.readFile(file, (error, data) => {
    if (error) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': (types[path.extname(file)] || 'text/plain') + '; charset=utf-8',
      'Content-Length': data.length,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
});
server.on('error', err => {
  if (err.code !== 'EADDRINUSE') throw err;
  console.error('Port ' + port + ' is busy. Specify another port with node serve.cjs <port>.');
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log('汐见港   http://' + host + ':' + port + '/index.html');
  console.log('漫游     http://' + host + ':' + port + '/index.html#tour');
  console.log('细节     http://' + host + ':' + port + '/index.html#details');
  console.log('港猫     http://' + host + ':' + port + '/index.html#cat');
  console.log('民居     http://' + host + ':' + port + '/index.html#homes');
});

