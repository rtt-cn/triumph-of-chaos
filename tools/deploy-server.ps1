param([string]$ServerRoot = "E:\work\boardgame\server")
$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$target = Join-Path $ServerRoot "public\toc"
if (-not (Test-Path -LiteralPath (Join-Path $ServerRoot "server.js"))) { throw "Not an RTT server root: $ServerRoot" }
New-Item -ItemType Directory -Force -Path $target | Out-Null
foreach ($file in @("rules.js", "data.js", "layout.js", "counter-art.js", "aid-layout.js", "play-aids.js", "play.html", "play.js", "play.css", "create.html", "about.html", "title.sql", "cover.jpg", "cover.1x.jpg", "cover.2x.jpg", "thumbnail.jpg")) {
    Copy-Item -LiteralPath (Join-Path $projectRoot $file) -Destination (Join-Path $target $file) -Force
}
Copy-Item -LiteralPath (Join-Path $projectRoot "lib") -Destination $target -Recurse -Force
New-Item -ItemType Directory -Force -Path (Join-Path $target "data") | Out-Null
Copy-Item -LiteralPath (Join-Path $projectRoot "data\rule-matrix.json") -Destination (Join-Path $target "data\rule-matrix.json") -Force
New-Item -ItemType Directory -Force -Path (Join-Path $target "assets") | Out-Null
Copy-Item -LiteralPath (Join-Path $projectRoot "assets\cards") -Destination (Join-Path $target "assets") -Recurse -Force
Copy-Item -LiteralPath (Join-Path $projectRoot "assets\maps") -Destination (Join-Path $target "assets") -Recurse -Force
foreach ($folder in @("counters", "aids", "markers")) {
    Copy-Item -LiteralPath (Join-Path $projectRoot "assets\$folder") -Destination (Join-Path $target "assets") -Recurse -Force
}
if (Test-Path -LiteralPath (Join-Path $ServerRoot "db")) {
    & node (Join-Path $PSScriptRoot "register-server-title.cjs") $ServerRoot (Join-Path $ServerRoot "db")
    if ($LASTEXITCODE -ne 0) { throw "ToC title registration failed" }
}
Write-Output "Deployed ToC to $target"
