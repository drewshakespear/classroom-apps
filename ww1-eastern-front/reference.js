/* The Eastern Front, 1914–1918: campaigns, event types, nations, world context, places, glossary. */
(function () {
  "use strict";
  // Campaigns: the category of each event (colour on the map)
  window.EF_CATEGORIES = [
    { id: "eprussia1914", name: "Invasion of East Prussia & Tannenberg", short: "East Prussia 1914", years: "Aug–Sep 1914", color: "#882d17",
      text: "To help France, Russia attacked Germany sooner than expected, sending two armies into East Prussia. The Germans, under Hindenburg and Ludendorff, used railways and intercepted Russian radio messages to destroy one Russian army at Tannenberg and drive the other out at the Masurian Lakes." },
    { id: "galicia1914", name: "Galicia, the Carpathians & Przemyśl", short: "Galicia 1914–15", years: "Aug 1914–Apr 1915", color: "#e07800",
      text: "Austria-Hungary's armies attacked into Russian Poland but were routed in the Battle of Galicia, losing Lemberg and about 400,000 men in three weeks. The Russians besieged the fortress of Przemyśl and fought their way into the Carpathian mountains, where a winter war in deep snow cost both sides hundreds of thousands of men." },
    { id: "poland1914", name: "Poland: Warsaw, Łódź & the winter battles", short: "Poland 1914–15", years: "Sep 1914–Mar 1915", color: "#b88600",
      text: "German armies twice attacked towards Warsaw in the autumn of 1914, and fought the Russians to a standstill at Łódź. Over the winter the Germans tried poison gas for the first time in the east and drove the Russians out of East Prussia for good in the Winter Battle in Masuria." },
    { id: "retreat1915", name: "Gorlice–Tarnów & the Great Retreat", short: "Great Retreat 1915", years: "May–Oct 1915", color: "#7aa000",
      text: "A German and Austro-Hungarian breakthrough at Gorlice–Tarnów in May 1915 began the 'Great Retreat'. Short of shells and rifles, the Russian armies gave up Galicia, Poland, Lithuania and Courland. By October the front had moved up to 450 km east, and millions of civilians had fled or been driven from their homes." },
    { id: "brusilov1916", name: "Lake Naroch & the Brusilov Offensive", short: "Brusilov 1916", years: "Mar–Oct 1916", color: "#0a84c6",
      text: "Russia attacked to help its allies at Verdun and on the Somme. The Lake Naroch offensive failed in the spring mud, but in June General Brusilov's surprise attacks on a wide front broke the Austro-Hungarian army. It was Russia's greatest victory of the war, and one of the bloodiest offensives in history." },
    { id: "romania", name: "Romania 1916–1918", short: "Romania", years: "Aug 1916–May 1918", color: "#00989a",
      text: "Romania joined the Allies in August 1916 and invaded Transylvania, but German, Austro-Hungarian, Bulgarian and Ottoman armies counter-attacked from two sides and took Bucharest in December. In 1917 the rebuilt Romanian army held the line in Moldavia at Mărăști and Mărășești, until Russia's collapse forced Romania to make peace." },
    { id: "revolution1917", name: "Revolution & the last Russian offensives", short: "Revolution 1917", years: "Dec 1916–Dec 1917", color: "#be0032",
      text: "War weariness, hunger and anger at the government brought revolution in Petrograd in March 1917, and Tsar Nicholas II gave up his throne. The new Provisional Government kept fighting, but its last offensive failed, the army fell apart, the Germans took Riga, and in November the Bolsheviks seized power and asked for peace." },
    { id: "brest1918", name: "Brest-Litovsk & the German empire in the east", short: "Brest-Litovsk 1918", years: "Dec 1917–Nov 1918", color: "#4a4a4a",
      text: "At Brest-Litovsk, Germany demanded huge areas of the former Russian Empire. When the Bolsheviks refused, the German army advanced almost unopposed, forcing them to sign. Germany and Austria-Hungary occupied the Baltic lands and Ukraine until their own defeat in November 1918; new nations declared their independence." },
    { id: "seaair", name: "The Baltic, the Black Sea & the air", short: "Sea & air", years: "1914–1918", color: "#3949ab",
      text: "German and Russian fleets fought with mines and submarines in the Baltic, and the Russian and Ottoman fleets in the Black Sea. In the air, Russia built the world's first four-engined bomber, and a Russian pilot made the first ramming attack in history." },
    { id: "people", name: "Occupation, civilians & soldiers' lives", short: "People & occupation", years: "1914–1918", color: "#9a6a3a",
      text: "The Eastern Front moved far more than the Western Front, so millions of civilians lived through invasion, occupation, deportation and flight. Peoples without a state of their own, such as Poles, Czechs, Slovaks, Latvians and Ukrainians, fought on both sides, often hoping the war would bring them independence." },
  ];

  // Event types (shape of the dot)
  window.EF_TYPES = [
    { id: "battle", name: "Battle", shape: "circle" },
    { id: "offensive", name: "Offensive or campaign", shape: "circle2" },
    { id: "siege", name: "Siege or fortress", shape: "square" },
    { id: "first", name: "New weapon, tactic or 'first'", shape: "star" },
    { id: "political", name: "Political or command event", shape: "diamond" },
    { id: "civilian", name: "Civilians & soldiers' lives", shape: "triangle" },
    { id: "naval", name: "Naval or air action", shape: "hexagon" },
  ];

  // Nations taking part (filter)
  window.EF_NATIONS = [
    { id: "ru", name: "Russia (Russian Empire, then Soviet Russia)" },
    { id: "de", name: "Germany" },
    { id: "ah", name: "Austria-Hungary" },
    { id: "ro", name: "Romania" },
    { id: "bg", name: "Bulgaria" },
    { id: "ot", name: "Ottoman Empire" },
    { id: "pl", name: "Poles (Polish Legions and units)" },
    { id: "cz", name: "Czechs & Slovaks (Czechoslovak Legion)" },
    { id: "lv", name: "Latvians (Latvian Riflemen)" },
    { id: "ua", name: "Ukrainians" },
    { id: "fi", name: "Finland" },
    { id: "rs", name: "Serbian volunteers" },
  ];

  // World context: events away from the Eastern Front, shown on the timeline (not on the map)
  window.EF_CONTEXT = [
    { s: "1914-06-28", n: "Archduke Franz Ferdinand assassinated in Sarajevo" },
    { s: "1914-07-28", n: "Austria-Hungary declares war on Serbia" },
    { s: "1914-08-03", n: "Germany declares war on France and invades Belgium" },
    { s: "1914-08-04", n: "Britain declares war on Germany" },
    { s: "1914-08-06", n: "Austria-Hungary declares war on Russia" },
    { s: "1914-09-06", n: "First Battle of the Marne: the German advance on Paris is stopped" },
    { s: "1914-11-02", n: "Russia declares war on the Ottoman Empire" },
    { s: "1914-12-22", n: "Battle of Sarikamish in the Caucasus: an Ottoman army is destroyed by the Russians and the winter" },
    { s: "1915-04-24", n: "The Armenian Genocide begins in the Ottoman Empire" },
    { s: "1915-04-25", n: "Allied landings at Gallipoli, meant to open a sea route to Russia" },
    { s: "1915-05-23", n: "Italy enters the war on the Allied side" },
    { s: "1915-10-14", n: "Bulgaria joins the Central Powers; Serbia is overrun by December" },
    { s: "1916-02-16", n: "Russians capture Erzurum in eastern Anatolia" },
    { s: "1916-02-21", n: "Battle of Verdun begins" },
    { s: "1916-07-01", n: "Battle of the Somme begins" },
    { s: "1916-08-29", n: "Hindenburg and Ludendorff take over the German high command" },
    { s: "1916-11-21", n: "Emperor Franz Joseph of Austria-Hungary dies; Karl I succeeds him" },
    { s: "1917-02-01", n: "Germany restarts unrestricted submarine warfare" },
    { s: "1917-04-06", n: "The United States declares war on Germany" },
    { s: "1917-10-24", n: "Battle of Caporetto: Italy suffers a heavy defeat" },
    { s: "1918-01-08", n: "President Wilson's Fourteen Points call for an independent Poland" },
    { s: "1918-03-21", n: "Germany's Spring Offensive begins on the Western Front, using divisions moved from the east" },
    { s: "1918-05-25", n: "The Czechoslovak Legion revolts along the Trans-Siberian Railway; the Russian Civil War spreads" },
    { s: "1918-07-17", n: "The Bolsheviks kill the former Tsar Nicholas II and his family at Yekaterinburg" },
    { s: "1918-08-02", n: "British and other Allied troops land at Arkhangelsk in northern Russia" },
    { s: "1918-09-29", n: "Bulgaria signs an armistice" },
    { s: "1918-10-30", n: "The Ottoman Empire signs an armistice" },
    { s: "1918-11-03", n: "Austria-Hungary signs an armistice and breaks apart" },
    { s: "1918-11-09", n: "Kaiser Wilhelm II abdicates; Germany becomes a republic" },
  ];

  // Labelled places on the map. k: 1 = capital, 2 = major city, 3 = town on the front, 4 = small place (only when zoomed in)
  window.EF_PLACES = [
    ["Berlin", 13.40, 52.52, 1], ["Vienna", 16.37, 48.21, 1], ["Petrograd", 30.32, 59.94, 1], ["Moscow", 37.62, 55.75, 1], ["Bucharest", 26.10, 44.43, 1],
    ["Sofia", 23.32, 42.70, 1], ["Constantinople", 28.98, 41.01, 1], ["Budapest", 19.04, 47.50, 1], ["Belgrade", 20.46, 44.82, 1], ["Stockholm", 18.07, 59.33, 1],
    ["Copenhagen", 12.57, 55.68, 1], ["Warsaw", 21.01, 52.23, 1], ["Kiev", 30.52, 50.45, 2], ["Helsingfors (Helsinki)", 24.94, 60.17, 2], ["Prague", 14.42, 50.08, 2],
    ["Königsberg", 20.51, 54.71, 2], ["Danzig", 18.65, 54.35, 2], ["Riga", 24.11, 56.95, 2], ["Vilna", 25.28, 54.69, 2], ["Kovno", 23.90, 54.90, 2],
    ["Minsk", 27.56, 53.90, 2], ["Lemberg (Lviv)", 24.03, 49.84, 2], ["Kraków", 19.94, 50.06, 2], ["Łódź", 19.46, 51.76, 2], ["Odessa", 30.73, 46.48, 2],
    ["Kharkov", 36.23, 50.00, 2], ["Breslau", 17.04, 51.11, 2], ["Posen", 16.93, 52.41, 2], ["Iași", 27.59, 47.16, 2], ["Smolensk", 32.05, 54.78, 2],
    ["Reval (Tallinn)", 24.75, 59.44, 2], ["Sevastopol", 33.52, 44.60, 2], ["Rostov", 39.72, 47.23, 2], ["Czernowitz", 25.94, 48.29, 2], ["Brest-Litovsk", 23.66, 52.09, 2],
    ["Lublin", 22.57, 51.25, 2], ["Stettin", 14.55, 53.43, 2], ["Dresden", 13.74, 51.05, 2], ["Munich", 11.58, 48.14, 2], ["Trieste", 13.77, 45.65, 2],
    ["Constanța", 28.63, 44.17, 2], ["Kishinev", 28.86, 47.01, 2], ["Salonika", 22.94, 40.64, 2], ["Pskov", 28.33, 57.82, 2], ["Christiania (Oslo)", 10.75, 59.91, 2],
    ["Varna", 27.91, 43.21, 3], ["Ekaterinoslav", 35.05, 48.46, 3], ["Poltava", 34.55, 49.59, 3], ["Gomel", 30.98, 52.44, 3], ["Vitebsk", 30.20, 55.19, 3],
    ["Mogilev", 30.33, 53.90, 3], ["Dvinsk", 26.53, 55.87, 3], ["Narva", 28.19, 59.38, 3], ["Libau", 21.01, 56.51, 3], ["Memel", 21.13, 55.71, 3],
    ["Tannenberg", 20.13, 53.49, 3], ["Thorn", 18.60, 53.01, 3], ["Grodno", 23.83, 53.68, 3], ["Kovel", 24.71, 51.21, 3], ["Lutsk", 25.33, 50.75, 3],
    ["Rovno", 26.25, 50.62, 3], ["Tarnopol", 25.59, 49.55, 3], ["Stanislau", 24.71, 48.92, 3], ["Przemyśl", 22.77, 49.78, 3], ["Tarnów", 20.99, 50.01, 3],
    ["Gorlice", 21.16, 49.65, 3], ["Kassa (Košice)", 21.26, 48.72, 3], ["Baranovichi", 26.00, 53.13, 3], ["Pinsk", 26.10, 52.11, 3], ["Zhitomir", 28.66, 50.25, 3],
    ["Vinnitsa", 28.47, 49.23, 3], ["Nikolaev", 31.99, 46.97, 3], ["Novorossiysk", 37.77, 44.72, 3], ["Kursk", 36.19, 51.73, 3], ["Voronezh", 39.20, 51.66, 3],
    ["Brașov", 25.59, 45.65, 3], ["Sibiu", 24.15, 45.79, 3], ["Ploiești", 26.02, 44.94, 3], ["Craiova", 23.80, 44.32, 3], ["Focșani", 27.18, 45.70, 3],
    ["Galați", 28.05, 45.44, 3], ["Cluj", 23.59, 46.77, 3], ["Leipzig", 12.37, 51.34, 3], ["Graz", 15.44, 47.07, 3], ["Venice", 12.33, 45.44, 3],
    ["Zagreb", 15.98, 45.81, 3], ["Sarajevo", 18.41, 43.86, 3], ["Gothenburg", 11.97, 57.71, 3], ["Kronstadt", 29.77, 59.99, 4],
    ["Mitau", 23.72, 56.65, 4], ["Tilsit", 21.88, 55.08, 4], ["Insterburg", 21.80, 54.63, 4], ["Gumbinnen", 22.20, 54.59, 4], ["Allenstein", 20.48, 53.78, 4],
    ["Lötzen", 21.77, 54.03, 4], ["Białystok", 23.16, 53.13, 4], ["Osowiec", 22.65, 53.48, 4], ["Łomża", 22.07, 53.18, 4], ["Mława", 20.38, 53.11, 4],
    ["Przasnysz", 20.88, 53.02, 4], ["Novogeorgievsk", 20.68, 52.43, 4], ["Ivangorod", 21.85, 51.56, 4], ["Radom", 21.15, 51.40, 4], ["Kielce", 20.63, 50.87, 4],
    ["Częstochowa", 19.12, 50.81, 4], ["Sandomierz", 21.75, 50.68, 4], ["Kraśnik", 22.22, 50.92, 4], ["Zamość", 23.25, 50.72, 4], ["Chełm", 23.47, 51.13, 4],
    ["Dubno", 25.73, 50.42, 4], ["Brody", 25.15, 50.08, 4], ["Kolomea", 25.04, 48.53, 4], ["Halicz", 24.71, 49.12, 4], ["Jarosław", 22.68, 50.02, 4],
    ["Rzeszów", 22.00, 50.04, 4], ["Nowy Sącz", 20.69, 49.62, 4], ["Limanowa", 20.42, 49.71, 4], ["Dukla", 21.68, 49.56, 4], ["Ungvár", 22.30, 48.62, 4],
    ["Smorgon", 26.40, 54.48, 4], ["Molodechno", 26.85, 54.31, 4], ["Jacobstadt", 25.86, 56.49, 4], ["Kalusz", 24.37, 49.02, 4], ["Brzeżany", 24.94, 49.45, 4],
    ["Zborov", 25.14, 49.66, 4], ["Orsha", 30.42, 54.51, 4], ["Bobruisk", 29.22, 53.14, 4], ["Berdichev", 28.58, 49.90, 4], ["Kamenets-Podolsky", 26.58, 48.68, 4],
    ["Kherson", 32.62, 46.64, 4], ["Simferopol", 34.10, 44.95, 4], ["Taganrog", 38.90, 47.21, 4], ["Belgorod", 36.59, 50.60, 4], ["Novgorod", 31.27, 58.52, 4],
    ["Vyborg", 28.75, 60.71, 4], ["Pernau", 24.50, 58.38, 4], ["Dorpat (Tartu)", 26.72, 58.38, 4], ["Mărășești", 27.23, 45.88, 4], ["Târgu Jiu", 23.28, 45.04, 4],
    ["Turtucaia", 26.62, 44.05, 4], ["Silistra", 27.26, 44.12, 4], ["Cernavodă", 28.03, 44.34, 4], ["Tulcea", 28.80, 45.18, 4], ["Ruse", 25.97, 43.85, 4],
    ["Svishtov", 25.35, 43.62, 4], ["Orșova", 22.40, 44.72, 4], ["Brăila", 27.97, 45.27, 4], ["Bacău", 26.91, 46.57, 4], ["Lübeck", 10.69, 53.87, 4],
    ["Debrecen", 21.63, 47.53, 4], ["Adrianople", 26.56, 41.68, 4], ["Bender", 29.48, 46.83, 4],
  ];

  // Country labels (1914 names), k: 1 large, 2 medium, 3 small (zoomed in)
  window.EF_LABELS = [
    ["RUSSIAN EMPIRE", 34.5, 54.6, 1], ["GERMAN EMPIRE", 12.6, 52.0, 1], ["AUSTRIA-HUNGARY", 20.6, 46.8, 1], ["ROMANIA", 24.3, 44.75, 2], ["BULGARIA", 25.2, 42.85, 2],
    ["SERBIA", 21.0, 43.75, 2], ["MONTENEGRO", 19.2, 42.75, 3], ["ALBANIA", 20.1, 41.0, 3], ["GREECE", 22.4, 40.25, 2], ["OTTOMAN EMPIRE", 32.5, 40.6, 1],
    ["SWEDEN", 14.8, 58.6, 2], ["NORWAY", 11.0, 60.6, 2], ["DENMARK", 10.4, 56.2, 3], ["KINGDOM OF ITALY", 12.4, 43.4, 2],
  ];
  // Region labels (historic provinces and areas), shown with the "Region names" layer when zoomed in
  window.EF_REGIONS = [
    ["EAST PRUSSIA", 21.0, 54.15], ["GALICIA", 22.6, 49.45], ["RUSSIAN POLAND", 20.6, 51.9], ["BUKOVINA", 25.55, 47.85], ["TRANSYLVANIA", 24.2, 46.35],
    ["WALLACHIA", 24.9, 44.25], ["MOLDAVIA", 27.0, 46.85], ["DOBRUJA", 28.45, 44.55], ["BESSARABIA", 28.65, 46.55], ["COURLAND", 22.6, 56.75],
    ["LIVONIA", 25.9, 57.55], ["ESTONIA", 25.6, 58.85], ["LITHUANIA", 24.0, 55.45], ["FINLAND", 26.3, 60.75], ["UKRAINE", 32.5, 49.0],
    ["BELORUSSIA", 28.6, 53.35], ["CARPATHIAN MOUNTAINS", 23.6, 48.25], ["PRIPYAT MARSHES", 27.3, 51.85], ["CRIMEA", 34.2, 45.25], ["SILESIA", 17.4, 50.75],
    ["VOLHYNIA", 26.2, 51.0], ["PODOLIA", 27.6, 48.95], ["MASURIAN LAKES", 21.75, 53.82],
  ];
  // Today's country names, shown with the "Today's borders" layer
  window.EF_MODERN = [
    ["Poland", 19.4, 52.4], ["Lithuania", 23.9, 55.3], ["Latvia", 25.6, 56.85], ["Estonia", 25.8, 58.65], ["Belarus", 28.0, 53.6], ["Ukraine", 31.5, 49.3],
    ["Moldova", 28.6, 47.4], ["Romania", 24.8, 45.85], ["Hungary", 19.3, 47.1], ["Slovakia", 19.5, 48.75], ["Czechia", 15.3, 49.8], ["Austria", 14.5, 47.55],
    ["Germany", 11.5, 51.0], ["Russia", 37.5, 56.6], ["Russia (Kaliningrad)", 21.2, 54.75], ["Finland", 26.0, 60.85], ["Bulgaria", 25.2, 42.6],
    ["Serbia", 20.9, 44.1], ["Slovenia", 14.8, 46.1], ["Croatia", 16.4, 45.4], ["Bosnia & Herzegovina", 17.8, 44.2], ["North Macedonia", 21.7, 41.6],
    ["Türkiye", 32.5, 40.3], ["Greece", 22.3, 40.25], ["Kosovo", 20.9, 42.6], ["Montenegro", 19.25, 42.75], ["Albania", 20.05, 40.9], ["Denmark", 9.9, 56.0], ["Sweden", 15.0, 58.0],
  ];
  window.EF_SEAS = [["Baltic Sea", 18.2, 55.9], ["Gulf of Finland", 25.6, 59.82], ["Gulf of Riga", 23.25, 57.55], ["Black Sea", 32.8, 43.2], ["Sea of Azov", 36.7, 46.05],
    ["Adriatic Sea", 15.6, 42.9], ["Aegean Sea", 25.2, 40.15], ["Gulf of Bothnia", 20.4, 60.6]];

  window.EF_GLOSSARY = [
    ["Armistice", "An agreement to stop fighting. Russia and Romania signed armistices in December 1917; the Armistice of 11 November 1918 ended the war and made Germany give up the treaties of Brest-Litovsk and Bucharest."],
    ["Bolsheviks", "The radical socialist party led by Vladimir Lenin. It seized power in Petrograd in November 1917 and later called itself the Communist Party."],
    ["Central Powers", "Germany, Austria-Hungary, the Ottoman Empire and (from October 1915) Bulgaria."],
    ["Allies (Entente)", "Russia, France, Britain and their partners, including Serbia, Italy (1915), Romania (1916) and the United States (1917)."],
    ["Congress Poland", "The part of Poland ruled by Russia since 1815, also called Russian Poland. Its capital was Warsaw. Poland had been divided ('partitioned') between Russia, Prussia and Austria in the 1700s."],
    ["Cossacks", "Communities of horsemen from southern Russia and Ukraine who served as cavalry in the Russian army."],
    ["Duma", "Russia's elected parliament, created after the 1905 revolution, with little real power. Its leaders formed the Provisional Government in March 1917."],
    ["Front (army group)", "In the Russian army, a 'Front' was a group of several armies, such as the North-Western Front or the South-Western Front commanded by Brusilov."],
    ["Fortress", "A city ringed by forts and guns, such as Przemyśl, Kovno, Novogeorgievsk or Osowiec. Huge siege guns made many of them death traps."],
    ["Great Retreat", "The Russian army's withdrawal of up to 450 km from Galicia, Poland and Lithuania between May and September 1915."],
    ["Infiltration tactics", "Short, sudden bombardments followed by small groups of assault troops slipping past strongpoints. The Germans used them at Riga in 1917, then in the west in 1918."],
    ["Mobilization", "Calling up reserve soldiers and moving armies to the frontier. Russia's general mobilization on 30 July 1914 led Germany to declare war."],
    ["Ober Ost", "Short for 'Supreme Commander East': the German military state that ruled occupied Lithuania, Courland and north-east Poland from 1915."],
    ["Old Style / New Style", "Russia used the old Julian calendar until February 1918, 13 days behind the rest of Europe. The 'February' and 'October' Revolutions happened in March and November by our calendar. All dates in this atlas are New Style."],
    ["Pripyat Marshes", "A huge area of forest and swamp in Belarus and Ukraine that split the Eastern Front into a northern and a southern half."],
    ["Provisional Government", "The government that ruled Russia after the Tsar abdicated in March 1917, led from July by Alexander Kerensky. The Bolsheviks overthrew it in November 1917."],
    ["Refugees", "About 6 million people in the Russian Empire had been forced from their homes by 1917, many by the Russian army's own 'scorched earth' orders in 1915."],
    ["Salient", "A bulge in the front line sticking into enemy territory, so it can be attacked from three sides. Russian Poland in 1914 was one huge salient."],
    ["Shell crisis", "The shortage of artillery shells, rifles and ammunition that crippled the Russian army in 1915."],
    ["Soviet", "Russian for 'council'. Councils of workers' and soldiers' deputies, above all the Petrograd Soviet, shared power with the Provisional Government in 1917."],
    ["Stavka", "The headquarters of the Russian high command, at Baranovichi in 1914–15 and then at Mogilev."],
    ["Treaty of Brest-Litovsk", "The peace treaty of 3 March 1918 between Soviet Russia and the Central Powers. Russia gave up Poland, the Baltic lands, Finland and Ukraine."],
    ["Tsar", "The emperor of Russia. Nicholas II was the last Tsar; he abdicated in March 1917."],
  ];

  window.EF_SOURCES = [
    "Borders of 1 August 1914: CShapes 2.0 dataset (Schvitz, Girardin, Rüegger, Weidmann, Cederman and Gleditsch, 'Mapping the International System, 1886–2019', Journal of Conflict Resolution, 2022). The border of the Memel territory, which CShapes places in Russia, is corrected by hand.",
    "Coastlines, rivers and lakes: Natural Earth (public domain). Some smaller rivers (Rawka, Nida, Biebrza, Strypa, Zbruch, Zolota Lypa, Stokhid, Angerapp, Aa) are traced by hand and approximate. Lakes and reservoirs created after 1918 are left out.",
    "Front lines: approximate reconstructions at key dates, based on standard campaign histories and atlases, including the U.S. Military Academy (West Point) Department of History's First World War atlas maps and the maps in the books below.",
    "Dates, places and figures: 1914-1918-online, the International Encyclopedia of the First World War; Imperial War Museums; Encyclopaedia Britannica.",
    "Further reading: Norman Stone, The Eastern Front 1914–1917 (1975); Prit Buttar, Collision of Empires (2014), Germany Ascendant (2015), Russia's Last Gasp (2016) and The Splintered Empires (2017); Dennis Showalter, Tannenberg: Clash of Empires (1991); Glenn E. Torrey, The Romanian Battlefront in World War I (2011); Vejas Gabriel Liulevicius, War Land on the Eastern Front (2000); Peter Gatrell, A Whole Empire Walking: Refugees in Russia during World War I (1999).",
  ];
})();
