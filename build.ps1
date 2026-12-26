$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$jdk=if($env:JAVA_HOME){$env:JAVA_HOME}else{'D:\cubemx\jre'}
$bt="$PSScriptRoot\.tools\android-15"
$android=".tools\android-35\android.jar"
function Invoke-CheckedTool($program,[string[]]$arguments){
 & $program @arguments
 if($LASTEXITCODE -ne 0){throw "$program failed ($LASTEXITCODE)"}
}
New-Item -ItemType Directory -Force build,dist,.private | Out-Null
$dir="build\run"+[DateTime]::Now.Ticks
New-Item -ItemType Directory -Force "$dir\classes","$dir\dex" | Out-Null
Invoke-CheckedTool "$bt\aapt2.exe" @('compile','--dir','res','-o',"$dir\res.zip")
Invoke-CheckedTool "$bt\aapt2.exe" @('link','-o',"$dir\base.apk",'-I',$android,'--manifest','AndroidManifest.xml','-A','assets',"$dir\res.zip")
$sources=(Get-ChildItem src\*.java).FullName
Invoke-CheckedTool "$jdk\bin\javac.exe" (@('-encoding','UTF-8','-source','8','-target','8','-Xlint:-options','-bootclasspath',"$android;$bt\core-lambda-stubs.jar",'-classpath','.tools\search.jar','-d',"$dir\classes")+$sources)
Invoke-CheckedTool "$jdk\bin\jar.exe" @('cf',"$dir\classes.jar",'-C',"$dir\classes",'.')
Invoke-CheckedTool "$jdk\bin\java.exe" @('-cp',"$bt\lib\d8.jar",'com.android.tools.r8.D8','--min-api','26','--lib',$android,'--output',"$dir\dex","$dir\classes.jar",'.tools\search.jar')
Invoke-CheckedTool "$jdk\bin\jar.exe" @('uf',"$dir\base.apk",'-C',"$dir\dex",'classes.dex')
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
$version=([xml](Get-Content -Raw -LiteralPath AndroidManifest.xml)).manifest.versionName
$apk="dist\Ketu-$version.apk"
Invoke-CheckedTool "$jdk\bin\java.exe" @('-jar',"$bt\lib\apksigner.jar",'sign','--ks',$ks,'--ks-pass',"file:$pass",'--v4-signing-enabled','false','--out',$apk,"$dir\aligned.apk")
Invoke-CheckedTool "$jdk\bin\java.exe" @('-jar',"$bt\lib\apksigner.jar",'verify','--verbose','--print-certs',$apk)
Invoke-CheckedTool "$bt\zipalign.exe" @('-c','4',$apk)
Get-Item $apk | Select-Object Name,Length
