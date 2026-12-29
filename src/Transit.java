package cn.ketu.tutor;

import android.content.Context;
import com.amap.api.services.core.*;
import com.amap.api.services.geocoder.*;
import com.amap.api.services.poisearch.*;
import com.amap.api.services.route.*;
import java.util.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import cn.ketu.tutor.AddressLookup.Point;
import cn.ketu.tutor.AddressLookup.Match;

/** One instance per activity. All requests run on the same serial worker. */
final class Transit {
  private final AddressLookup.Locations locations=new AddressLookup.Locations();
  private long lastRequest;

  void disable(Context c){
    locations.clear();
    ServiceSettings.updatePrivacyAgree(c,false);
    ServiceSettings.getInstance().setApiKey("");
  }
  private void throttle() throws InterruptedException {
    long now=android.os.SystemClock.elapsedRealtime();
    long pause=lastRequest+370-now;
    if(pause>0)Thread.sleep(pause);
    lastRequest=android.os.SystemClock.elapsedRealtime();
  }
  private static boolean noMatch(AMapException e){
    int code=e.getErrorCode();
    return code==AMapException.CODE_AMAP_SERVICE_INVALID_PARAMS||
           code==AMapException.CODE_AMAP_CLIENT_INVALID_PARAMETER||
           code==AMapException.CODE_AMAP_ENGINE_RESPONSE_DATA_ERROR;
  }
  private AddressLookup.Search search(Context c,String city,String code){
    return new AddressLookup.Search(){
      public List<Point> geocode(String text) throws Exception {
        List<Point> found=new ArrayList<>();
        throttle();
        try{
          List<GeocodeAddress> list=new GeocodeSearch(c).getFromLocationName(new GeocodeQuery(text,city));
          if(list!=null)for(GeocodeAddress a:list){
            if(a==null||a.getLatLonPoint()==null)continue;
            String name=a.getFormatAddress();
            if(!AddressLookup.inCity(city,code,a.getCity(),null,name))continue;
            LatLonPoint p=a.getLatLonPoint();
            found.add(new Point(p.getLatitude(),p.getLongitude(),name,a.getDistrict(),a.getLevel(),null));
          }
        }catch(AMapException ex){if(!noMatch(ex))throw ex;}
        return found;
      }
      public List<Point> keywords(String text) throws Exception {
        List<Point> found=new ArrayList<>();
        throttle();
        try{
          PoiSearch.Query q=new PoiSearch.Query(text,"",city);
          q.setCityLimit(true);q.setPageSize(5);
          PoiResult result=new PoiSearch(c,q).searchPOI();
          if(result!=null&&result.getPois()!=null)for(PoiItem item:result.getPois()){
            if(item==null||item.getLatLonPoint()==null||item.getTitle()==null)continue;
            if(!AddressLookup.inCity(city,code,item.getCityName(),item.getCityCode(),item.getSnippet()))continue;
            LatLonPoint p=item.getLatLonPoint();
            String district=item.getAdName(),title=item.getTitle();
            String name=district==null||title.startsWith(district)?title:district+" · "+title;
            if(item.getSnippet()!=null&&!item.getSnippet().isEmpty())name+="（"+item.getSnippet()+"）";
            found.add(new Point(p.getLatitude(),p.getLongitude(),name,district,"关键词",title));
          }
        }catch(AMapException ex){if(!noMatch(ex))throw ex;}
        return found;
      }
    };
  }

  private void init(Context c,String key){
    ServiceSettings.updatePrivacyShow(c,true,true);
    ServiceSettings.updatePrivacyAgree(c,true);
    ServiceSettings s=ServiceSettings.getInstance();
    s.setApiKey(key);s.setProtocol(ServiceSettings.HTTPS);
    s.setConnectionTimeOut(10000);s.setSoTimeOut(15000);
  }
  JSONObject locate(Context c,String key,String city,String code,String addr) throws Exception{
    init(c,key);
    Match match=locations.find(city,code,addr,search(c,city,code));
    if(match==null)return null;
    return new JSONObject().put("destination",match.first().coordinates()).put("to",match.first().name)
      .put("approximate",match.approximate);
  }
  JSONObject transfer(Context c,String key,String code,String a,String b,String slot) throws Exception{
    init(c,key);JSONObject o=new JSONObject();
    travel(c,code,slot,parse(a),parse(b),o);return o;
  }
  private static Point parse(String raw){
    String[] p=raw.split(",");
    Point point=new Point(Double.parseDouble(p[1]),Double.parseDouble(p[0]),"转场",null,null,null);
    if(!point.valid())throw new IllegalArgumentException();
    return point;
  }
  JSONObject query(Context c,String key,String city,String code,String origin,String addr,String slot,String selected){
    JSONObject o=new JSONObject();
    try{
      init(c,key);
      AddressLookup.Search lookup=search(c,city,code);
      Match start=locations.find(city,code,origin,lookup);
      if(start==null)throw new IllegalArgumentException("起点未匹配，请在设置中换个出发地");
      Point from=start.first(),to;
      if(selected.isEmpty()){
        Match match=locations.find(city,code,addr,lookup);
        if(match==null)throw new IllegalArgumentException("终点未匹配，可换个地名或在高德里查看");
        to=match.first();
        o.put("approximate",match.approximate);
        if(match.options.size()>1){
          JSONArray choices=new JSONArray();
          for(Point p:match.options){
            choices.put(new JSONObject().put("name",p.name).put("lat",p.lat).put("lon",p.lon));
          }
          o.put("options",choices);
        }
      }else{
        JSONObject choice=new JSONObject(selected);
        to=new Point(choice.getDouble("lat"),choice.getDouble("lon"),choice.getString("name"),null,"自选",null);
        if(!to.valid())throw new IllegalArgumentException("终点位置无效，请重新查询");
        o.put("approximate",true);
      }
      o.put("from",from.name);o.put("to",to.name);
      o.put("approximateOrigin",start.approximate);
      o.put("origin",from.coordinates());o.put("destination",to.coordinates());
      travel(c,code,slot,from,to,o);
    }catch(Exception ex){
      try{
        if(ex instanceof AMapException){
          int codeNum=((AMapException)ex).getErrorCode();
          boolean auth=codeNum>=1001&&codeNum<=1099;
          o.put("auth",auth);
          o.put("error","高德 "+codeNum+" · "+(auth?"请核对 Android Key、签名及配额":"请检查网络和地址后重试"));
        }else{
          String msg=ex.getMessage();
          boolean originError=msg!=null&&msg.startsWith("起点");
          o.put("auth",originError);
          o.put("error",ex instanceof IllegalArgumentException&&msg!=null&&(originError||msg.startsWith("终点")||msg.startsWith("无可用"))?msg:"暂时无法查询，请重试");
        }
      }catch(Exception ignored){}
    }
    return o;
  }
  private void travel(Context c,String code,String slot,Point from,Point to,JSONObject o) throws Exception{
      RouteSearchV2.BusRouteQuery q=new RouteSearchV2.BusRouteQuery(
        new RouteSearchV2.FromAndTo(new LatLonPoint(from.lat,from.lon),new LatLonPoint(to.lat,to.lon)),
        RouteSearchV2.BusMode.BUS_DEFAULT,code,0);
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
      JSONArray legs=new JSONArray();
      if(path.getSteps()!=null)for(BusStepV2 step:path.getSteps()){
        List<RouteBusLineItem> bus=step.getBusLines();
        if(bus==null||bus.isEmpty()||bus.get(0)==null)continue;
        RouteBusLineItem leg=bus.get(0);
        String name=leg.getBusLineName();if(name==null)name="公共交通";
        lines.add(name);
        JSONObject line=new JSONObject().put("name",name).put("type",leg.getBusLineType());
        if(leg.getArrivalBusStation()!=null)line.put("stop",leg.getArrivalBusStation().getBusStationName());
        legs.put(line);
      }
      o.put("legs",legs);
      o.put("min",(int)Math.ceil(path.getDuration()/60.0));
      o.put("km",Math.round(path.getDistance()/10.0)/100.0);
      o.put("lines",lines.isEmpty()?"推荐方案":String.join(" → ",lines));
      o.put("changes",Math.max(0,lines.size()-1));o.put("walk",Math.round(path.getWalkDistance()));
      o.put("when",today+" "+(slot.isEmpty()?new SimpleDateFormat("HH:mm",Locale.US).format(new Date()):slot));
  }
}
