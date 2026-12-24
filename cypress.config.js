const { defineConfig } = require('cypress');
module.exports = defineConfig({ video: true, videoCompression: 23, viewportWidth: 1280, viewportHeight: 720, e2e: { supportFile: false, fixturesFolder: false } });
