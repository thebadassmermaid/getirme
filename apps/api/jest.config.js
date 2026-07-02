module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  moduleNameMapper: {
    "^@getirme/domain$": "<rootDir>/../../packages/domain/src",
    "^@getirme/config$": "<rootDir>/../../packages/config/src",
  },
};
