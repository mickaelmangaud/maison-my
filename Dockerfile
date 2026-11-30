# base node image

FROM node:22-bookworm-slim AS base

# set for base and all layer that inherit from it

ENV NODE_ENV production

# Yarn is provided by corepack; the version comes from package.json (packageManager)

RUN corepack enable

# Install all node_modules, including dev dependencies

FROM base AS deps

WORKDIR /myapp

ADD package.json yarn.lock .yarnrc.yml ./
RUN corepack install
RUN yarn install --immutable

# Setup production node_modules

FROM base AS production-deps

WORKDIR /myapp

ADD package.json yarn.lock .yarnrc.yml ./
RUN corepack install
RUN yarn workspaces focus --all --production

# Build the app

FROM base AS build

WORKDIR /myapp

COPY --from=deps /myapp/node_modules /myapp/node_modules

ADD . .
RUN DOCKER_BUILD=1 yarn build

# Finally, build the production image with minimal footprint

FROM base

WORKDIR /myapp

COPY --from=production-deps /myapp/node_modules /myapp/node_modules

COPY --from=build /myapp/build /myapp/build
COPY --from=build /myapp/public /myapp/public
ADD package.json ./

# Run the server directly so the runtime image never needs to download Yarn
CMD ["node_modules/.bin/remix-serve", "build/server/index.js"]
