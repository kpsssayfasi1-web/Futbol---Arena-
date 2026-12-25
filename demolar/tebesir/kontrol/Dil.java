import org.languagetool.*; import java.nio.charset.StandardCharsets; import java.io.*;
/** İngilizce dil bilgisi denetimi (LanguageTool, çevrimdışı). Girdi: satır başına bir cümle. Çıktı: satırNo TAB kural TAB sorunlu yer TAB açıklama TAB öneriler. */
public class Dil { public static void main(String[] a) throws Exception {
  var in = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8)); var out = new PrintStream(System.out, true, StandardCharsets.UTF_8);
  var lt = new JLanguageTool(Languages.getLanguageForShortCode("en-US")); String s; int n = 0;
  while ((s = in.readLine()) != null) { for (var m : lt.check(s)) { var o = m.getSuggestedReplacements();
    out.println(n + "\t" + m.getRule().getId() + "\t" + s.substring(m.getFromPos(), m.getToPos()) + "\t" + m.getMessage().replaceAll("\\s+", " ") + "\t" + String.join(" | ", o.subList(0, Math.min(3, o.size())))); } n++; } } }
