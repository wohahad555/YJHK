if (!process.env.NITRO_PORT && !process.env.PORT) {
  process.env.NITRO_PORT = '3002'
}

await import('../.output/server/index.mjs')
