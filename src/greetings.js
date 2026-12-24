// Festgrüße in weiteren Sprachen: [Name der Sprache, Gruß zu den Feiertagen, Gruß zum neuen Jahr]
// Neue Sprache? Eine Zeile ergänzen, sie erscheint von selbst in der Auswahl.
const GREET={
  de:['Deutsch','Frohe Feiertage','Frohes neues Jahr'],
  en:['English','Happy holidays','Happy New Year'],
  fr:['Français','Joyeuses fêtes','Bonne année'],
  es:['Español','Felices fiestas','Feliz Año Nuevo'],
  it:['Italiano','Buone feste','Buon anno'],
  tr:['Türkçe','Mutlu yıllar','Mutlu yıllar'],
  ar:['العربية','أعياد سعيدة','سنة جديدة سعيدة'],
  pl:['Polski','Wesołych Świąt','Szczęśliwego Nowego Roku'],
  uk:['Українська','Веселих свят','З Новим роком'],
  zh:['中文','节日快乐','新年快乐'],
  pt:['Português','Boas festas','Feliz Ano Novo'],
  nl:['Nederlands','Fijne feestdagen','Gelukkig Nieuwjaar'],
};
const WORLD=['fr','ar','es','tr','it','pl','uk','zh']; // Auswahl für „Mehrere im Wechsel“
// Welche Zeilen im Wechsel stehen: zuerst die eigene, danach die Grüße
const greets=st=>{const l=st.more=='all'?[st.lang=='de'?'en':'de',...WORLD]:GREET[st.more]?[st.more]:[],n=/^(newyear|lunar)$/.test(st.kind)?2:1;return[st.head,...l.map(k=>GREET[k][n])]};
// In der Karte: gleichmäßig bis zum Umdrehen verteilt. s = Sekunde der Schleife. Ergebnis: [Text, Deckkraft]
const greetAt=(st,s)=>{const g=greets(st);if(g.length<2||s<T.un||s>=T.back)return[st.head,1];const d=(T.flip-T.un)/(g.length-1),k=Math.min(g.length-2,Math.floor((s-T.un)/d)),u=s-T.un-k*d;return[g[k+1],Math.min(1,u/.16,k==g.length-2?1:(d-u)/.12)]};
// In der Vorschau: läuft ruhig weiter
const greetLive=(st,s)=>{const g=greets(st);if(g.length<2)return[st.head,1];const d=1.7,k=Math.floor(s/d)%g.length,u=s%d;return[g[k],Math.min(1,u/.2,(d-u)/.16)]};
