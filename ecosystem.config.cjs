module.exports = {
  apps: [
    {
      name: "nenodoc-website",
      script: "./.output/server/index.mjs",
      cwd: "/var/www/nenodoc-website",
      env: {
        PORT: 4500,
        NODE_ENV: "production",
        SUPABASE_URL: "https://edspibbfylvjvoedlgjg.supabase.co",
        SUPABASE_SERVICE_ROLE_KEY: "PASTE_YOUR_SERVICE_ROLE_KEY_HERE"
      }
    }
  ]
};

