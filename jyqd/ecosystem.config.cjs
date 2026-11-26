module.exports = {
  apps: [
    {
      name: 'yjhk-web',
      cwd: __dirname,
      script: 'server/index.mjs',
      env: {
        NITRO_PORT: '3002',
        PORT: '3002'
      }
    }
  ]
}
