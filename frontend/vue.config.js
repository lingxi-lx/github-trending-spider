const os = require('os');

function isMacPlatform() {
  try {
    return os.platform() === 'darwin';
  } catch (e) {
    return false;
  }
}

// 只有明确识别为 macOS 才默认连远程线上 API；其他平台或识别失败一律连本地后端。
// 显式设置 API_PROXY_TARGET 时优先级最高。
const API_PROXY_TARGET =
  process.env.API_PROXY_TARGET ||
  (isMacPlatform() ? 'https://www.gdufe888.top' : 'http://localhost:8000');

module.exports = {
  publicPath: '/ai/',
  devServer: {
    host: 'localhost',
    port: 8080,
    allowedHosts: 'all',
    proxy: {
      '/api': {
        target: API_PROXY_TARGET,
        changeOrigin: true
      }
    }
  }
};
