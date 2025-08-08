Deployment (Admin Panel)

Build

1) npm install
2) npm run build

The output build/ can be served by any static server (Nginx, Netlify, Vercel).

Nginx example

server {
  listen 80;
  server_name your-domain;

  root /var/www/admin-panel/build;
  index index.html;

  location / {
    try_files $uri /index.html;
  }
}

Local HTTPS (mkcert)

brew install mkcert nss
mkcert -install
mkcert localhost 127.0.0.1 ::1

Serve build/ via a local HTTPS dev server (or use a reverse proxy like Caddy).


