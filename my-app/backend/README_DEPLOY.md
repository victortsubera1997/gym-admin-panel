Deployment (Backend)

Env (.env in backend/)

MONGODB_URI=...
JWT_SECRET=...
PORT=5050

Run

npm install
npm run start

Docker

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
ENV NODE_ENV=production
EXPOSE 5050
CMD ["node","server.js"]

Reverse proxy example (Nginx)

location /api/ {
  proxy_pass http://127.0.0.1:5050/;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}


