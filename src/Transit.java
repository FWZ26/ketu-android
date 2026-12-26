package cn.ketu.tutor;

import android.content.Context;
import android.app.Activity;
import android.app.AlertDialog;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import com.amap.api.services.core.*;
import com.amap.api.services.geocoder.*;
import com.amap.api.services.poisearch.*;
import com.amap.api.services.route.*;
import java.util.*;
import org.json.JSONObject;
import java.text.SimpleDateFormat;

/** Runs on a single worker. Never passes a job description to the SDK. */
final class Transit {
  static class Stop {
    LatLonPoint p; String name;
    Stop(LatLonPoint p,String name){this.p=p;this.name=name;}
    String coordinates(){return String.format(Locale.US,"%.6f,%.6f",p.getLongitude(),p.getLatitude());}
  }
  static PoiItem pick(Activity host,String title,List<PoiItem> choices) throws InterruptedException {
    CountDownLatch latch=new CountDownLatch(1);
    AtomicInteger selected=new AtomicInteger(-1);
    String[] labels=new String[choices.size()];
    for(int i=0;i<labels.length;i++){
      PoiItem p=choices.get(i);
      labels[i]=p.getTitle()+"\n"+p.getAdName()+" "+p.getSnippet();
    }
    AlertDialog[] handle=new AlertDialog[1];
    host.runOnUiThread(()->{
      if(host.isFinishing()||host.isDestroyed()){latch.countDown();return;}
      handle[0]=new AlertDialog.Builder(host).setTitle(title)
        .setItems(labels,(dialog,index)->selected.set(index)).setNegativeButton("跳过",null)
        .setOnDismissListener(dialog->latch.countDown()).show();
    });
    if(!latch.await(90,TimeUnit.SECONDS))host.runOnUiThread(()->{if(handle[0]!=null)handle[0].dismiss();});
    return selected.get()<0?null:choices.get(selected.get());
  }
  static void disable(Context c){
    ServiceSettings.updatePrivacyAgree(c,false);
    ServiceSettings.getInstance().setApiKey("");
  }
  static Stop find(Context c,String city,String code,String text,String which) throws Exception {
    List<GeocodeAddress> list=new GeocodeSearch(c).getFromLocationName(new GeocodeQuery(text,city));
    if(list!=null&&list.size()==1){
      GeocodeAddress a=list.get(0);
      String level=a.getLevel(),found=a.getFormatAddress();
      if(a.getLatLonPoint()!=null&&found!=null&&level!=null&&
         (found.contains(city)||String.valueOf(a.getCity()).contains(city))&&
         level.matches("门牌号|兴趣点|公交地铁站点|门址|单元号|住宅区|建筑物|小区|楼层|房间")){
        return new Stop(a.getLatLonPoint(),found);
      }
    }
    Thread.sleep(370);
    PoiSearch.Query q=new PoiSearch.Query(text,"",city);
    q.setCityLimit(true);q.setPageSize(4);
    PoiResult r=new PoiSearch(c,q).searchPOI();
    if(r!=null&&r.getPois()!=null){
      ArrayList<PoiItem> choices=new ArrayList<>(),exact=new ArrayList<>();
      for(PoiItem p:r.getPois()){
        if(p.getLatLonPoint()==null||!code.equals(p.getCityCode()))continue;
        choices.add(p);
        if(text.contains(p.getTitle())||p.getTitle().equals(text+"(地铁站)"))exact.add(p);
      }
      if(!choices.isEmpty()){
        PoiItem p=exact.size()==1?exact.get(0):pick((Activity)c,"确认"+which+" · "+text,choices);
        if(p!=null)return new Stop(p.getLatLonPoint(),p.getTitle());
      }
    }
    throw new IllegalArgumentException(which+"不明确，请补充区名、小区全称或具体站口");
  }
  static JSONObject query(Context c,String key,String city,String code,String origin,String addr,String slot){
    JSONObject o=new JSONObject();
    try{
      ServiceSettings.updatePrivacyShow(c,true,true);
      ServiceSettings.updatePrivacyAgree(c,true);
      ServiceSettings s=ServiceSettings.getInstance();
      s.setApiKey(key);s.setProtocol(ServiceSettings.HTTPS);
      s.setConnectionTimeOut(10000);s.setSoTimeOut(15000);
      Stop from=find(c,city,code,origin,"起点");
      Thread.sleep(380);
      Stop to=find(c,city,code,addr,"终点");
      RouteSearchV2.BusRouteQuery q=new RouteSearchV2.BusRouteQuery(
        new RouteSearchV2.FromAndTo(from.p,to.p),RouteSearchV2.BusMode.BUS_DEFAULT,code,0);
      q.setCityd(code);q.setShowFields(RouteSearchV2.ShowFields.COST);
      String today=new SimpleDateFormat("yyyy-MM-dd",Locale.US).format(new Date());
      if(!slot.isEmpty()){q.setDate(today);q.setTime(slot.replace(':','-'));}
      BusRouteResultV2 result=new RouteSearchV2(c).calculateBusRoute(q);
      BusPathV2 path=null;
      if(result!=null&&result.getPaths()!=null){
        for(BusPathV2 candidate:result.getPaths()){
          if(candidate.getDuration()>0&&candidate.getDistance()>0){path=candidate;break;}
        }
      }
      if(path==null)throw new IllegalArgumentException("无可用公交方案，请核对地址或改用高德搜索");
      List<String> lines=new ArrayList<>();
      if(path.getSteps()!=null)for(BusStepV2 step:path.getSteps()){
        List<RouteBusLineItem> bus=step.getBusLines();
        if(bus!=null&&!bus.isEmpty())lines.add(bus.get(0).getBusLineName());
      }
      o.put("min",(int)Math.ceil(path.getDuration()/60.0));
      o.put("km",Math.round(path.getDistance()/10.0)/100.0);
      o.put("from",from.name);o.put("to",to.name);
      o.put("origin",from.coordinates());o.put("destination",to.coordinates());
      o.put("lines",lines.isEmpty()?"推荐方案":String.join(" → ",lines));
      o.put("changes",Math.max(0,lines.size()-1));o.put("walk",Math.round(path.getWalkDistance()));
      o.put("when",today+" "+(slot.isEmpty()?new SimpleDateFormat("HH:mm",Locale.US).format(new Date()):slot));
    }catch(Exception ex){
      try{
        if(ex instanceof AMapException){
          int codeNum=((AMapException)ex).getErrorCode();
          boolean auth=codeNum>=1001&&codeNum<=1099;
          o.put("auth",auth);
          o.put("error","高德 "+codeNum+" · "+(auth?"请核对 Android Key、签名及配额":"请检查网络和地址后重试"));
        }else{
          String msg=ex instanceof IllegalArgumentException?ex.getMessage():null;
          boolean originError=msg!=null&&msg.startsWith("起点");
          o.put("auth",originError);
          o.put("error",msg!=null&&(originError||msg.startsWith("终点")||msg.startsWith("无可用"))?msg:"暂时无法查询，请重试");
        }
      }catch(Exception ignored){}
    }
    return o;
  }
}
