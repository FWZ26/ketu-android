package cn.ketu.tutor;

import android.app.*;
import android.os.*;
import android.net.Uri;
import android.content.*;
import android.content.pm.PackageManager;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;
import java.nio.charset.StandardCharsets;
import org.json.*;

public final class MainActivity extends Activity {
  WebView web;
  final ExecutorService worker=Executors.newSingleThreadExecutor();
  final Transit transit=new Transit();
  SharedPreferences prefs;
  String pending;
  boolean excel;
  static final int SAVE=1, OPEN=2;
  @Override public void onCreate(Bundle b){
    super.onCreate(b);
    prefs=getSharedPreferences("local",MODE_PRIVATE);
    web=new WebView(this);
    WebSettings cfg=web.getSettings();
    cfg.setJavaScriptEnabled(true);
    cfg.setAllowContentAccess(false);
    cfg.setAllowFileAccess(false);
    cfg.setAllowFileAccessFromFileURLs(false);
    cfg.setAllowUniversalAccessFromFileURLs(false);
    cfg.setBlockNetworkLoads(true);
    web.setWebViewClient(new WebViewClient(){
      public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
      public boolean shouldOverrideUrlLoading(WebView v,String s){return true;}
    });
    web.addJavascriptInterface(new Bridge(),"Android");
    if(Build.VERSION.SDK_INT>=35){
      FrameLayout root=new FrameLayout(this);
      root.addView(web);
      root.setOnApplyWindowInsetsListener((v,insets)->{
        android.graphics.Insets s=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
        v.setPadding(s.left,s.top,s.right,s.bottom);return WindowInsets.CONSUMED;
      });
      setContentView(root);
    }else setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
  }
  @Override public void onBackPressed(){
    web.evaluateJavascript("window.back && window.back()",s->{if(!"true".equals(s))moveTaskToBack(true);});
  }
  @Override public void onDestroy(){
    worker.shutdownNow();web.removeJavascriptInterface("Android");web.destroy();super.onDestroy();
  }
  void js(String script){runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript(script,null);});}
  void say(String msg){js("window.notify("+JSONObject.quote(msg)+")");}
  void view(Uri uri){
    runOnUiThread(()->{
      try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}
      catch(Exception ex){say("请安装浏览器或高德地图");}
    });
  }
  public final class Bridge{
    @JavascriptInterface public void longPressFeedback(){
      web.post(()->web.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS));
    }
    @JavascriptInterface public String load(){return prefs.getString("data","");}
    @JavascriptInterface public boolean save(String data){return prefs.edit().putString("data",data).commit();}
    @JavascriptInterface public String signature(){
      try{
        byte[] b=getPackageManager().getPackageInfo(getPackageName(),PackageManager.GET_SIGNATURES).signatures[0].toByteArray();
        StringBuilder out=new StringBuilder();
        for(byte x:MessageDigest.getInstance("SHA-1").digest(b)){
          if(out.length()>0)out.append(':');
          out.append(String.format(Locale.US,"%02X",x&255));
        }return out.toString();
      }catch(Exception ex){return "请查看随包使用说明";}
    }
    @JavascriptInterface public void copy(String text){
      runOnUiThread(()->getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("课途",text)));
    }
    @JavascriptInterface public void info(boolean privacy){
      view(Uri.parse(privacy?"https://lbs.amap.com/pages/privacy/":"https://lbs.amap.com/"));
    }
    @JavascriptInterface public void search(String city,String addr){
      view(Uri.parse("https://uri.amap.com/search").buildUpon().appendQueryParameter("keyword",addr)
        .appendQueryParameter("city",city).appendQueryParameter("src","ketu").appendQueryParameter("callnative","1").build());
    }
    @JavascriptInterface public void directions(String from,String to){
      if(!from.matches("[0-9.,-]+")||!to.matches("[0-9.,-]+"))return;
      view(Uri.parse("https://uri.amap.com/navigation").buildUpon()
        .appendQueryParameter("from",from+",起点").appendQueryParameter("to",to+",上课地点")
        .appendQueryParameter("mode","bus").appendQueryParameter("src","ketu")
        .appendQueryParameter("coordinate","gaode").appendQueryParameter("callnative","1").build());
    }
    @JavascriptInterface public boolean configured(){return !prefs.getString("key","").isEmpty();}
    @JavascriptInterface public void configure(String key){
      prefs.edit().putString("key",key).commit();
      if(key.isEmpty())worker.execute(()->transit.disable(MainActivity.this));
    }
    @JavascriptInterface public void route(int token,String city,String code,String from,String to,String time,String selected){
      worker.execute(()->{
        String k=prefs.getString("key","");
        if(k.isEmpty()){
          js("window.routeResult("+token+",{auth:true,error:'请先启用高德查询'})");
          return;
        }
        JSONObject result=transit.query(MainActivity.this,k,city,code,from,to,time,selected);
        js("window.routeResult("+token+","+result.toString()+")");
      });
    }
    @JavascriptInterface public void exportFile(boolean sheet,String content){
      runOnUiThread(()->{
        pending=content;excel=sheet;
        Intent pick=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
           .setType(sheet?"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":"application/json")
           .putExtra(Intent.EXTRA_TITLE,"课途-"+new java.text.SimpleDateFormat("yyyyMMdd-HHmm",Locale.US).format(new Date())+(sheet?".xlsx":".json"));
        try{startActivityForResult(pick,SAVE);}catch(Exception ex){say("系统文件选择器不可用");}
      });
    }
    @JavascriptInterface public void restore(){
      runOnUiThread(()->{
        try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),OPEN);}
        catch(Exception ex){say("无法打开文件选择器");}
      });
    }
  }
  @Override protected void onActivityResult(int req,int result,Intent data){
    super.onActivityResult(req,result,data);
    if(result!=RESULT_OK||data==null||data.getData()==null){pending=null;return;}
    Uri uri=data.getData();
    if(!"content".equals(uri.getScheme())){say("请选择手机文件");return;}
    final String body=pending;final boolean sheet=excel;pending=null;
    worker.execute(()->{
      try{
        if(req==SAVE){
          if(body==null){say("请重新导出");return;}
          try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
            if(sheet)Workbook.write(out,new JSONArray(body));
            else out.write(body.getBytes(StandardCharsets.UTF_8));
          }
          say("已导出文件");
        }else if(req==OPEN){
          try(InputStream in=getContentResolver().openInputStream(uri)){
            ByteArrayOutputStream buf=new ByteArrayOutputStream();
            byte[] tmp=new byte[8192];
            for(int n;(n=in.read(tmp))!=-1;){
              if(buf.size()+n>16*1024*1024){say("备份超过 16 MB");return;}
              buf.write(tmp,0,n);
            }
            js("window.restoreText("+JSONObject.quote(buf.toString("UTF-8"))+")");
          }
        }
      }catch(Exception ex){say("文件操作失败，请重试");}
    });
  }
}
