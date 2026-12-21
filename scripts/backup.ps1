& {
    $ErrorActionPreference = 'Stop'
    $log = New-Object 'System.Collections.Generic.List[string]'
    $started = Get-Date
    $temp = $null

    function Log($message) {
        $line = [string]$message
        $log.Add($line)
        Write-Host $line
    }

    function Docker {
        $output = @(& docker.exe @args 2>&1)
        $code = $LASTEXITCODE
        foreach ($line in $output) { Log $line }
        if ($code -ne 0) {
            throw "Docker exit code: $code"
        }
    }

    try {
        $container = 'adamo-em-natal-api-1'
        $dir = 'E:\backups\adamo-em-natal'
        $stamp = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
        $temp = "/tmp/adamo-backup-$stamp.sqlite3"
        $dest = Join-Path $dir "adamo-$stamp.sqlite3"

        New-Item -ItemType Directory -Path $dir -Force |
            Out-Null

        $code = @"
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(
    'file:/data/adamo.sqlite3?mode=ro',
    uri=True, timeout=15
)) as source:
    with closing(sqlite3.connect('$temp')) as target:
        source.backup(target)
        result = target.execute(
            'PRAGMA integrity_check'
        ).fetchall()
        if result != [('ok',)]:
            raise RuntimeError('Integrity check failed')
        print('SQLITE INTEGRITY: OK')
"@

        Log 'Criando snapshot consistente'
        Docker exec $container python -c $code

        Log 'Copiando backup para o host'
        Docker cp "${container}:${temp}" $dest

        $file = Get-Item $dest
        if ($file.Length -le 0) {
            throw 'Backup vazio.'
        }

        Log "BACKUP: $dest"
        Log "BYTES: $($file.Length)"
        Log "SHA256: $((Get-FileHash $dest -Algorithm SHA256).Hash)"
        Log 'BACKUP: OK'
    }
    catch {
        Log "ERRO: $($_.Exception.Message)"
        throw
    }
    finally {
        if ($temp) {
            try {
                Docker exec $container python -c "import os; p='$temp'; os.path.exists(p) and os.remove(p)"
            }
            catch {
                Log "AVISO LIMPEZA: $($_.Exception.Message)"
            }
        }

        Log "DURACAO: $((Get-Date) - $started)"
        Set-Clipboard -Value ($log -join "`r`n")
    }
}