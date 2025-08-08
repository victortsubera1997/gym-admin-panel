TLS for local/dev

1) Install mkcert (macOS):
   brew install mkcert nss
   mkcert -install

2) Generate local certs into nginx/certs:
   mkdir -p nginx/certs
   mkcert -key-file nginx/certs/dev.key -cert-file nginx/certs/dev.crt localhost 127.0.0.1 ::1

3) Start stack:
   docker compose up -d

4) Open https://localhost (accept local certificate).


