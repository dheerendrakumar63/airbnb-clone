Add-Type -AssemblyName 'System.IO.Compression.FileSystem'
$zip = [System.IO.Compression.ZipFile]::OpenRead('c:\Users\dheer\Desktop\AirbnbDemo\L48MajorProjectP1Airbnb\ResumeV2-fullstack.odt')
$entry = $zip.Entries | Where-Object { $_.FullName -eq 'content.xml' }
$stream = $entry.Open()
$reader = New-Object System.IO.StreamReader($stream)
$content = $reader.ReadToEnd()
$reader.Close()
$stream.Close()
$zip.Dispose()

# Strip XML tags to get plain text
$text = [System.Text.RegularExpressions.Regex]::Replace($content, '<[^>]+>', ' ')
$text = [System.Text.RegularExpressions.Regex]::Replace($text, '\s+', ' ')
$text
