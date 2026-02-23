# sync-fotos.ps1
# Sincroniza fotos da pasta Fotosfuncionarios para public/fotos
# Faz matching pelo primeiro nome do arquivo de foto com o ID do funcionario no data.json

$fotosSource = "C:\Users\claudio.chaves\Documents\Fotosfuncionarios"
$fotasDest   = "C:\Users\admin\Documents\Antigravity\Cadastro Funcionario\public\fotos"
$dataJson    = "C:\Users\admin\Documents\Antigravity\Cadastro Funcionario\src\data.json"

# Carrega data.json
$employees = Get-Content $dataJson -Raw | ConvertFrom-Json

# Funcao: normaliza string para snake_case sem acentos
function Normalize($str) {
    $str = $str.ToLower().Trim()
    # Remove acentos manualmente
    $replacements = @{
        'á'='a';'à'='a';'â'='a';'ã'='a';'ä'='a'
        'é'='e';'è'='e';'ê'='e';'ë'='e'
        'í'='i';'ì'='i';'î'='i';'ï'='i'
        'ó'='o';'ò'='o';'ô'='o';'õ'='o';'ö'='o'
        'ú'='u';'ù'='u';'û'='u';'ü'='u'
        'ç'='c';'ñ'='n'
    }
    foreach ($k in $replacements.Keys) { $str = $str.Replace($k, $replacements[$k]) }
    # Substitui espacos e caracteres especiais por underscore
    $str = $str -replace '[^a-z0-9]', '_'
    # Remove underscores multiplos
    $str = $str -replace '_+', '_'
    $str = $str.Trim('_')
    return $str
}

# Indexa funcionarios por nome normalizado
$empIndex = @{}
foreach ($emp in $employees) {
    $normNome = Normalize($emp.nome)
    $empIndex[$normNome] = $emp
}

$matched   = 0
$unmatched = @()
$updates   = @{}

# Percorre arquivos de foto
$arquivos = Get-ChildItem -Path $fotosSource -File | Where-Object { $_.Extension -match '\.(jpg|jpeg|png|jfif|webp)$' }

foreach ($arquivo in $arquivos) {
    # O nome do arquivo tem formato: "NOME COMPLETO - CARGO - SETOR.ext"
    # Pega somente a parte do nome (antes do primeiro " - ")
    $baseName = [System.IO.Path]::GetFileNameWithoutExtension($arquivo.Name)
    $nomeParte = ($baseName -split ' - ')[0].Trim()
    $normNome = Normalize($nomeParte)

    # Tenta match exato primeiro
    $emp = $null
    if ($empIndex.ContainsKey($normNome)) {
        $emp = $empIndex[$normNome]
    } else {
        # Tenta match parcial (primeiras 3 palavras do nome)
        $palavras = $normNome -split '_' | Select-Object -First 3
        $prefix = $palavras -join '_'
        foreach ($key in $empIndex.Keys) {
            if ($key.StartsWith($prefix)) {
                $emp = $empIndex[$key]
                break
            }
        }
    }

    if ($emp -ne $null) {
        $ext      = $arquivo.Extension.ToLower()
        $destName = "$($emp.id)$ext"
        $destPath = Join-Path $fotasDest $destName

        Copy-Item -Path $arquivo.FullName -Destination $destPath -Force
        $updates[$emp.id] = "/fotos/$destName"
        $matched++
        Write-Host "✅ $($emp.nome) -> $destName"
    } else {
        $unmatched += $arquivo.Name
        Write-Host "⚠️  SEM MATCH: $($arquivo.Name)"
    }
}

# Atualiza data.json com os novos caminhos de foto
foreach ($emp in $employees) {
    if ($updates.ContainsKey($emp.id)) {
        $emp.foto = $updates[$emp.id]
    }
}

$employees | ConvertTo-Json -Depth 5 | Set-Content $dataJson -Encoding UTF8

Write-Host ""
Write-Host "========================================="
Write-Host "✅ Fotos sincronizadas: $matched"
Write-Host "⚠️  Sem correspondencia: $($unmatched.Count)"
if ($unmatched.Count -gt 0) {
    Write-Host "Arquivos sem match:"
    $unmatched | ForEach-Object { Write-Host "   - $_" }
}
Write-Host "data.json atualizado!"
Write-Host "========================================="
