module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/docs/**',
    '!src/infrastructure/database/**',
  ],
  coverageDirectory: 'coverage',
  coverageThreshold: { global: { statements: 40, branches: 40, functions: 40, lines: 40 } },
};
