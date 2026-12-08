# syntax=docker/dockerfile:1
# Uvmeter backend 生产镜像（Railway 按它构建，见仓库根的 railway.json）。
#
# 构建上下文是仓库根（要带上 Cargo.toml / Cargo.lock 与 crates/）：
#   docker build -f crates/uvmeter-server/Dockerfile .      （或 make backend-image）
#
# 两阶段：build 里编出二进制，运行镜像是 distroless（只有 glibc 与 CA 证书，没有 shell），里面只有一个二进制 /app/uvmeter。
# 迁移是 Rust 代码（crates/uvmeter-server/src/migration，sea-orm-migration），编进二进制，运行时不依赖任何文件。

# ---------- build ----------
# 构建缓存靠 BuildKit 的缓存挂载，不靠层缓存（2026-12-08 用户确认：Railway 两次构建之间不保留 Docker 层缓存）。
# 之前用 cargo-chef 把依赖单独编成一层，层缓存没了它就每次 prepare + cook 全量重编依赖（一分半），白多两步。
# 现在 cargo 的下载目录与 target 目录都挂成缓存：依赖编好后留在缓存里，下次 cargo 按指纹判定没变就复用，
# 只重编本仓几个 crate；改了依赖也只重编变了的那几个。
#
# 缓存 id 的格式是 Railway 规定的 `s/<service id>-<目标路径>`，id 里不能用环境变量（BuildKit 语法不允许），
# 只能把服务 id 写死；换了 Railway 服务（重建、迁项目）要改这两处 id，否则缓存挂不上（构建照样成功，只是每次全量编）。
# 服务 id 不是密钥，只是标识。本地 docker build 也认这个 id，缓存存在本机的 BuildKit 里。
#
# 本仓的 crate 每次都会重编：Railway 每次构建是新 clone，源文件的修改时间都比缓存里的产物新，cargo 按修改时间判定过期。
# 这正是想要的；反过来，若有人用保留旧修改时间的方式（如 rsync -t）还原了旧文件，cargo 会以为没变——Railway 上不会发生。
#
# 用 `server` profile 而不是 release（见根 Cargo.toml 的 [profile.server]）：release 为 wasm 体积开了 fat LTO，最后一步要重做整张依赖图。
FROM rust:1-bookworm AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY crates crates
# 缓存挂载的内容不进镜像层：二进制要在同一个 RUN 里拷到挂载点之外，运行阶段才拿得到
RUN --mount=type=cache,id=s/86f3819c-393a-49c7-aebc-c3f1c1cbec91-/usr/local/cargo/registry,target=/usr/local/cargo/registry \
    --mount=type=cache,id=s/86f3819c-393a-49c7-aebc-c3f1c1cbec91-/app/target,target=/app/target \
    cargo build --profile server -p uvmeter-server --bin uvmeter \
    && cp target/server/uvmeter /app/uvmeter

# ---------- runtime ----------
# cc-debian12：带 glibc 与 libgcc（Rust 默认目标需要），CA 证书给出站 HTTPS（Cloudflare API、Google、Supabase TLS）。
# 与 build 阶段同为 Debian 12（bookworm），glibc 版本对得上。
FROM gcr.io/distroless/cc-debian12:nonroot
WORKDIR /app
COPY --from=build /app/uvmeter /app/uvmeter

# Railway 会注入 PORT，AppConfig 读它（UVMETER_SERVER__LISTEN 优先）；这里给不注入时的缺省，与 dev 一致。
ENV PORT=15200
ENV RUST_LOG=info,sqlx=warn,sea_orm=warn,sea_orm_migration=info
# 日志格式不设：缺省就是带颜色的人读格式（pretty），与开发一致，也与 meme 在 Railway 上的实际输出一致
# （`时间 [INFO] [request id] [Context] 正文`，Railway 按 ANSI 颜色码渲染）。2026-12-08 前这里设的是 json，
# Railway 拿到 JSON 会吃掉级别、把 request id 挪到字段里、正文没有颜色，与 meme 对不上（用户）。见 uvmeter-infra 的 logging.rs。
EXPOSE 15200

# 缺省角色 all：serve + consume（含分区巡检）同一个进程，单实例部署。量大时拆成两个 Railway 服务，各自覆盖启动命令。
ENTRYPOINT ["/app/uvmeter"]
CMD ["all"]
