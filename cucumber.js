module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: [
      'src/hooks/hooks.ts',
      'src/test/ui/steps/**/*.ts'
    ],
    paths: ['src/test/ui/features/**/*.feature'],
    format: [
      'progress',
     'json:test-results/cucumber-report.json',
     'rerun:rerun.txt'
    ],
    parallel: 1
  }
};