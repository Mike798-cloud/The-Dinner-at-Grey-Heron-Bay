$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = [System.IO.Path]::GetFullPath($root)
$rootBoundary = $root.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
$prefix = 'http://localhost:8765/'
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
$listener.Start()
Start-Process ($prefix + 'index.html')
$mimes = @{
  '.html' = 'text/html; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.webp' = 'image/webp'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
  '.woff2' = 'font/woff2'
  '.woff' = 'font/woff'
}
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $rel = [System.Uri]::UnescapeDataString($ctx.Request.Url.LocalPath.TrimStart('/'))
    if ([string]::IsNullOrEmpty($rel)) { $rel = 'index.html' }
    try { $path = [System.IO.Path]::GetFullPath((Join-Path $root $rel)) } catch {
      $ctx.Response.StatusCode = 400
      $ctx.Response.Close()
      continue
    }
    if (-not $path.StartsWith($rootBoundary, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $path -PathType Leaf)) {
      $ctx.Response.StatusCode = 404
      $notFound = Join-Path $root '404.html'
      if (Test-Path $notFound -PathType Leaf) {
        $ctx.Response.ContentType = 'text/html; charset=utf-8'
        $msg = [System.IO.File]::ReadAllBytes($notFound)
      } else { $msg = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found') }
      $ctx.Response.ContentLength64 = $msg.Length
      $ctx.Response.OutputStream.Write($msg, 0, $msg.Length)
      $ctx.Response.Close()
      continue
    }
    $ext = [System.IO.Path]::GetExtension($path).ToLower()
    if ($mimes.ContainsKey($ext)) { $ctx.Response.ContentType = $mimes[$ext] } else { $ctx.Response.ContentType = 'application/octet-stream' }
    $data = [System.IO.File]::ReadAllBytes($path)
    $ctx.Response.ContentLength64 = $data.Length
    $ctx.Response.OutputStream.Write($data, 0, $data.Length)
    $ctx.Response.Close()
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
