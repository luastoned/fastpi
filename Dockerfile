# -- build stage --
FROM node:24-slim AS build

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --non-interactive

COPY . .
RUN yarn build

# -- production stage --
FROM node:24-slim

WORKDIR /app

ENV NODE_ENV=production

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --non-interactive --production && yarn cache clean

COPY --from=build /app/dist ./dist

USER node

CMD ["node", "dist/app.js"]
