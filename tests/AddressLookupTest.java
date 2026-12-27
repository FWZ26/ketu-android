package cn.ketu.tutor;

import java.util.*;
import cn.ketu.tutor.AddressLookup.Point;
import cn.ketu.tutor.AddressLookup.Match;

/** Synthetic search results only. No Android device, network or API key required. */
public final class AddressLookupTest {
  private static int passed;
  private static void check(boolean ok,String label){
    if(!ok)throw new AssertionError(label);
    System.out.println("OK "+label);passed++;
  }
  static final class Fake implements AddressLookup.Search {
    List<Point> geo=Collections.emptyList();
    Map<String,List<Point>> poi=new HashMap<>();
    List<String> requests=new ArrayList<>();
    boolean poiUnavailable;
    public List<Point> geocode(String address){
      requests.add("geo:"+address);return geo;
    }
    public List<Point> keywords(String address) throws Exception{
      requests.add("poi:"+address);
      if(poiUnavailable)throw new Exception("unavailable");
      return poi.get(address);
    }
  }
  public static void main(String[] args) throws Exception{
    Fake f=new Fake();
    Point road=new Point(23.10,113.20,"广州市示例区春风大道","示例区","道路",null);
    Point district=new Point(23.16,113.21,"广州市示例区","示例区","区县",null);
    Point city=new Point(23.17,113.22,"广东省广州市","","市",null);
    Point station=new Point(23.15,113.23,"广州市示例区春风站","示例区","公交地铁站点",null);
    Point local=new Point(23.14,113.24,"示例区 · 星河广场","示例区","关键词","星河广场");
    Point other=new Point(23.13,113.25,"另一区 · 星河广场","另一区","关键词","星河广场");

    check(AddressLookup.resolve("  ",f)==null&&f.requests.isEmpty(),"blank skipped");
    f.geo=Arrays.asList(road);
    Match m=AddressLookup.resolve("示例区春风大道",f);
    check(m.first()==road&&m.approximate&&f.requests.equals(Arrays.asList("geo:示例区春风大道")),"road forwarded as-is");
    f.geo=Arrays.asList(district);
    check(AddressLookup.resolve("示例区",f).first()==district,"district accepted");
    f.geo=Arrays.asList(station);
    check(!AddressLookup.resolve("春风站",f).approximate,"unique station");
    check(AddressLookup.resolve("春风站附近",f).approximate,"nearby station flagged");
    f=new Fake(); f.poi.put("星河广场",Arrays.asList(other,local,local));
    m=AddressLookup.resolve("星河广场附近",f);
    check(f.requests.equals(Arrays.asList("geo:星河广场附近","poi:星河广场附近","poi:星河广场")),"raw first, then nearby suffix removed");
    check(m.approximate&&m.options.size()==2&&m.first()==other,"stable order and deduplication");
    f.poi.put("示例区星河广场",Arrays.asList(other,local));
    f.geo=Arrays.asList(district);
    check(AddressLookup.resolve("示例区星河广场",f).first()==local,"requested district wins");
    f.geo=Arrays.asList(city);
    check(AddressLookup.resolve("未找到的街道",f)==null,"avoid city-centre fallback");
    f.geo=Arrays.asList(other,local);
    f.poiUnavailable=true;
    check(AddressLookup.resolve("示例区星河广场",f).first()==local,"keep valid locations when POI fails");
    f.geo=Arrays.asList(station,road);
    check(AddressLookup.resolve("春风站",f).first()==station,"multiple geocodes resolved without a prompt");
    f=new Fake();f.poi.put("南村",Arrays.asList(local));
    check(AddressLookup.resolve("南村",f).first()==local,"two-character search");
    f.geo=Arrays.asList(new Point(0,0,"无效位置","示例区","道路",null));
    check(AddressLookup.resolve("不明地址",f)==null,"no fake coordinates");
    f=new Fake();
    f.poi.put("示例区春风大道",Arrays.asList(road));
    check(AddressLookup.resolve("示例区新城街道春风大道",f).first()==road,"subdistrict plus road fallback");
    check(f.requests.equals(Arrays.asList("geo:示例区新城街道春风大道","poi:示例区新城街道春风大道","poi:示例区春风大道")),"district retained after raw lookup");
    f=new Fake(); f.poi.put("星河广场附近",Arrays.asList(local));
    check(AddressLookup.resolve("星河广场附近",f).first()==local&&f.requests.size()==2,"stop after successful keyword search");
    check(AddressLookup.inCity("广州","020","广州市",null,""),"city suffix");
    check(AddressLookup.inCity("广州市","020",null,"020",""),"city code");
    check(!AddressLookup.inCity("广州","020","佛山市","0757","广州路"),"out-of-city road excluded");
    AddressLookup.Locations places=new AddressLookup.Locations();
    f=new Fake();f.geo=Arrays.asList(station);
    places.find("广州","020","春风站",f);
    f.geo=Arrays.asList(road);
    places.find("广州","020","春风大道",f);
    for(int i=0;i<3;i++){
      places.find("广州","020","春风站",f);
      places.find("广州","020"," 春风大道 ",f);
    }
    check(f.requests.size()==2,"three refreshes make no additional location requests");
    places.find("广州","020","示例区春风大道",f);
    places.find("广州","020","春风站",f);
    check(f.requests.size()==3,"only changed address looked up");
    f.geo=Arrays.asList(station);
    places.find("广州","020","春风北站",f);
    check(places.find("广州","020","春风大道",f).first()==road&&f.requests.size()==4,"new origin reuses destination");
    places.find("佛山","0757","春风站",f);
    check(f.requests.size()==5,"new city resolves homonyms again");
    places.clear();places.find("佛山","0757","春风站",f);
    check(f.requests.size()==6,"disabled session drops locations");
    f.geo=Collections.emptyList();
    check(places.find("佛山","0757","新地址",f)==null,"unknown address");
    f.geo=Arrays.asList(station);
    check(places.find("佛山","0757","新地址",f).first()==station,"unsuccessful lookup retried");
    f=new Fake();
    Point wrong=new Point(23.23,113.26,"天河区星河湾","天河区","住宅区",null);
    Point right=new Point(23.12,113.26,"番禺区星河湾","番禺区","关键词","星河湾");
    f.geo=Arrays.asList(wrong);
    f.poi.put("广州市番禺区星河湾",Arrays.asList(wrong,right));
    check(AddressLookup.resolve("广州市番禺区星河湾",f).first()==right,"ignore precise geocode from wrong district");
    check(AddressLookup.resolve("番禺区未收录小区",f)==null,"do not silently use another district");
    f=new Fake();
    f.poi.put("春风地铁站",Arrays.asList(station));
    check(AddressLookup.resolve("春风地铁站B出口附近，步行约500米",f).first()==station,"retry station without walking note and exit");
    check(f.requests.get(0).equals("geo:春风地铁站B出口附近，步行约500米"),"raw station query first");
    System.out.println(passed+" address checks passed");
  }
}
