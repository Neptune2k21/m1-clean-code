# à verifier script écrit avec l'aide de l'IA pour les autres sur windows mais je ne sais pas si ça fonctionne vraiment et mdr si c'est vraiment utile
# Utilisation : .\make.ps1 <commande>   (ex. .\make.ps1 dev)

param(
    [Parameter(Position = 0)]
    [ValidateSet('install', 'dev', 'start', 'debug', 'build', 'start-prod',
                 'test', 'test-watch', 'test-cov', 'test-e2e', 'lint', 'archi', 'format',
                 'check', 'clean')]
    [string]$Command = 'install'
)

$ErrorActionPreference = 'Stop'
$ApiDir = Join-Path $PSScriptRoot 'src/api'

function Invoke-Pnpm {
    param([string[]]$Arguments)
    pnpm --dir $ApiDir @Arguments
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

switch ($Command) {
    'install'    { Invoke-Pnpm 'install' }
    'dev'        { Invoke-Pnpm 'run', 'start:dev' }
    'start'      { Invoke-Pnpm 'run', 'start' }
    'debug'      { Invoke-Pnpm 'run', 'start:debug' }
    'build'      { Invoke-Pnpm 'run', 'build' }
    'start-prod' { Invoke-Pnpm 'run', 'build'; Invoke-Pnpm 'run', 'start:prod' }
    'test'       { Invoke-Pnpm 'run', 'test' }
    'test-watch' { Invoke-Pnpm 'run', 'test:watch' }
    'test-cov'   { Invoke-Pnpm 'run', 'test:cov' }
    'test-e2e'   { Invoke-Pnpm 'run', 'test:e2e' }
    'lint'       { Invoke-Pnpm 'run', 'lint' }
    'archi'      { Invoke-Pnpm 'run', 'archi' }
    'format'     { Invoke-Pnpm 'run', 'format' }
    'check'      { Invoke-Pnpm 'run', 'lint'; Invoke-Pnpm 'run', 'archi'; Invoke-Pnpm 'run', 'test'; Invoke-Pnpm 'run', 'build' }
    'clean'      {
        Remove-Item -Recurse -Force -ErrorAction SilentlyContinue `
            (Join-Path $ApiDir 'dist'), (Join-Path $ApiDir 'coverage')
    }
}
