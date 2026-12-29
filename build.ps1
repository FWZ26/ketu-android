param([string]$OutputDirectory='dist')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$main='app/src/main'
$jdk=$env:JAVA_HOME
if(!$jdk -and (Test-Path -LiteralPath 'local.properties')){
 $jdk=Get-Content -LiteralPath 'local.properties' | Where-Object { $_ -match '^java\.home=' } | Select-Object -First 1
 $jdk=$jdk -replace '^java\.home=',''
}
if(!$jdk -and (Get-Command javac.exe -ErrorAction SilentlyContinue)){
 $jdk=Split-Path -Parent (Split-Path -Parent (Get-Command javac.exe).Source)
}
if(!$jdk -or !(Test-Path -LiteralPath "$jdk\bin\javac.exe")){throw 'Set JAVA_HOME to a full JDK 21 installation.'}
$bt="$PSScriptRoot\.tools\android-15"
$android=".tools\android-35\android.jar"
$map=(Resolve-Path '.tools/map-10.0.600.jar').Path
$search=(Resolve-Path '.tools/search.jar').Path
if((Get-FileHash -LiteralPath $search).Hash -ne 'C502578704AAC308FD8C83102034150C334CD5EF80B11A4C09EB14DE180B3446'){throw 'Unexpected AMap Search SDK'}
if((Get-FileHash -LiteralPath $map).Hash -ne '7F7A8ED955678D01B164127EB42A972231FFB8297437C9C2762D2C59A1D4AA00'){throw 'Unexpected AMap SDK'}
function Invoke-CheckedTool($program,[string[]]$arguments){
 & $program @arguments
 if($LASTEXITCODE -ne 0){throw "$program failed ($LASTEXITCODE)"}
}
New-Item -ItemType Directory -Force build,$OutputDirectory,.private | Out-Null
$dir="build\run"+[DateTime]::Now.Ticks
New-Item -ItemType Directory -Force "$dir\classes","$dir\dex","$dir\sdk" | Out-Null
# Both SDKs ship the same two common API types. Package one copy from Map.
Push-Location "$dir\sdk"
try {
 Invoke-CheckedTool "$jdk\bin\jar.exe" @('xf',$search,'com')
 Invoke-CheckedTool "$jdk\bin\jar.exe" @('xf',$map,'com','lib','assets')
 Invoke-CheckedTool "$jdk\bin\jar.exe" @('cf','..\sdk.jar','com')
} finally { Pop-Location }
Invoke-CheckedTool "$bt\aapt2.exe" @('compile','--dir',"$main/res",'-o',"$dir\res.zip")
Invoke-CheckedTool "$bt\aapt2.exe" @('link','-o',"$dir\base.apk",'-I',$android,'--manifest',"$main/AndroidManifest.xml",'-A',"$main/assets","$dir\res.zip")
$sources=(Get-ChildItem -LiteralPath "$main/java" -Recurse -Filter *.java -File).FullName
Invoke-CheckedTool "$jdk\bin\javac.exe" (@('-encoding','UTF-8','-source','8','-target','8','-Xlint:-options','-bootclasspath',"$android;$bt\core-lambda-stubs.jar",'-classpath',"$dir\sdk.jar",'-d',"$dir\classes")+$sources)
Invoke-CheckedTool "$jdk\bin\jar.exe" @('cf',"$dir\classes.jar",'-C',"$dir\classes",'.')
Invoke-CheckedTool "$jdk\bin\java.exe" @('-cp',"$bt\lib\d8.jar",'com.android.tools.r8.D8','--min-api','26','--lib',$android,'--output',"$dir\dex","$dir\classes.jar","$dir\sdk.jar")
Invoke-CheckedTool "$jdk\bin\jar.exe" @('uf',"$dir\base.apk",'-C',"$dir\dex",'.','-C',"$dir\sdk",'lib','-C',"$dir\sdk",'assets')
Invoke-CheckedTool "$bt\zipalign.exe" @('-f','4',"$dir\base.apk","$dir\aligned.apk")
$ks='.private\ketu.p12'
$pass='.private\signing.txt'
if(!(Test-Path $ks)){
 if(!(Test-Path $pass)){
  $random=[byte[]]::new(36)
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($random)
  [IO.File]::WriteAllText("$PSScriptRoot\$pass",[Convert]::ToBase64String($random))
 }
 Invoke-CheckedTool "$jdk\bin\keytool.exe" @('-genkeypair','-alias','ketu','-keyalg','RSA','-keysize','3072','-dname','CN=Ketu Personal','-validity','12000','-storetype','PKCS12','-keystore',$ks,'-storepass:file',$pass)
}
$version=([xml](Get-Content -Raw -LiteralPath "$main/AndroidManifest.xml")).manifest.versionName
$apk=Join-Path $OutputDirectory "Ketu-$version.apk"
Invoke-CheckedTool "$jdk\bin\java.exe" @('-jar',"$bt\lib\apksigner.jar",'sign','--ks',$ks,'--ks-pass',"file:$pass",'--v4-signing-enabled','false','--out',$apk,"$dir\aligned.apk")
Invoke-CheckedTool "$jdk\bin\java.exe" @('-jar',"$bt\lib\apksigner.jar",'verify','--verbose','--print-certs',$apk)
Invoke-CheckedTool "$bt\zipalign.exe" @('-c','4',$apk)
Get-Item $apk | Select-Object Name,Length
