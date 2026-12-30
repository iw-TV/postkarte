// Festgrüße in weiteren Sprachen: [Name der Sprache, Gruß zu den Feiertagen, Gruß zum neuen Jahr, zum Geburtstag, Dank, zur Geburt]
// Neue Sprache? Eine Zeile ergänzen, sie erscheint von selbst in der Auswahl.
const GREET={
  de:['Deutsch','Frohe Feiertage','Frohes neues Jahr','Alles Gute zum Geburtstag','Vielen Dank','Willkommen auf der Welt'],
  en:['English','Happy holidays','Happy New Year','Happy birthday','Thank you so much','Welcome to the world'],
  fr:['Français','Joyeuses fêtes','Bonne année','Joyeux anniversaire','Merci beaucoup','Bienvenue au monde'],
  es:['Español','Felices fiestas','Feliz Año Nuevo','Feliz cumpleaños','Muchas gracias','Felicidades por el bebé'],
  it:['Italiano','Buone feste','Buon anno','Buon compleanno','Grazie mille','Auguri per la nascita'],
  tr:['Türkçe','Mutlu yıllar','Mutlu yıllar','Doğum günün kutlu olsun','Çok teşekkürler','Dünyaya hoş geldin'],
  ar:['العربية','أعياد سعيدة','سنة جديدة سعيدة','عيد ميلاد سعيد','شكرًا جزيلًا','مبارك المولود الجديد'],
  pl:['Polski','Wesołych Świąt','Szczęśliwego Nowego Roku','Wszystkiego najlepszego','Dziękuję bardzo','Witaj na świecie'],
  uk:['Українська','Веселих свят','З Новим роком','З днем народження','Щиро дякую','З народженням малюка'],
  zh:['中文','节日快乐','新年快乐','生日快乐','非常感谢','欢迎来到这个世界'],
  pt:['Português','Boas festas','Feliz Ano Novo','Feliz aniversário','Agradeço muito','Parabéns pelo bebé'],
  nl:['Nederlands','Fijne feestdagen','Gelukkig Nieuwjaar','Fijne verjaardag','Hartelijk dank','Welkom op de wereld'],
};
const WORLD=['fr','ar','es','tr','it','pl','uk','zh']; // Auswahl für „Mehrere im Wechsel“
// Drohnenshow, Schritt „Grüße“: erst die eigene Sprache, dann drei bis vier andere. In Luxemburg beginnt es auf Luxemburgisch
const grussFolge=st=>[...(/lux/.test(st.kind)?['Schéint neit Joer']:[]),...[st.lang,...(GREET[st.more]?[st.more]:[]),st.lang=='de'?'en':'de','fr','es','zh'].filter((k,i,a)=>a.indexOf(k)==i).slice(0,/lux/.test(st.kind)?3:4).map(k=>GREET[k][2])];
// Welche Zeilen im Wechsel stehen: zuerst die eigene, danach die Grüße
const greets=st=>{const l=st.more=='all'?[st.lang=='de'?'en':'de',...WORLD]:GREET[st.more]?[st.more]:[],n={geb:3,dank:4,kind:5}[CITY[st.kind].anlass]||(CITY[st.kind].jahr||st.kind=='lunar'?2:1);return[st.head,...l.map(k=>GREET[k][n])]};
// In der Karte: gleichmäßig bis zum Umdrehen verteilt. s = Sekunde der Schleife. Ergebnis: [Text, Deckkraft]
const greetAt=(st,s)=>{const g=greets(st),T=drehbuch(st);if(g.length<2||s<T.un||s>=T.back)return[st.head,1];const d=(T.flip-T.un)/(g.length-1),k=Math.min(g.length-2,Math.floor((s-T.un)/d)),u=s-T.un-k*d;return[g[k+1],Math.min(1,u/.16,k==g.length-2?1:(d-u)/.12)]};
// In der Vorschau: läuft ruhig weiter
const greetLive=(st,s)=>{const g=greets(st);if(g.length<2)return[st.head,1];const d=1.7,k=Math.floor(s/d)%g.length,u=s%d;return[g[k],Math.min(1,u/.2,(d-u)/.16)]};
