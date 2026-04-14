# -- build stage --
FROM node:24-slim AS build

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn --pure-lockfile --ignore-engines

COPY . .
RUN yarn build

# -- production stage --
FROM node:24-slim

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn --pure-lockfile --ignore-engines --production && yarn cache clean

COPY --from=build /app/dist ./dist

CMD ["node", "dist/app.js"]