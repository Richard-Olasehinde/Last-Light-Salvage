<#
.SYNOPSIS
  Extracts the two Flow ZIPs to an inventory folder without modifying them.
.DESCRIPTION
  Default: copy originals byte-for-byte and write flow-manifest.csv. FFprobe is optional.
  -Optimize: try lossless PNG-to-WebP and audio-only copies (no re-encoding).
  -KeepVideos: with -Optimize, retain the complete videos rather than extracting audio.
  -Force: replace the generated output folder only; never use an output folder containing the ZIPs.
#>
[CmdletBinding()]
param(
  [string]$Account1 = "$env:USERPROFILE\Downloads\account1.zip",
  [string]$Account2 = "$env:USERPROFILE\Downloads\account2.zip",
  [string]$OutDir = "$env:USERPROFILE\Downloads\last-light-flow-intake",
  [switch]$KeepVideos,
  [switch]$Optimize,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

$ffmpegCommand = Get-Command 'ffmpeg' -ErrorAction SilentlyContinue
$ffprobeCommand = Get-Command 'ffprobe' -ErrorAction SilentlyContinue
$ffmpeg = if ($ffmpegCommand) { $ffmpegCommand.Source } else { $null }
$ffprobe = if ($ffprobeCommand) { $ffprobeCommand.Source } else { $null }
if ($Optimize -and (-not $ffmpeg -or -not $ffprobe)) { throw 'Optimization requires ffmpeg and ffprobe on PATH. Run without -Optimize to copy originals and create an inventory.' }
if (-not $ffprobe) { Write-Warning 'ffprobe was not found; dimensions and audio metadata will be blank. The file inventory and hashes will still be written.' }
$archives = @($Account1, $Account2) | Where-Object { $_ -and (Test-Path -LiteralPath $_) }
if ($archives.Count -eq 0) { throw 'No account ZIP was found. Pass -Account1 and/or -Account2.' }
$normalizedOut = [IO.Path]::GetFullPath($OutDir).TrimEnd('\', '/') + '\'
foreach ($archive in $archives) {
  $normalizedArchive = [IO.Path]::GetFullPath($archive)
  if ($normalizedArchive.StartsWith($normalizedOut, [StringComparison]::OrdinalIgnoreCase)) { throw 'The output folder cannot contain an input ZIP.' }
}
if (Test-Path -LiteralPath $OutDir) {
  if (-not $Force) { throw "Output exists: $OutDir. Use -Force only if you want to replace that generated folder." }
  Remove-Item -LiteralPath $OutDir -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$temp = Join-Path ([IO.Path]::GetTempPath()) ("last-light-flow-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $temp | Out-Null

function Probe([string]$Path, [string]$Kind) {
  if (-not $ffprobe) { return $null }
  $probeArgs = @('-v', 'error', '-select_streams', "${Kind}:0", '-show_entries', 'stream=codec_name,width,height,pix_fmt,channels,sample_rate:format=duration', '-of', 'json', $Path)
  $json = & $ffprobe @probeArgs 2>$null
  if ($LASTEXITCODE -ne 0 -or -not $json) { return $null }
  return ($json | ConvertFrom-Json)
}

function Safe-Relative([string]$Name) {
  $clean = $Name.Replace('\', '/')
  if ($clean.StartsWith('/') -or $clean -match '(^|/)\.\.(\/|$)' -or $clean -match '^[A-Za-z]:') { throw "Unsafe ZIP entry: $Name" }
  return $clean.TrimStart('/')
}

function Copy-LosslessImage([string]$Source, [string]$Destination) {
  $ext = [IO.Path]::GetExtension($Source).ToLowerInvariant()
  if ($ext -eq '.png') {
    $webp = [IO.Path]::ChangeExtension($Destination, '.webp')
    if (Test-Path -LiteralPath $webp) { Copy-Item -LiteralPath $Source -Destination $Destination -Force; return $Destination }
    & $ffmpeg -v error -y -i $Source -frames:v 1 -c:v libwebp -lossless 1 $webp 2>$null
    if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath $webp) -and ((Get-Item -LiteralPath $webp).Length -lt (Get-Item -LiteralPath $Source).Length)) {
      return $webp
    }
    if (Test-Path -LiteralPath $webp) { Remove-Item -LiteralPath $webp -Force }
  }
  Copy-Item -LiteralPath $Source -Destination $Destination -Force
  return $Destination
}

function Copy-Audio([string]$Source, [string]$Destination, [string]$Codec) {
  $ext = switch ($Codec) {
    'aac' { '.m4a' }
    'opus' { '.ogg' }
    'vorbis' { '.ogg' }
    'mp3' { '.mp3' }
    'flac' { '.flac' }
    default { $null }
  }
  if ($ext) {
    $audio = [IO.Path]::ChangeExtension($Destination, $ext)
    if (Test-Path -LiteralPath $audio) { Copy-Item -LiteralPath $Source -Destination $Destination -Force; return $Destination }
    & $ffmpeg -v error -y -i $Source -vn -c:a copy $audio 2>$null
    if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath $audio)) { return $audio }
    if (Test-Path -LiteralPath $audio) { Remove-Item -LiteralPath $audio -Force }
  }
  Copy-Item -LiteralPath $Source -Destination $Destination -Force
  return $Destination
}

$rows = New-Object 'System.Collections.Generic.List[object]'
try {
  foreach ($archive in $archives) {
    $account = [IO.Path]::GetFileNameWithoutExtension($archive)
    $zip = [IO.Compression.ZipFile]::OpenRead($archive)
    try {
      foreach ($entry in $zip.Entries) {
        if (-not $entry.Name) { continue }
        $relative = Safe-Relative $entry.FullName
        $source = Join-Path $temp ($account + '/' + $relative)
        $sourceDir = Split-Path -Parent $source
        New-Item -ItemType Directory -Force -Path $sourceDir | Out-Null
        $input = $entry.Open()
        try {
          $output = [IO.File]::Open($source, [IO.FileMode]::Create, [IO.FileAccess]::Write, [IO.FileShare]::None)
          try { $input.CopyTo($output) } finally { $output.Dispose() }
        } finally { $input.Dispose() }

        $destination = Join-Path $OutDir ($account + '/' + $relative)
        $destinationDir = Split-Path -Parent $destination
        New-Item -ItemType Directory -Force -Path $destinationDir | Out-Null
        $ext = [IO.Path]::GetExtension($source).ToLowerInvariant()
        $kind = 'other'
        $width = $null; $height = $null; $pixelFormat = $null; $codec = $null; $channels = $null; $sampleRate = $null; $duration = $null
        $final = $destination

        if ($ext -in @('.png', '.jpg', '.jpeg', '.webp')) {
          $kind = 'image'
          $probe = Probe $source 'v'
          if ($probe -and $probe.streams.Count -gt 0) {
            $width = $probe.streams[0].width
            $height = $probe.streams[0].height
            $pixelFormat = $probe.streams[0].pix_fmt
          }
          if ($Optimize) { $final = Copy-LosslessImage $source $destination }
          else { Copy-Item -LiteralPath $source -Destination $destination -Force }
        } elseif ($ext -in @('.mp4', '.mov', '.m4v', '.webm')) {
          $kind = 'video'
          $probe = Probe $source 'v'
          if ($probe -and $probe.streams.Count -gt 0) {
            $width = $probe.streams[0].width
            $height = $probe.streams[0].height
            $pixelFormat = $probe.streams[0].pix_fmt
          }
          $probe = Probe $source 'a'
          if ($probe -and $probe.streams.Count -gt 0) {
            $codec = $probe.streams[0].codec_name
            $channels = $probe.streams[0].channels
            $sampleRate = $probe.streams[0].sample_rate
            $duration = $probe.format.duration
          }
          if ($Optimize -and $codec -and -not $KeepVideos) { $final = Copy-Audio $source $destination $codec }
          else { Copy-Item -LiteralPath $source -Destination $destination -Force }
        } else {
          Copy-Item -LiteralPath $source -Destination $destination -Force
        }

        $sourceHash = (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash
        $outputHash = (Get-FileHash -LiteralPath $final -Algorithm SHA256).Hash
        $rows.Add([pscustomobject]@{
          archive = [IO.Path]::GetFileName($archive)
          original = $relative
          output = $final.Substring($OutDir.Length).TrimStart('\', '/')
          kind = $kind
          originalBytes = $entry.Length
          outputBytes = (Get-Item -LiteralPath $final).Length
          width = $width
          height = $height
          pixelFormat = $pixelFormat
          audioCodec = $codec
          channels = $channels
          sampleRate = $sampleRate
          duration = $duration
          sourceSha256 = $sourceHash
          outputSha256 = $outputHash
        })
      }
    } finally { $zip.Dispose() }
  }
} finally {
  Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue
}

$manifest = Join-Path $OutDir 'flow-manifest.csv'
$rows | Export-Csv -NoTypeInformation -Encoding UTF8 $manifest
$original = ($rows | Measure-Object -Property originalBytes -Sum).Sum
$output = ($rows | Measure-Object -Property outputBytes -Sum).Sum
Write-Host "Files: $($rows.Count)"
Write-Host ("Original: {0:N2} MB -> output: {1:N2} MB" -f ($original / 1MB), ($output / 1MB))
Write-Host "Manifest: $manifest"
if ($Optimize) {
  Write-Host 'Optimization is enabled: images are never resized; PNG alpha is preserved; JPEGs are copied unchanged; audio is stream-copied only when the codec/container supports it.'
  if ($KeepVideos) { Write-Host 'KeepVideos is enabled: complete video files were copied unchanged, including their audio.' }
} else {
  Write-Host 'Default mode: all extracted files were copied byte-for-byte; no video or image conversion was performed.'
}
Write-Host 'Original ZIPs were not modified.'
