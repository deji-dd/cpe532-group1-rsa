module.exports = {
  apps: [
    {
      name: "rsa-spa",
      script: "bun",
      args: "run preview",
      interpreter: "none",
      autorestart: true,
      watch: false,
      max_memory_restart: "150M",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
