FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8080 HOST=0.0.0.0 LEGAJO_MARCA=alere \
    LEGAJO_DEMO_ALOJADA=1 LEGAJO_DEMO_PROVEEDOR=blitz-uppcoder MOODLE_AULA_HABILITADO=1 \
    SKIP_DB_INIT=1 UPLOAD_DIR=/uploads BODY_SIZE_LIMIT=15728640
RUN apt-get update && apt-get install -y --no-install-recommends espeak-ng ca-certificates git python3 \
    && rm -rf /var/lib/apt/lists/* \
    && install -d -o node -g node -m 0700 /var/legajo-demo /uploads \
    && install -m 0444 /dev/null /etc/alere-demo-blitz
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY build/ ./build/
COPY drizzle/ ./drizzle/
COPY scripts/migrate.mjs ./scripts/migrate.mjs
COPY deploy/demo/legajo-init.mjs deploy/demo/blitz-politica.mjs deploy/demo/blitz-iniciar.sh ./deploy/demo/
COPY deploy/demo/revision.py deploy/demo/legajo.py ./deploy/demo/
RUN chmod 0644 package.json package-lock.json \
    && chmod -R u=rwX,go=rX build drizzle scripts deploy
USER node
VOLUME ["/var/legajo-demo","/uploads"]
EXPOSE 8080
ENTRYPOINT ["/bin/sh","/app/deploy/demo/blitz-iniciar.sh"]
CMD []
