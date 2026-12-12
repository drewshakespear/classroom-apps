/* The Western Front, 1914–1918: campaigns, event types, nations, world context, places, glossary. */
(function () {
  "use strict";
  // Campaigns: the category of each event (colour on the map)
  window.WF_CATEGORIES = [
    { id: "frontiers1914", name: "Invasion & the Battle of the Frontiers", short: "Frontiers 1914", years: "Aug 1914", color: "#882d17",
      text: "Germany's Schlieffen Plan sent most of its army through neutral Belgium to outflank the French forts and take Paris quickly. France's Plan XVII sent its armies into Alsace-Lorraine. Belgian forts slowed the Germans, French attacks failed with terrible losses, and the Allies fell back towards Paris in the 'Great Retreat'." },
    { id: "marne1914", name: "The Marne, the Aisne & the Race to the Sea", short: "Marne & Race to the Sea", years: "Sep–Nov 1914", color: "#e07800",
      text: "The French and British stopped the Germans at the Marne and pushed them back to the Aisne, where both sides dug in. Each then tried to get round the other's northern flank, extending the line until it reached the North Sea. By late November, after the First Battle of Ypres, trenches stretched from the sea to Switzerland." },
    { id: "ypres1915", name: "Second Ypres & the first gas attacks", short: "Second Ypres 1915", years: "Apr–Jul 1915", color: "#7aa000",
      text: "Germany's only major attack in the west in 1915 opened with the first large-scale use of poison gas. The Ypres salient shrank, but held. New weapons such as gas and flamethrowers were tried to break the trench deadlock." },
    { id: "off1915", name: "Allied offensives in Artois & Champagne", short: "Allied offensives 1915", years: "Dec 1914–Nov 1915", color: "#b88600",
      text: "Joffre believed that repeated attacks would break the German line and free France. French and British offensives at Neuve Chapelle, Vimy, Loos and in Champagne gained a few kilometres for enormous losses. Both sides learned to build defences several lines deep." },
    { id: "sectors", name: "Argonne, St-Mihiel, Lorraine & Vosges sectors", short: "Eastern sectors", years: "1914–1918", color: "#7d7d7a",
      text: "The southern half of the front, through forests and mountains, saw fewer giant offensives but constant fighting: mine warfare in the Argonne, raids in Lorraine, and battles for mountain peaks in the Vosges." },
    { id: "verdun", name: "Verdun", short: "Verdun 1916", years: "Feb–Dec 1916 (and Aug 1917)", color: "#be0032",
      text: "Germany attacked the fortress city of Verdun, aiming to wear down the French army. The ten-month battle, the longest of the war, became a symbol of French determination: 'They shall not pass!'" },
    { id: "somme", name: "The Somme", short: "Somme 1916", years: "Jul–Nov 1916", color: "#0a84c6",
      text: "A British and French offensive meant to break through and to relieve Verdun. The first day was the worst in British military history. Over four and a half months it became a battle of attrition, and saw the first use of tanks." },
    { id: "arras1917", name: "The Hindenburg Line, Arras & the Nivelle Offensive", short: "Arras & Nivelle 1917", years: "Feb–Jun 1917", color: "#00989a",
      text: "The Germans withdrew to the shorter, stronger Hindenburg Line. The British attacked at Arras and the Canadians took Vimy Ridge, but the French Nivelle Offensive on the Chemin des Dames failed, leading to mutinies in the French army." },
    { id: "flanders1917", name: "Messines & Passchendaele (Third Ypres)", short: "Flanders 1917", years: "Jun–Nov 1917", color: "#875692",
      text: "After the huge mines of Messines, Haig's offensive at Ypres aimed to reach the Belgian coast. Rain and shellfire turned the battlefield into a swamp; the village of Passchendaele was taken only after three and a half months." },
    { id: "cambrai1917", name: "La Malmaison, Cambrai & the Americans arrive", short: "Cambrai & the AEF 1917", years: "Jun–Dec 1917", color: "#008856",
      text: "The United States entered the war in April 1917 and its first troops landed in June. In the autumn, a French limited offensive at La Malmaison succeeded, and at Cambrai the British used hundreds of tanks together for the first time." },
    { id: "spring1918", name: "The German Spring Offensives (Kaiserschlacht)", short: "Spring Offensives 1918", years: "Mar–Jul 1918", color: "#4a4a4a",
      text: "With Russia out of the war, Germany gambled on winning in the west before the Americans arrived in strength. Five offensives using storm-troop tactics gained more ground than any since 1914, but cost Germany its best soldiers and left it holding long, exposed lines." },
    { id: "hundred1918", name: "The Hundred Days & the Armistice", short: "Hundred Days 1918", years: "Jul–Nov 1918", color: "#3949ab",
      text: "From the Marne counter-attack and Amiens onwards, Allied armies under Foch attacked in turn all along the front, using tanks, aircraft, artillery and infantry together. They broke the Hindenburg Line and pushed the Germans back until Germany signed the Armistice on 11 November 1918." },
    { id: "air", name: "The war in the air", short: "Air war", years: "1915–1918", color: "#d0699a",
      text: "Aircraft began as scouts for the artillery and the generals. Fighter planes, aces and huge air battles followed. By 1918 aircraft were attacking troops and supply lines in support of every major offensive." },
    { id: "people", name: "Civilians, occupation & soldiers' lives", short: "People & occupation", years: "1914–1918", color: "#9a6a3a",
      text: "The war was also lived by civilians in occupied Belgium and France and by ordinary soldiers in the trenches: truces, poems, executions and the human cost behind the battles." },
  ];

  // Event types (shape of the dot)
  window.WF_TYPES = [
    { id: "battle", name: "Battle", shape: "circle" },
    { id: "offensive", name: "Offensive or campaign", shape: "circle2" },
    { id: "siege", name: "Siege or fortress", shape: "square" },
    { id: "first", name: "New weapon or 'first'", shape: "star" },
    { id: "political", name: "Political or command event", shape: "diamond" },
    { id: "civilian", name: "Civilians & soldiers' lives", shape: "triangle" },
    { id: "naval", name: "Naval raid", shape: "hexagon" },
  ];

  // Nations taking part (filter)
  window.WF_NATIONS = [
    { id: "fr", name: "France (and its empire)", flag: "FR" },
    { id: "br", name: "Britain (and Ireland)", flag: "GB" },
    { id: "be", name: "Belgium", flag: "BE" },
    { id: "ca", name: "Canada", flag: "CA" },
    { id: "au", name: "Australia", flag: "AU" },
    { id: "nz", name: "New Zealand", flag: "NZ" },
    { id: "za", name: "South Africa", flag: "ZA" },
    { id: "us", name: "United States", flag: "US" },
    { id: "pt", name: "Portugal", flag: "PT" },
    { id: "it", name: "Italy", flag: "IT" },
    { id: "de", name: "Germany", flag: "DE" },
  ];

  // World context: events away from the Western Front, shown on the timeline (not on the map)
  window.WF_CONTEXT = [
    { s: "1914-06-28", n: "Archduke Franz Ferdinand assassinated in Sarajevo" },
    { s: "1914-08-01", n: "Germany declares war on Russia" },
    { s: "1914-08-03", n: "Germany declares war on France" },
    { s: "1914-08-04", n: "Britain declares war on Germany" },
    { s: "1914-08-26", n: "Battle of Tannenberg begins: Germany defeats Russia in the east" },
    { s: "1914-11-02", n: "The Ottoman Empire enters the war on Germany's side (Russia declares war)" },
    { s: "1915-04-25", n: "Allied landings at Gallipoli (Ottoman Empire)" },
    { s: "1915-05-07", n: "A German U-boat sinks the liner Lusitania; 128 Americans die" },
    { s: "1915-05-23", n: "Italy enters the war on the Allied side" },
    { s: "1916-05-31", n: "Battle of Jutland: the largest naval battle of the war" },
    { s: "1916-06-04", n: "Russia's Brusilov Offensive begins" },
    { s: "1916-08-29", n: "Hindenburg and Ludendorff take over the German high command" },
    { s: "1917-02-01", n: "Germany restarts unrestricted submarine warfare" },
    { s: "1917-03-01", n: "The Zimmermann Telegram is published in the United States" },
    { s: "1917-03-15", n: "Tsar Nicholas II abdicates (February Revolution in Russia)" },
    { s: "1917-04-06", n: "The United States declares war on Germany" },
    { s: "1917-11-07", n: "Bolshevik (October) Revolution in Russia" },
    { s: "1918-01-08", n: "President Wilson's Fourteen Points" },
    { s: "1918-03-03", n: "Treaty of Brest-Litovsk: Russia leaves the war" },
    { s: "1918-09-29", n: "Ludendorff tells the Kaiser Germany must seek an armistice" },
    { s: "1918-10-30", n: "The Ottoman Empire signs an armistice" },
    { s: "1918-11-03", n: "Austria-Hungary signs an armistice; German sailors mutiny at Kiel" },
    { s: "1918-11-09", n: "Kaiser Wilhelm II abdicates; Germany becomes a republic" },
  ];

  // Labelled places on the map. k: 1 = capital, 2 = major city, 3 = town on the front, 4 = small place (only when zoomed in)
  window.WF_PLACES = [
    ["Paris", 2.35, 48.86, 1], ["London", -0.13, 51.51, 1], ["Brussels", 4.35, 50.85, 1], ["Berlin", 13.40, 52.52, 1], ["Amsterdam", 4.90, 52.37, 1],
    ["Luxembourg", 6.13, 49.61, 1], ["Bern", 7.45, 46.95, 1], ["Vienna", 16.37, 48.21, 1], ["Copenhagen", 12.57, 55.68, 1], ["Dublin", -6.26, 53.35, 2],
    ["Antwerp", 4.40, 51.22, 2], ["Lille", 3.06, 50.63, 2], ["Amiens", 2.30, 49.89, 2], ["Reims", 4.03, 49.26, 2], ["Verdun", 5.38, 49.16, 2],
    ["Metz", 6.18, 49.12, 2], ["Strasbourg", 7.75, 48.58, 2], ["Nancy", 6.18, 48.69, 2], ["Cologne", 6.96, 50.94, 2], ["Rouen", 1.10, 49.44, 2],
    ["Calais", 1.86, 50.95, 2], ["Boulogne", 1.61, 50.73, 3], ["Dunkirk", 2.38, 51.03, 2], ["Le Havre", 0.11, 49.49, 2], ["Liège", 5.57, 50.63, 2],
    ["Ghent", 3.72, 51.05, 2], ["Bruges", 3.22, 51.21, 3], ["Ostend", 2.92, 51.23, 3], ["Zeebrugge", 3.20, 51.33, 4], ["Basel", 7.59, 47.56, 2],
    ["Ypres", 2.885, 50.85, 3], ["Arras", 2.78, 50.29, 3], ["Cambrai", 3.235, 50.175, 3], ["St-Quentin", 3.29, 49.85, 3], ["Soissons", 3.32, 49.38, 3],
    ["Compiègne", 2.83, 49.42, 3], ["Noyon", 3.00, 49.58, 4], ["Albert", 2.65, 50.00, 4], ["Bapaume", 2.85, 50.10, 4], ["Péronne", 2.93, 49.93, 4],
    ["Château-Thierry", 3.40, 49.045, 3], ["Laon", 3.62, 49.56, 3], ["Sedan", 4.94, 49.70, 3], ["Mons", 3.95, 50.455, 3], ["Namur", 4.87, 50.465, 3],
    ["Charleroi", 4.44, 50.41, 3], ["Valenciennes", 3.52, 50.36, 3], ["Douai", 3.08, 50.37, 4], ["Lens", 2.83, 50.43, 4], ["Béthune", 2.64, 50.53, 4],
    ["Armentières", 2.88, 50.69, 4], ["Nieuwpoort", 2.75, 51.13, 4], ["Diksmuide", 2.86, 51.03, 4], ["Passchendaele", 3.02, 50.90, 4], ["Messines", 2.90, 50.765, 4],
    ["Hazebrouck", 2.53, 50.72, 4], ["St-Omer", 2.25, 50.75, 4], ["Doullens", 2.34, 50.16, 4], ["Montdidier", 2.57, 49.65, 4], ["Épernay", 3.96, 49.04, 4],
    ["Châlons", 4.36, 48.96, 3], ["Bar-le-Duc", 5.16, 48.77, 4], ["St-Mihiel", 5.54, 48.89, 4], ["Pont-à-Mousson", 6.05, 48.90, 4], ["Lunéville", 6.49, 48.59, 4],
    ["St-Dié", 6.95, 48.285, 4], ["Belfort", 6.86, 47.64, 3], ["Mulhouse", 7.34, 47.75, 3], ["Colmar", 7.36, 48.08, 4], ["Thann", 7.10, 47.81, 4],
    ["Maubeuge", 3.97, 50.28, 4], ["Le Cateau", 3.54, 50.10, 4], ["Guise", 3.63, 49.90, 4], ["Rethel", 4.37, 49.51, 4], ["Varennes", 5.03, 49.225, 4],
    ["Aachen", 6.08, 50.78, 3], ["Trier", 6.64, 49.75, 4], ["Saarbrücken", 7.00, 49.23, 4], ["Dover", 1.31, 51.13, 3], ["Folkestone", 1.17, 51.08, 4],
    ["Southampton", -1.40, 50.90, 3], ["St-Nazaire", -2.20, 47.27, 3], ["Brest", -4.49, 48.39, 3], ["Lyon", 4.84, 45.76, 2], ["Dijon", 5.04, 47.32, 3],
    ["Frankfurt", 8.68, 50.11, 2], ["Munich", 11.58, 48.14, 2], ["Hamburg", 9.99, 53.55, 2], ["Rotterdam", 4.48, 51.92, 2], ["Milan", 9.19, 45.46, 2],
    ["Turin", 7.69, 45.07, 3], ["Zürich", 8.54, 47.37, 3], ["Geneva", 6.14, 46.20, 3], ["Bordeaux", -0.58, 44.84, 2], ["Orléans", 1.91, 47.90, 3],
    ["Le Mans", 0.20, 48.00, 4], ["Hanover", 9.73, 52.37, 3], ["Leipzig", 12.37, 51.34, 3], ["Prague", 14.42, 50.08, 2], ["Edinburgh", -3.19, 55.95, 2],
    ["Birmingham", -1.90, 52.49, 3], ["Manchester", -2.24, 53.48, 3], ["Belfast", -5.93, 54.60, 3],
  ];

  // Country labels (1914 names) and region labels
  window.WF_LABELS = [
    ["FRANCE", 2.6, 47.4, 1], ["GERMAN EMPIRE", 10.2, 51.2, 1], ["BELGIUM", 4.65, 50.55, 2], ["NETHERLANDS", 5.6, 52.55, 2], ["LUX.", 6.10, 49.82, 3],
    ["SWITZERLAND", 8.1, 46.75, 2], ["UNITED KINGDOM", -1.6, 53.0, 1], ["AUSTRIA-HUNGARY", 17.5, 47.6, 1], ["KINGDOM OF ITALY", 10.5, 44.7, 1],
    ["DENMARK", 9.3, 56.1, 2], ["SPAIN", -3.5, 42.4, 1], ["RUSSIAN EMPIRE", 20.6, 52.6, 1], ["IRELAND", -8.0, 53.2, 3],
    ["ALSACE-LORRAINE", 6.9, 48.85, 4],
  ];
  window.WF_SEAS = [["North Sea", 3.2, 54.8], ["English Channel", -1.6, 50.2], ["Atlantic Ocean", -8.6, 46.5], ["Bay of Biscay", -4.0, 45.2], ["Baltic Sea", 16.0, 55.6]];

  window.WF_GLOSSARY = [
    ["Armistice", "An agreement to stop fighting. The Armistice of 11 November 1918 ended the fighting on the Western Front; the peace treaty came later."],
    ["Attrition", "Wearing the enemy down by killing and wounding more of their soldiers than they can replace, instead of winning by a breakthrough."],
    ["BEF", "British Expeditionary Force: the British army in France and Belgium. In 1914 it was a small professional army; by 1918 it had about 2 million men."],
    ["AEF", "American Expeditionary Forces: the US army in Europe, commanded by General John J. Pershing."],
    ["Bite and hold", "Attacking a short distance, then stopping to dig in and defeat the enemy's counter-attacks, instead of trying to break through."],
    ["Creeping barrage", "A curtain of artillery fire that moved forward a set distance every few minutes, with the infantry following close behind it."],
    ["Defence in depth", "Defending with several lines of trenches, strongpoints and reserves, so an attacker who takes the first line meets more."],
    ["Hindenburg Line", "A very strong German defence system built in the winter of 1916–17; the Germans called it the Siegfriedstellung."],
    ["Kaiserschlacht", "'The Kaiser's Battle': the German Spring Offensives of March–July 1918."],
    ["Mine (tunnel)", "A tunnel dug under the enemy's trenches and packed with explosives, then blown up at the start of an attack."],
    ["No Man's Land", "The ground between the opposing front lines, often covered in barbed wire and shell craters."],
    ["Offensive", "A large planned attack, often made up of several battles over weeks or months."],
    ["Plan XVII", "France's 1914 war plan: an attack into Alsace-Lorraine, the provinces lost to Germany in 1871."],
    ["Race to the Sea", "The autumn 1914 attempts by each side to get round the other's northern flank, which extended the front line to the North Sea."],
    ["Salient", "A bulge in the front line sticking into enemy territory, so it can be attacked from three sides. Examples: Ypres, Verdun, St-Mihiel."],
    ["Schlieffen Plan", "Germany's plan to defeat France in about six weeks by sweeping through Belgium, before turning to fight Russia."],
    ["Stalemate", "A situation in which neither side can win or make progress."],
    ["Stormtroopers", "Specially trained German assault troops who moved fast in small groups, bypassing strongpoints (infiltration tactics)."],
    ["Trench warfare", "Fighting from lines of trenches dug into the ground, protected by barbed wire, machine guns and artillery."],
    ["Western Front", "The line of fighting in Belgium and France between Germany and the Allies (France, Britain and its Empire, Belgium and, from 1917, the United States)."],
  ];

  window.WF_SOURCES = [
    "Borders of 1 August 1914: CShapes 2.0 dataset (Schvitz, Girardin, Rüegger, Weidmann, Cederman and Gleditsch, 'Mapping the International System, 1886–2019', Journal of Conflict Resolution, 2022).",
    "Coastlines, rivers and lakes: Natural Earth (public domain). Some smaller rivers (Aisne, Oise, Yser, Lys, Ancre, Scarpe, Vesle, Sambre, Ourcq) are traced by hand and approximate.",
    "Front lines: approximate reconstructions at a few key dates, based on standard campaign histories and atlases. For detailed maps see the U.S. Military Academy (West Point) Department of History's First World War atlas, the British Official History (Edmonds) sketch maps, and the American Battle Monuments Commission's 'American Armies and Battlefields in Europe' (1938).",
    "Dates, places and figures: Imperial War Museums; Commonwealth War Graves Commission; Canadian War Museum and Veterans Affairs Canada; Australian War Memorial; Auckland Museum and NZHistory; American Battle Monuments Commission; Mission du Centenaire (France); 1914-1918-online, the International Encyclopedia of the First World War.",
    "Further reading: Hew Strachan, The First World War (2003); John Keegan, The First World War (1998); Gary Sheffield, Forgotten Victory (2001); Alistair Horne, The Price of Glory: Verdun 1916 (1962); Martin Middlebrook, The First Day on the Somme (1971).",
  ];
})();
