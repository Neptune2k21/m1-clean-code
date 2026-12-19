param(
    [ValidateSet('install', 'dev', 'start', 'debug', 'build', 'start-prod',
        'test', 'test-watch', 'test-cov', 'test-e2e', 'lint', 'format', 'check', 'clean')]
    [string]$Command = 'install'
)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    switch ($Command) {
        'install'    { pnpm.cmd install }
        'dev'        { npm.cmd --prefix src/api run start:dev }
        'debug'      { npm.cmd --prefix src/api run start:debug }
        'start-prod' {
            npm.cmd run build
            if ($LASTEXITCODE -eq 0) { npm.cmd --prefix src/api run start:prod }
        }
        'test-watch' { npm.cmd --prefix src/api run test:watch }
        'test-cov'   { npm.cmd run test:cov }
        'test-e2e'   { npm.cmd run test:e2e }
        'check' {
            foreach ($task in 'lint', 'test', 'build') {
                npm.cmd run $task
                if ($LASTEXITCODE -ne 0) { break }
            }
        }
        'clean' {
            foreach ($dir in 'src/api/dist', 'src/api/coverage', 'src/client/dist', 'src/client/coverage') {
                if (Test-Path -LiteralPath $dir) {
                    Remove-Item -LiteralPath $dir -Recurse -Force
                }
            }
            return
        }
        default { npm.cmd run $Command }
    }
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
