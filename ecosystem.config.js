module.exports = {
  apps: [
    {
      name: "rsa-streamlit",
      script: "python3",
      args: "-m streamlit run app.py --server.port 8501 --server.headless true --server.address 0.0.0.0 --server.enableCORS false --server.enableXsrfProtection false",
      interpreter: "none",
      autorestart: true,
      watch: false,
      max_memory_restart: "100M",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
