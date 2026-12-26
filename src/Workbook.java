package cn.ketu.tutor;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.zip.*;
import org.json.*;

final class Workbook {
  static final String NS="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  static final String REL="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  static void entry(ZipOutputStream z,String path,String xml) throws IOException{
    z.putNextEntry(new ZipEntry(path));z.write(xml.getBytes(StandardCharsets.UTF_8));z.closeEntry();
  }
  static String relation(String type,String target){
    return "<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\""+REL+"/"+type+"\" Target=\""+target+"\"/></Relationships>";
  }
  static void write(OutputStream stream,JSONArray rows)throws Exception{
    try(ZipOutputStream z=new ZipOutputStream(stream)){
      entry(z,"[Content_Types].xml","<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/><Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/><Override PartName=\"/xl/worksheets/sheet1.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\"/></Types>");
      entry(z,"_rels/.rels",relation("officeDocument","xl/workbook.xml"));
      entry(z,"xl/workbook.xml","<workbook xmlns=\""+NS+"\" xmlns:r=\""+REL+"\"><sheets><sheet name=\"家教清单\" sheetId=\"1\" r:id=\"rId1\"/></sheets></workbook>");
      entry(z,"xl/_rels/workbook.xml.rels",relation("worksheet","worksheets/sheet1.xml"));
      StringBuilder xml=new StringBuilder("<worksheet xmlns=\""+NS+"\"><sheetViews><sheetView workbookViewId=\"0\"><pane ySplit=\"1\" topLeftCell=\"A2\" state=\"frozen\"/></sheetView></sheetViews><cols>");
      int[] widths={20,12,24,38,14,14,12,12,48,20,20,14,9,40,32,20};
      for(int i=1;i<=widths.length;i++)xml.append("<col min=\""+i+"\" max=\""+i+"\" width=\""+widths[i-1]+"\" customWidth=\"1\"/>");
      xml.append("</cols><sheetData>");
      for(int i=0;i<rows.length();i++){
        JSONArray row=rows.getJSONArray(i);xml.append("<row r=\""+(i+1)+"\">");
        for(int j=0;j<row.length();j++){
          Object value=row.get(j);
          xml.append("<c r=\""+(char)('A'+j)+(i+1)+"\"");
          if(value instanceof Number)xml.append("><v>"+value+"</v></c>");
          else{
            String escaped=String.valueOf(value).replaceAll("[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F]","").replace("&","&amp;").replace("<","&lt;").replace(">","&gt;");
            xml.append(" t=\"inlineStr\"><is><t xml:space=\"preserve\">"+escaped+"</t></is></c>");
          }
        }xml.append("</row>");
      }
      xml.append("</sheetData><autoFilter ref=\"A1:P"+rows.length()+"\"/></worksheet>");
      entry(z,"xl/worksheets/sheet1.xml",xml.toString());
    }
  }
}
