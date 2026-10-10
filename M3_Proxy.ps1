# =============================================================
# M3_Proxy.ps1 — proxy local pour PeppolCheck Batch
# Port 8768.
#   - Sert les fichiers (HTML, JS, CSS...) du dossier où il se trouve
#   - Relaie toute requete portant l'en-tete "X-M3-Target"
#     vers {X-M3-Target}{chemin}{query}
#     (utile car peppol.helger.com n'emet aucun en-tete CORS)
#   - Renvoie le corps des reponses d'erreur (404 = "non inscrit",
#     corps JSON lisible : c'est voulu)
# Compatible Windows PowerShell 5.1+. Aucun droit admin requis
# (prefixe localhost uniquement).
# =============================================================

$ErrorActionPreference = "Continue"
$Port  = 8768
$Root  = $PSScriptRoot
if (-not $Root) { $Root = (Get-Location).Path }

$mime = @{
  ".html" = "text/html; charset=utf-8"
  ".htm"  = "text/html; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".md"   = "text/markdown; charset=utf-8"
  ".txt"  = "text/plain; charset=utf-8"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".gif"  = "image/gif"
  ".ico"  = "image/x-icon"
  ".svg"  = "image/svg+xml"
  ".xlsx" = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ".csv"  = "text/csv; charset=utf-8"
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
try { $listener.Start() }
catch {
  Write-Host "Impossible d'ecouter sur le port $Port : $($_.Exception.Message)" -ForegroundColor Red
  Write-Host "Verifiez qu'une autre instance du proxy n'est pas deja lancee."
  exit 1
}
Write-Host "=============================================================" -ForegroundColor Cyan
Write-Host " Proxy M3 actif : http://localhost:$Port/" -ForegroundColor Green
Write-Host " Dossier servi : $Root"
Write-Host " Ctrl+C pour arreter." -ForegroundColor Cyan
Write-Host "=============================================================" -ForegroundColor Cyan

function Send-Bytes {
  param($ctx, [int]$status, [byte[]]$bytes, [string]$contentType)
  $res = $ctx.Response
  $res.StatusCode = $status
  $res.ContentType = $contentType
  try {
    $res.Headers.Add("Access-Control-Allow-Origin", "*")
    $res.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    $res.Headers.Add("Access-Control-Allow-Headers", "X-M3-Target, Content-Type")
  } catch {}
  if ($bytes -and $bytes.Length -gt 0) {
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
  }
  $res.OutputStream.Close()
}

function Send-Text {
  param($ctx, [int]$status, [string]$text, [string]$contentType = "text/plain; charset=utf-8")
  Send-Bytes $ctx $status ([System.Text.Encoding]::UTF8.GetBytes($text)) $contentType
}

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  try {
    $req    = $ctx.Request
    $target = $req.Headers["X-M3-Target"]

    # --- Preflight CORS (au cas ou la page serait servie d'ailleurs) ---
    if ($req.HttpMethod -eq "OPTIONS") {
      Send-Text $ctx 200 "" "text/plain"
      continue
    }

    if ($target) {
      # ==================== RELAIS ====================
      $url = $target.TrimEnd("/") + $req.Url.LocalPath + $req.Url.Query
      Write-Host ("[RELAY] {0,-4} {1}" -f $req.HttpMethod, $url) -ForegroundColor Yellow

      $wr = [System.Net.HttpWebRequest]::Create($url)
      $wr.Method      = $req.HttpMethod
      $wr.Timeout     = 30000
      $wr.ReadWriteTimeout = 30000
      $wr.UserAgent  = "M3-PeppolCheck-Proxy/1.0"
      $wr.AllowAutoRedirect = $false

      $resp = $null
      try   { $resp = $wr.GetResponse() }
      catch [System.Net.WebException] { $resp = $_.Exception.Response }
      catch {
        Send-Text $ctx 502 "Hote cible injoignable : $($_.Exception.Message)"
        continue
      }

      if ($resp) {
        $ct = "application/json; charset=utf-8"
        try { if ($resp.Headers["Content-Type"]) { $ct = $resp.Headers["Content-Type"] } } catch {}
        $ms = New-Object System.IO.MemoryStream
        $resp.GetResponseStream().CopyTo($ms)
        $code = [int]$resp.StatusCode
        # Le 404 (exists:false) doit etre transmis tel quel, corps inclus :
        # ce n'est pas une panne.
        Send-Bytes $ctx $code $ms.ToArray() $ct
        $resp.Close()
        Write-Host ("        -> HTTP {0} ({1} octets)" -f $code, $ms.Length) -ForegroundColor DarkYellow
      } else {
        Send-Text $ctx 502 "Relais impossible (hote injoignable)."
      }
    }
    else {
      # ==================== FICHIER STATIQUE ====================
      $path = [uri]::UnescapeDataString($req.Url.LocalPath)

      if ($path -eq "/") {
        $index = Join-Path $Root "index.html"
        if (Test-Path $index) {
          Send-Bytes $ctx 200 ([System.IO.File]::ReadAllBytes($index)) $mime[".html"]
        } else {
          $files  = @(Get-ChildItem -Path $Root -File | Sort-Object Name)
          $links  = ($files | ForEach-Object {
            '<li><a href="/' + [uri]::EscapeDataString($_.Name) + '">' + $_.Name + "</a> (" + $_.Length + " octets)</li>"
          }) -join "`n"
          $html = "<!doctype html><html lang=""fr""><head><meta charset=""utf-8""/>" +
                  "<title>Proxy M3 - port $Port</title></head>" +
                  "<body style=""font-family:Segoe UI,Arial,sans-serif;background:#f2f5fa;color:#16233b;padding:32px"">" +
                  "<h1>Proxy M3 actif (port $Port)</h1>" +
                  "<p>Dossier servi : <code>$Root</code></p><ul>$links</ul>" +
                  "<p style=""color:#5b6b83"">Les requetes avec l'en-tete <code>X-M3-Target</code> sont relayees vers l'hote cible (API Peppol).</p>" +
                  "</body></html>"
          Send-Text $ctx 200 $html $mime[".html"]
        }
        continue
      }

      $file = Join-Path $Root ($path.TrimStart("/") -replace "/", "\")
      $full = [System.IO.Path]::GetFullPath($file)
      if (-not $full.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
        Write-Host ("[BLOCK] {0}" -f $path) -ForegroundColor Red
        Send-Text $ctx 403 "Acces refuse."
      }
      elseif ([System.IO.File]::Exists($full)) {
        $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
        $ct  = "application/octet-stream"
        if ($mime.ContainsKey($ext)) { $ct = $mime[$ext] }
        Send-Bytes $ctx 200 ([System.IO.File]::ReadAllBytes($full)) $ct
        Write-Host ("[FILE ] {0}" -f $path) -ForegroundColor DarkCyan
      } else {
        Send-Text $ctx 404 "Fichier introuvable : $path"
        Write-Host ("[404  ] {0}" -f $path) -ForegroundColor Red
      }
    }
  }
  catch {
    Write-Host ("[ERREUR] {0}" -f $_.Exception.Message) -ForegroundColor Red
    try { Send-Text $ctx 500 "Erreur interne du proxy." } catch {}
  }
}