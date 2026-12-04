module.exports = {
  webpack: {
    configure: (config) => {
      // 避免解析 node_modules 里缺失的 source map（如 timeago.js 引用了未发布的 .ts 源文件）
      const rule = config.module.rules.find(
        (r) => r && r.enforce === 'pre' && r.loader && String(r.loader).includes('source-map-loader')
      );
      if (rule) {
        rule.exclude = /node_modules|@babel(?:\/|\\{1,2})runtime/;
      }
      return config;
    },
  },
};
