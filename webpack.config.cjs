// webpack.scripts.config.cjs
const path = require('path')

const root = __dirname
const entryDir = path.resolve(root, 'scripts')
const outputDir = path.resolve(
  root,
  'extensions/custom-paypal-extension/assets'
)

module.exports = {
  mode: 'development',
  optimization: { minimize: false },
  devtool: false,
  target: ['web', 'es5'], // thay đổi nếu bạn chỉ cần ES2018+
  entry: path.join(entryDir, 'index.js'),
  output: {
    path: outputDir,
    filename: 'import-product-app.js',
    clean: false,
  },
  resolve: {
    extensions: ['.js'],
    alias: {
      scripts: path.resolve(__dirname, 'scripts'),
    },
  },
}