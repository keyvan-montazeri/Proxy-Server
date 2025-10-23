const http = require('http');
const httpProxy = require('http-proxy');

// Create a proxy server
const proxy = httpProxy.createProxyServer({});

// Create a target server (the backend application)
const targetServer = http.createServer((req, res) => {
    let body = [];
    req.on('data', (chunk) => {
        body.push(chunk);
    }).on('end', () => {
        body = Buffer.concat(body).toString();
        console.log('Target server received body:', body);
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end(`Hello from target! You sent: ${body}`);
    });
});

targetServer.listen(5050, () => {
    console.log('Target server listening on port 5050');
});

// Create the reverse proxy server
const proxyServer = http.createServer((req, res) => {
    // Buffer the request body before forwarding
    proxy.web(req, res, { 
        target: 'http://127.0.0.1:5050',
        buffer: req.body // This option buffers the request body
    });
});

proxyServer.listen(8080, () => {
    console.log('Proxy server listening on port 8080');
});

// Example of how to send a request to the proxy
// You can use tools like curl or Postman to send a POST request to http://localhost:8080
// with a body, and the proxy will buffer it before sending to the target.
//     curl -X POST -H "Content-Type: text/plain" -d "This is a test message." http://localhost:8080
