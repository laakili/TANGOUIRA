// Configuration PM2 : pm2 start deploy/ecosystem.config.cjs
// Les secrets sont lus depuis .env.production.local (voir DEPLOIEMENT.md).
module.exports = {
  apps: [
    {
      name: "tangouira",
      cwd: __dirname + "/..",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      env: { NODE_ENV: "production" },
      instances: 1, // une seule instance : la base SQLite et les limites anti-abus sont locales au processus
      max_memory_restart: "700M",
      time: true,
    },
  ],
};
