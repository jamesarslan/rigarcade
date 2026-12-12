FROM rust:1-bookworm AS engine
WORKDIR /work
COPY Cargo.toml Cargo.lock ./
COPY src/server.rs ./src/
RUN cargo build --locked --release --bin rigarcade

FROM node:24-bookworm-slim AS web
WORKDIR /work
COPY package.json package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY . .
RUN npm run build

FROM debian:bookworm-slim
WORKDIR /app
COPY --from=engine /work/target/release/rigarcade /usr/local/bin/rigarcade
COPY --from=web /work/dist ./dist
ENV RIGARCADE_BIND=0.0.0.0:8317
EXPOSE 8317
USER 65532:65532
ENTRYPOINT ["rigarcade"]
