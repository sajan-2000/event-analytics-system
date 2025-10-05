module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  clearMocks: true,
  verbose: true,
  collectCoverageFrom: [
    'controllers/**/*.js',
    'services/**/*.js'
  ]
};
