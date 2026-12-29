package cn.ketu.tutor;

import android.graphics.*;
import android.view.*;
import android.widget.*;
import android.text.TextUtils;
import com.amap.api.maps.*;
import com.amap.api.maps.model.*;
import java.util.*;
import org.json.*;

/** A local view in the activity rather than a separate network-enabled WebView. */
final class Overview extends LinearLayout {
  private final MainActivity host;
  private final JSONArray rows;
  private final int ink, muted, accent, paper;
  private TextureMapView view;
  private AMap map;
  private TextView label,description;
  private int selected=0;
  private boolean resumed;
  private final List<LatLng> places=new ArrayList<>();
  private LatLngBounds bounds;
  private LatLng origin;
  private boolean singlePoint;

  Overview(MainActivity owner,JSONObject payload) throws Exception{
    super(owner);
    host=owner;
    rows=payload.getJSONArray("rows");
    if(rows.length()==0)throw new IllegalArgumentException();
    boolean dark=payload.optBoolean("dark");
    ink=dark?0xffe6f6f2:0xff143b36;
    muted=dark?0xffafc7c1:0xff526760;
    accent=dark?0xff91e7bf:0xff087564;
    paper=dark?0xff142624:0xffffffff;
    setBackgroundColor(paper);setOrientation(VERTICAL);setClickable(true);
    LinearLayout top=line();
    top.addView(action("返回",v->host.closeOverview()));
    top.addView(text("地图总览 · "+rows.length()+" 单",17,ink,true),flex());
    top.addView(action("看全部",v->fit()));
    addView(top,full(52));
    LinearLayout legend=line();
    int limit=payload.optInt("limit",30);
    legend.addView(text("● "+limit+" 分内",12,0xff17a474,true),flex());
    legend.addView(text("● "+(limit*2)+" 分内",12,dark?0xffffc76c:0xffac670d,true),flex());
    legend.addView(text("● 更远",12,dark?0xffff998c:0xffbf4a38,true),flex());
    legend.addView(text("● 待查",12,muted,true),flex());
    addView(legend,full(34));
    label=text("",16,ink,true);
    description=text("",13,muted,false);
    label.setSingleLine();label.setEllipsize(TextUtils.TruncateAt.END);
    description.setMaxLines(2);description.setEllipsize(TextUtils.TruncateAt.END);
    LinearLayout controls=line();
    controls.addView(action("上一单",v->select((selected+rows.length()-1)%rows.length(),true)),flex());
    controls.addView(action("查看详情",v->host.selectOnMap(rows.optJSONObject(selected).optString("id"))),flex());
    controls.addView(action("下一单",v->select((selected+1)%rows.length(),true)),flex());
    addView(label,full(40));addView(description,full(46));addView(controls,full(48));
    Map<String,List<Integer>> groups=new LinkedHashMap<>();
    LatLngBounds.Builder builder=new LatLngBounds.Builder();
    if(!payload.optString("origin").isEmpty()){origin=coord(payload.getString("origin"));builder.include(origin);}
    for(int i=0;i<rows.length();i++){
      LatLng loc=coord(rows.getJSONObject(i).getString("point"));
      String key=String.format(Locale.US,"%.6f,%.6f",loc.longitude,loc.latitude);
      places.add(loc);builder.include(loc);
      if(!groups.containsKey(key))groups.put(key,new ArrayList<Integer>());
      groups.get(key).add(i);
    }
    bounds=builder.build();
    singlePoint=groups.size()==1&&(origin==null||origin.equals(places.get(0)));
    select(0,false);
    MapsInitializer.updatePrivacyShow(owner,true,true);
    MapsInitializer.updatePrivacyAgree(owner,true);
    MapsInitializer.setApiKey(owner.prefs.getString("key",""));
    MapsInitializer.setProtocol(MapsInitializer.HTTPS);
    MapsInitializer.initialize(owner.getApplicationContext());
    view=new TextureMapView(owner);
    addView(view,2,new LayoutParams(-1,0,1));
    try{
      view.onCreate(null);map=view.getMap();
      if(map==null)throw new IllegalStateException();
      map.setMapType(dark?AMap.MAP_TYPE_NIGHT:AMap.MAP_TYPE_NORMAL);
      map.getUiSettings().setScaleControlsEnabled(true);
      map.getUiSettings().setRotateGesturesEnabled(false);
      map.getUiSettings().setTiltGesturesEnabled(false);
      if(origin!=null)map.addMarker(new MarkerOptions().position(origin).anchor(.5f,1f).icon(pin("出发",0xff345dc0)));
      for(List<Integer> ids:groups.values()){
        int idx=ids.get(0);JSONObject item=rows.getJSONObject(idx);int min=item.optInt("min");
        String name=ids.size()>1?ids.size()+" 单":min>0?(item.optBoolean("approx")?"约":"")+min+"分":"待查";
        int color=ids.size()>1?0xff405478:min<=0?0xff596c70:min<=limit?0xff087564:min<=limit*2?0xffac670d:0xffbb4734;
        Marker m=map.addMarker(new MarkerOptions().position(places.get(idx)).anchor(.5f,1f).icon(pin(name,color)));
        if(m!=null)m.setObject(ids);
      }
      map.setOnMarkerClickListener(m->{
        Object obj=m.getObject();
        if(obj instanceof List){
          List<?> ids=(List<?>)obj;
          int i=(ids.indexOf(selected)+1)%ids.size();
          select((Integer)ids.get(i),false);
        }else fit();
        return true;
      });
      map.setOnMapLoadedListener(this::fit);
      view.post(this::fit);
    }catch(Exception|LinkageError e){destroy();throw e;}
  }
  private LatLng coord(String point){
    String[] p=point.split(",");
    double lon=Double.parseDouble(p[0]),lat=Double.parseDouble(p[1]);
    if(!(lon>0&&lon<=180&&lat>0&&lat<=90))throw new IllegalArgumentException();
    return new LatLng(lat,lon);
  }
  private void select(int i,boolean zoom){
    selected=i;
    JSONObject j=rows.optJSONObject(i);
    label.setText((i+1)+"/"+rows.length()+"   "+j.optString("title")+"   "+j.optString("price"));
    description.setText(j.optString("summary")+"\n"+j.optString("address"));
    if(zoom&&map!=null)map.animateCamera(CameraUpdateFactory.newLatLngZoom(places.get(i),15f));
  }
  private void fit(){
    if(map==null||view==null||view.getWidth()<dp(110)||view.getHeight()<dp(110))return;
    map.moveCamera(singlePoint?CameraUpdateFactory.newLatLngZoom(places.get(0),15f):
      CameraUpdateFactory.newLatLngBounds(bounds,view.getWidth(),view.getHeight(),dp(48)));
  }
  private BitmapDescriptor pin(String caption,int color){
    Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setTextSize(dp(13));p.setFakeBoldText(true);p.setTextAlign(Paint.Align.CENTER);
    int w=(int)Math.ceil(p.measureText(caption))+dp(20);
    Bitmap b=Bitmap.createBitmap(w,dp(38),Bitmap.Config.ARGB_8888);
    Canvas c=new Canvas(b);
    p.setColor(color);Path tip=new Path();
    tip.moveTo(w/2f-dp(7),dp(25));tip.lineTo(w/2f,dp(38));tip.lineTo(w/2f+dp(7),dp(25));tip.close();c.drawPath(tip,p);
    p.setColor(Color.WHITE);c.drawRoundRect(0,0,w,dp(30),dp(14),dp(14),p);
    p.setColor(color);c.drawRoundRect(dp(1),dp(1),w-dp(1),dp(29),dp(13),dp(13),p);
    p.setColor(Color.WHITE);c.drawText(caption,w/2f,dp(15)-(p.descent()+p.ascent())/2,p);
    return BitmapDescriptorFactory.fromBitmap(b);
  }
  private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
  private LayoutParams flex(){return new LayoutParams(0,-1,1);}
  private LayoutParams full(int h){return new LayoutParams(-1,dp(h));}
  private LinearLayout line(){LinearLayout l=new LinearLayout(host);l.setGravity(Gravity.CENTER);return l;}
  private TextView text(String s,int size,int color,boolean bold){
    TextView t=new TextView(host);t.setGravity(Gravity.CENTER);t.setTextSize(size);
    t.setTextColor(color);t.setText(s);t.setPadding(dp(4),0,dp(4),0);
    if(bold)t.setTypeface(Typeface.DEFAULT_BOLD);return t;
  }
  private TextView action(String s,OnClickListener click){
    TextView v=text(s,15,accent,true);v.setPadding(dp(14),dp(12),dp(14),dp(12));v.setOnClickListener(click);return v;
  }
  void resume(){if(!resumed&&view!=null){view.onResume();resumed=true;}}
  void pause(){if(resumed&&view!=null){view.onPause();resumed=false;}}
  void destroy(){pause();if(view!=null)view.onDestroy();map=null;view=null;}
}
