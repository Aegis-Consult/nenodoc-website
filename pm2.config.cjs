// PM2 ecosystem for nenodoc-website.
//
// This file is rsynced into each release directory and read by the inline
// activation script in .github/workflows/deploy.yml via
// `pm2 startOrReload /home/ubuntu/nenodoc-website/current/pm2.config.cjs`.
//
// Environment variables are loaded from /home/ubuntu/nenodoc-website/.env
// before PM2 is called with --update-env, so there is deliberately no
// secret material here.

module.exports = {
  apps: [
    {
      name: 'nenodoc-website',
      script: '.output/server/index.mjs',
      cwd: '/home/ubuntu/nenodoc-website/current',
      exec_mode: 'fork',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '400M',
      time: true,
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
