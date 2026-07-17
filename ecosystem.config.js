module.exports = {
  apps: [
    {
      name: "rsa-streamlit",
      script: "python3",
      args: "-m streamlit run app.py --server.port 8501 --server.headless true",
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
