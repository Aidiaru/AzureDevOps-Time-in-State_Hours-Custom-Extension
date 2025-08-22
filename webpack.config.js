const path = require('path');

module.exports = {
  entry: './src/time-in-state-calculator.ts',
  output: {
    filename: 'time-in-state-calculator.js',
    path: path.resolve(__dirname, 'dist'),
    libraryTarget: 'commonjs2'
  },
  resolve: {
    extensions: ['.ts', '.js']
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: 'ts-loader',
        exclude: /node_modules/
      }
    ]
  },
  externals: {
    'azure-devops-extension-sdk': 'SDK',
    'azure-devops-extension-api': 'API'
  }
};
