package cn.ketu.tutor;

import java.util.*;
import java.util.regex.Pattern;

/** Pure matching logic. SDK calls stay in Transit, so ambiguous results can be tested offline. */
final class AddressLookup {
  interface Search {
    List<Point> geocode(String address) throws Exception;
    List<Point> keywords(String address) throws Exception;
  }

  static final class Point {
    final double lat, lon;
    final String name, district, level, title;
    Point(double lat, double lon, String name, String district, String level, String title) {
      this.lat=lat; this.lon=lon; this.name=clean(name); this.district=clean(district);
      this.level=clean(level); this.title=clean(title);
    }
    String coordinates(){return String.format(Locale.US,"%.6f,%.6f",lon,lat);}
    boolean valid(){
      return !name.isEmpty() && lat>0 && lat<=90 && lon>0 && lon<=180;
    }
  }

  static final class Match {
    final List<Point> options;
    final boolean approximate;
    Match(List<Point> options, boolean approximate){
      this.options=options; this.approximate=approximate;
    }
    Point first(){return options.get(0);}
  }

  // Reuse successful matches across route calculations in the same activity.
  // A manually chosen candidate belongs to one job, never to the shared address.
  static final class Locations {
    private final Map<String,Match> places=new HashMap<>();
    private String city,code;
    void clear(){places.clear();}
    Match find(String city,String code,String raw,Search search) throws Exception {
      if(!Objects.equals(this.city,city)||!Objects.equals(this.code,code)){
        clear();this.city=city;this.code=code;
      }
      String address=clean(raw);
      Match known=places.get(address);
      if(known!=null)return known;
      Match match=resolve(address,search);
      if(match!=null)places.put(address,match);
      return match;
    }
  }

  private static final Pattern NEAR=Pattern.compile("(?:附近|周边|一带|旁边|周围|片区|邻近|左右)[，,。\\s]*$");
  private static final Pattern PRECISE=Pattern.compile("门牌号|兴趣点|公交地铁站点|门址|单元号|住宅区|建筑物|小区|楼层|房间");
  private static String clean(String s){return s==null?"":s.trim();}
  private static String simplify(String s){
    String plain=s.replaceFirst("[（(](?:步行|近|距离|距|出站|公交|地铁|走路|骑行).+?[）)]$","")
      .replaceFirst("[，,\\s]*(?:步行|走路|骑行|出站)约?\\s*\\d+\\s*(?:米|分钟|min).*?$","");
    String shorter=NEAR.matcher(plain).replaceFirst("").trim();
    return shorter.isEmpty()?s:shorter;
  }
  private static String fallback(String address){
    // With a road/landmark after a subdistrict, try "区名 + 地标" as a last resort.
    return address.replaceFirst("([区县])[^区县\\s]{1,8}街道\\s*(?=.{2,}$)","$1");
  }
  static boolean inCity(String city,String code,String resultCity,String resultCode,String address){
    String expected=clean(city).replaceFirst("市$","");
    String actual=clean(resultCity).replaceFirst("市$","");
    if(!actual.isEmpty())return actual.equals(expected);
    if(!clean(resultCode).isEmpty())return resultCode.equals(code);
    return clean(address).contains(expected);
  }

  private static boolean precise(Point p){return PRECISE.matcher(p.level).matches();}
  // Check an explicitly named Guangzhou district before trusting a single geocode.
  private static final Pattern DISTRICT=Pattern.compile("^(?:广东省)?(?:广州市?)?(越秀|荔湾|海珠|天河|白云|黄埔|番禺|花都|南沙|从化|增城)区");
  private static String district(String text){
    java.util.regex.Matcher m=DISTRICT.matcher(text);
    return m.find()?m.group(1)+"区":"";
  }
  private static boolean relevantArea(Point p,String query){
    String area=district(query);
    if(!area.isEmpty()&&!p.district.isEmpty()&&!p.district.equals(area))return false;
    // Don't turn a failed street lookup into a route to the city or province centre.
    if(p.level.matches("国家|省|省份|未知") && !p.name.endsWith(query))return false;
    if(p.level.matches("市|城市|直辖市"))return p.name.replaceFirst("市$","").endsWith(query.replaceFirst("市$",""));
    if(p.level.matches("区县|区|县|市辖区"))return p.name.endsWith(query)||(!p.district.isEmpty()&&query.endsWith(p.district));
    return true;
  }
  private static int rank(Point p,String q){
    int score=0;
    if(!p.district.isEmpty()&&q.contains(p.district))score+=10;
    String shortName=DISTRICT.matcher(q).replaceFirst("").replaceFirst("(?:地铁站|站)?[A-Za-z]\\d?(?:出口|口)$","");
    if(!shortName.isEmpty()&&!p.title.isEmpty()&&(p.title.equals(shortName)||p.title.equals(shortName+"(地铁站)")))score+=8;
    if(!p.title.isEmpty()&&(q.endsWith(p.title)||p.title.equals(q+"(地铁站)")))score+=6;
    else if(p.name.endsWith(q))score+=5;
    else if(!p.title.isEmpty()&&p.title.contains(q))score+=3;
    else if(precise(p))score+=2;
    return score;
  }
  private static void add(List<Point> out,List<Point> found,String q){
    if(found==null)return;
    for(Point p:found){
      if(p==null||!p.valid()||!relevantArea(p,q))continue;
      boolean duplicate=false;
      for(Point prev:out){
        if(Math.abs(prev.lat-p.lat)<0.0001&&Math.abs(prev.lon-p.lon)<0.0001){duplicate=true;break;}
      }
      if(!duplicate)out.add(p);
    }
  }

  static Match resolve(String raw,Search search) throws Exception {
    String original=clean(raw);
    if(original.isEmpty())return null;
    String q=simplify(original);
    List<Point> points=new ArrayList<>();
    add(points,search.geocode(original),q);
    // Accept roads, towns and districts directly. A broad result for a more
    // specific query is a fallback while we look for a better named place.
    boolean direct=points.size()==1&&(precise(points.get(0))||points.get(0).name.endsWith(q));
    if(direct&&q.contains("地铁站")&&!points.get(0).name.contains("站"))direct=false;
    if(!direct){
      try {
        int before=points.size();
        add(points,search.keywords(original),q);
        String shorter=fallback(q).replaceFirst("(地铁站)[A-Za-z]\\d?(?:出口|口)$","$1");
        if(!original.equals(shorter)&&points.size()==before){
          add(points,search.keywords(shorter),q);
        }
      } catch(InterruptedException ex){
        throw ex;
      } catch(Exception ex){
        if(points.isEmpty())throw ex;
      }
    }
    if(points.isEmpty())return null;
    // Stable order keeps AMap's recommended result first for equal matches.
    points.sort((a,b)->Integer.compare(rank(b,q),rank(a,q)));
    boolean approximate=!original.equals(q)||!precise(points.get(0))||points.size()>1;
    return new Match(points,approximate);
  }
}
