// German. The app is written in English; this turns each finished English line into German, so the rules and the recipes stay in one place.
// A line is a pattern: {L} ingredients, {K} something the list below knows by itself (a dish, a name), {N} a number, {T} tastes, {W} reasons, {C} filters.
// In the German, {1} is the first of them and {1d} the same after "mit", "in" or "von". A line nobody translated stays English: de.test.mjs makes sure the core has none.
import { DE_NAMES } from "./de-names.mjs";

export const DE_LINES = `
# The page
Skip = Überspringen
Welcome to = Willkommen zum
the jam = Jam
A lemon in sunglasses, playing the trumpet = Eine Zitrone mit Sonnenbrille spielt Trompete
Tap one thing you’ve got. = Tippe auf etwas, das du dahast.
Everything else lines up by how well it plays along. = Der Rest stellt sich an, je nachdem, wie gut er mitspielt.
The four columns = Die vier Spalten
Bulk = Basis
Splash = Soße
Boost = Kick
Top = Topping
fills the plate = füllt den Teller
makes it saucy = macht es saftig
adds the kick = gibt den Kick
goes on last = kommt obendrauf
What have you got? = Was hast du da?
{L} it is. = Also {1}.
Now add a few more. = Jetzt kommt noch etwas dazu.
What goes best sits on top, in green. = Was am besten passt, steht oben, in Grün.
See what goes with it = Zeig, was dazu passt
Food pairing = Food-Pairing
Matching {L} with {N} ingredients = {1} im Vergleich mit {2} Zutaten
The best matches are on top now. = Was am besten passt, steht jetzt oben.
Start with {L} = Mit {1d} anfangen
or see them all = oder alle ansehen
Back to your picks = Zurück zu deiner Auswahl
Go to the first page = Zur ersten Seite
Filters = Filter
Filters, {N} on = Filter, {1} an
Search = Suche
Find an ingredient = Zutat suchen
Cuisine = Küche
Dish = Gericht
Dish type = Art des Gerichts
Surprise me = Überraschung
Surprise me: wild cards = Überraschung: Joker
Clear filters = Filter löschen
The icons and columns come from the first Plant Jammer. = Die Zeichnungen und Spalten stammen aus dem ersten Plant Jammer.
The rest was written with Claude. = Der Rest ist mit Claude geschrieben.
It all runs on your phone. = Alles läuft auf deinem Handy.
The app counts how often it's opened, without cookies and without what you pick. = Die App zählt, wie oft sie geöffnet wird, ohne Cookies und ohne deine Auswahl.
Matched in under 1 ms. = Berechnet in weniger als 1 ms.
Matched in {N} ms. = Berechnet in {1} ms.
Next: what to cook = Weiter: was du kochen kannst
Next: get the recipe = Weiter: zum Rezept
Next: fine-tune the flavour = Weiter: Geschmack abstimmen
Remove {L} = {1} entfernen
none yet = noch leer
No ingredient with that name. = Keine Zutat mit diesem Namen.
No ingredient with that name in these filters. = Keine Zutat mit diesem Namen in diesen Filtern.
Nothing left in these filters. = Mit diesen Filtern bleibt nichts übrig.
{K}. = {1}.
Press the arrow to fine-tune the flavour. = Tippe auf den Pfeil und stimme den Geschmack ab.
Pick {N} more. = Wähle noch {1}.
{N} ingredients for {C}. = {1} Zutaten für: {2}.
Tap the first thing you want to eat. = Tippe auf das, worauf du Lust hast.
Pick = Auswahl
Flavour = Geschmack
Recipe = Rezept
Steps = Schritte
wild card = Joker
# Why a tile is where it is
fights with {L} = streitet mit {1d}
loves {L} = liebt {1}
adds a herb = bringt ein Kraut
adds sweetness = bringt Süße
adds acid = bringt Säure
adds salt = bringt Salz
adds a bitter edge = bringt Bitteres
adds umami = bringt Umami
adds richness = macht es üppig
brings crunch = bringt Biss
# Cuisines and dishes
Mediterranean = Mediterran
East Asian = Ostasiatisch
Indian = Indisch
Mexican = Mexikanisch
Middle Eastern = Nahöstlich
Nordic = Nordisch
Salad = Salat
Pasta = Pasta
Stir-fry = Wokgericht
Curry = Curry
Soup = Suppe
Tray roast = Ofengemüse
Tacos = Tacos
Pizza or flatbread = Pizza oder Fladenbrot
Grain bowl = Getreide-Bowl
Omelette or frittata = Omelett oder Frittata
Toast = Toast
Dessert = Dessert
# Dishes people know
Caprese = Caprese
Greek salad = Griechischer Salat
Waldorf-style salad = Salat nach Waldorf-Art
Tabbouleh-style salad = Salat nach Taboulé-Art
Beetroot and goat cheese salad = Rote-Bete-Salat mit Ziegenkäse
Watermelon and feta salad = Wassermelonen-Feta-Salat
Fattoush = Fattoush
Panzanella = Panzanella
Potato salad = Kartoffelsalat
Pasta al pomodoro = Pasta al pomodoro
Pasta alla norma = Pasta alla norma
Puttanesca = Puttanesca
Pasta al limone = Pasta al limone
Aglio e olio = Aglio e olio
Creamy mushroom pasta = Cremige Pilzpasta
Pasta with pesto = Pasta mit Pesto
Mapo-style tofu = Tofu nach Mapo-Art
Kung pao-style stir-fry = Wokgericht nach Kung-Pao-Art
Fried rice = Gebratener Reis
Miso aubergine = Miso-Aubergine
Dal = Dal
Aloo gobi = Aloo Gobi
Chana masala = Chana Masala
Saag = Saag
Coconut curry = Kokoscurry
Chili sin carne = Chili sin Carne
Leek and potato soup = Kartoffel-Lauch-Suppe
Tomato soup = Tomatensuppe
Borscht = Borschtsch
Miso soup = Misosuppe
Minestrone = Minestrone
Pumpkin soup = Kürbissuppe
Carrot and ginger soup = Karotten-Ingwer-Suppe
Lentil soup = Linsensuppe
Mushroom soup = Pilzsuppe
Pea and mint soup = Erbsen-Minz-Suppe
Roast cauliflower with tahini = Gerösteter Blumenkohl mit Tahini
Rosemary potatoes = Rosmarinkartoffeln
Honey roast carrots = Honigkarotten aus dem Ofen
Ratatouille = Ratatouille
Black bean tacos = Tacos mit schwarzen Bohnen
Margherita = Margherita
Fig and goat cheese flatbread = Fladenbrot mit Feigen und Ziegenkäse
Potato and rosemary pizza = Kartoffelpizza mit Rosmarin
Poke-style bowl = Bowl nach Poke-Art
Chickpea and tahini bowl = Kichererbsen-Tahini-Bowl
Polenta with mushrooms = Polenta mit Pilzen
Hummus bowl = Hummus-Bowl
Shakshuka = Schakschuka
Spanish tortilla = Spanische Tortilla
Spinach and feta frittata = Spinat-Feta-Frittata
Mushroom omelette = Pilzomelett
Avocado toast = Avocado-Toast
Bruschetta = Bruschetta
Mushrooms on toast = Pilze auf Toast
Beans on toast = Bohnen auf Toast
Strawberries and cream = Erdbeeren mit Sahne
Quick apple crumble = Schneller Apfel-Crumble
Chocolate cream with hazelnuts = Schokocreme mit Haselnüssen
Peach melba = Pfirsich Melba
Honey and nut yoghurt = Joghurt mit Honig und Nüssen
Strawberries with balsamic = Erdbeeren mit Balsamico
Rhubarb compote = Rhabarberkompott
{K} with {L} = {1} mit {2d}
{K} and {L} = {1} und {2d}
with {L} = mit {1d}
and {L} = und {1d}
# The flavour page
{N} ingredients on your counter = {1} Zutaten auf deiner Theke
Tap one to drop it. = Tippe auf eine, um sie wegzulassen.
Two is the fewest you can cook with here. = Mit weniger als zwei geht es hier nicht.
You have plenty. = Du hast reichlich.
These {N} make a good {K}. = Aus diesen {1} wird etwas Gutes: {2}.
These {N} make good tacos. = Aus diesen {1} werden gute Tacos.
Leave out the other {N}. = Lass die anderen {1} weg.
Tap a name to keep it after all. = Tippe auf einen Namen, um ihn doch zu behalten.
and {N} more = und {1} weitere
Keep {L} = {1} behalten
Drop this one = Diese weglassen
Drop these {N} = Diese {1} weglassen
Keep them all = Alle behalten
Better without {L}: = Besser ohne {1}:
{W}. = {1}.
The recipe leaves it out. = Das Rezept lässt es weg.
The recipe leaves them out. = Das Rezept lässt sie weg.
Drop both = Beide weglassen
Drop {L} = {1} weglassen
Keep both = Beide behalten
Keep it = Behalten
doesn't suit {K} = passt nicht zu {1}
one grain is enough = ein Getreide reicht
enough beans already = schon genug Bohnen
enough protein already = schon genug Eiweiß
enough firm vegetables already = schon genug festes Gemüse
enough vegetables already = schon genug Gemüse
enough raw greens already = schon genug Rohes
enough onion and garlic already = schon genug Zwiebel und Knoblauch
three spices is plenty = drei Gewürze reichen
enough woody herbs already = schon genug holzige Kräuter
enough fresh herbs already = schon genug frische Kräuter
enough fat already = schon genug Fett
too many sauces = zu viele Soßen
enough creamy things already = schon genug Cremiges
enough cheese already = schon genug Käse
enough crunch already = schon genug Knuspriges
enough fruit already = schon genug Obst
enough toppings already = schon genug Toppings
the dish is full without it = das Gericht ist auch so voll
How it tastes = So schmeckt es
How those {N} taste together = So schmecken diese {1} zusammen
Sweet = Süß
Sour = Sauer
Bitter = Bitter
Umami = Umami
Crunchy = Knackig
Nutritious = Nahrhaft
{T}. = {1}.
Nutritious too. = Nahrhaft ist es auch.
Mild, but nutritious. = Mild, aber nahrhaft.
Mild and quiet so far. = Bisher mild und ruhig.
It has heat and fresh herbs. = Es hat Schärfe und frische Kräuter.
It has some heat. = Es hat etwas Schärfe.
Herbs make it fresh. = Kräuter machen es frisch.
Sweet {L} against salty {L}: that contrast is the point. = Süß gegen salzig: {1} und {2}. Genau darum geht es.
With {L}, the heat of {L} stays friendly. = Mit {1d} bleibt die Schärfe von {2d} freundlich.
The sweetness of {L} softens the bitter {L}. = Die Süße von {1d} mildert das Bittere von {2d}.
The acid in {L} cuts through {L}. = Die Säure von {1d} schneidet durch das Fett von {2d}.
{L} and {L} together: double umami. = {1} und {2} zusammen: doppelt Umami.
Strongest pairs = Stärkste Paare
Strongest pair = Stärkstes Paar
Careful: {L} fights with {L}. = Vorsicht: {1} und {2} vertragen sich nicht.
{L} with {L} = {1} mit {2d}
Flavour wheel. = Geschmacksrad.
Two things would lift this. = Zwei Dinge würden es besser machen.
Three things would lift this. = Drei Dinge würden es besser machen.
It could use something sweet. = Etwas Süßes würde guttun.
It could use something sour. = Etwas Saures würde guttun.
It could use something umami. = Etwas mit Umami würde guttun.
It could use something crunchy. = Etwas Knackiges würde guttun.
It could use something nutritious. = Etwas Nahrhaftes würde guttun.
It works as it is. = Es passt, wie es ist.
These would go well too. = Das hier passt auch gut dazu.
Pick one or more. = Wähle eins oder mehrere.
Something sweet = Etwas Süßes
Something sour = Etwas Saures
Something umami = Etwas mit Umami
Something crunchy = Etwas Knackiges
Something nutritious = Etwas Nahrhaftes
Also goes well = Passt auch gut
Add both = Beide dazu
Add these {N} = Diese {1} dazu
Add {L} = {1} dazu
Added {L} = {1} dazugegeben
Added {N} ingredients = {1} Zutaten dazugegeben
Dropped {L} = {1} weggelassen
Dropped {N} ingredients = {1} Zutaten weggelassen
Undo = Rückgängig
Hide undo = Rückgängig ausblenden
It needs something to build on. = Es braucht noch eine Grundlage.
Add one? = Eine dazugeben?
# Around the recipe
Made with {N} of your {N} = Mit {1} von deinen {2}
Best fit for your picks = Passt am besten zu deiner Auswahl
Your choice = Deine Wahl
About {N} min = Etwa {1} Min.
About {N} min. = Etwa {1} Min.
Close to {K}. = Fast: {1}.
Just add {L}. = Es fehlt nur: {1}.
A take on {K}. = Eine Variante von: {1}.
Close to {K}, with {L} added. = Mit {2d} fast: {1}.
Not a dish yet = Noch kein Gericht
Good start = Guter Anfang
now add something to build on = jetzt fehlt noch eine Grundlage
From your counter = Von deiner Theke
You also need = Außerdem brauchst du
pasta. = Pasta.
stock. = Brühe.
tortillas. = Tortillas.
pizza dough. = Pizzateig.
eggs. = Eier.
good bread. = gutes Brot.
rice or noodles. = Reis oder Nudeln.
rice or bread. = Reis oder Brot.
a grain, like rice or quinoa. = ein Getreide, zum Beispiel Reis oder Quinoa.
curry powder or paste. = Currypulver oder Currypaste.
curry powder or paste, and rice or bread. = Currypulver oder Currypaste und Reis oder Brot.
Needs pasta. = Dazu brauchst du Pasta.
Needs stock. = Dazu brauchst du Brühe.
Needs tortillas. = Dazu brauchst du Tortillas.
Needs pizza dough. = Dazu brauchst du Pizzateig.
Needs eggs. = Dazu brauchst du Eier.
Needs good bread. = Dazu brauchst du gutes Brot.
Needs rice or noodles. = Dazu brauchst du Reis oder Nudeln.
Needs rice or bread. = Dazu brauchst du Reis oder Brot.
Needs a grain, like rice or quinoa. = Dazu brauchst du ein Getreide, zum Beispiel Reis oder Quinoa.
Needs curry powder or paste. = Dazu brauchst du Currypulver oder Currypaste.
Needs curry powder or paste, and rice or bread. = Dazu brauchst du Currypulver oder Currypaste und Reis oder Brot.
Leaves out {L}. = Ohne {1}.
Not in this one: = Hier nicht dabei:
Cook's tip. = Küchentipp.
Or cook one of these = Oder koch eins davon
Or cook this = Oder koch das
Open {K}, about {N} min. = {1} öffnen, etwa {2} Min.
Open {K} with {L}, about {N} min. = {1} mit {2d} öffnen, etwa {3} Min.
Open {K} and {L}, about {N} min. = {1} und {2} öffnen, etwa {3} Min.
The dishes come from fixed rules, not from an AI. = Die Gerichte kommen aus festen Regeln, nicht von einer KI.
Times are rough. = Die Zeiten sind ungefähr.
Nothing you pick leaves this page. = Deine Auswahl bleibt auf dieser Seite.
Prep = Vorbereiten
Heat = Garen
Balance = Abschmecken
Finish = Anrichten
# Steps: prep
Slice {L} as thin as you can, or grate. = {1} so dünn wie möglich schneiden oder raspeln.
Slice {L} paper thin. = {1} hauchdünn schneiden.
Slice {L} very thin, so everything cooks through. = {1} sehr dünn schneiden, damit alles durchgart.
Slice {L} thin. = {1} dünn schneiden.
Slice {L}. = {1} in Scheiben schneiden.
Cut {L} into bite-size pieces. = {1} in mundgerechte Stücke schneiden.
Cut {L} into thin, bite-size pieces. = {1} in dünne, mundgerechte Stücke schneiden.
Cut {L} into small pieces. = {1} in kleine Stücke schneiden.
Cut {L} into chunks. = {1} in grobe Stücke schneiden.
Cut {L} into small dice. = {1} klein würfeln.
Cut {L} into short lengths. = {1} in kurze Stücke schneiden.
Throw away any leaves: they're poisonous. = Alle Blätter wegwerfen: Sie sind giftig.
Tear {L} into rough chunks. = {1} grob zerpflücken.
Chop {L} finely. = {1} fein hacken.
Chop {L}. = {1} hacken.
Stir {L} together in a cup. = {1} in einer Tasse verrühren.
Pat {L} dry and cut it into cubes. = {1} trocken tupfen und würfeln.
Cook {L} as the pack says. = {1} nach Packungsangabe kochen.
Drain and rinse {L} from a can. = {1} aus der Dose abgießen und abspülen.
Dried beans aren't safe to eat until they've soaked overnight, boiled hard for 10 minutes and then simmered soft. = Getrocknete Bohnen sind erst sicher, wenn sie über Nacht eingeweicht, 10 Minuten sprudelnd gekocht und dann weich geköchelt sind.
Dried ones need a night's soak and an hour's boil first. = Getrocknete müssen erst über Nacht einweichen und eine Stunde kochen.
Rinse {L}. = {1} abspülen.
Boil {L} until soft, 20 to 25 minutes, and drain. = {1} in 20 bis 25 Minuten weich kochen und abgießen.
Or rinse them from a can. = Oder welche aus der Dose abspülen.
Boil the eggs for 8 minutes, cool them under the tap and peel. = Die Eier 8 Minuten kochen, kalt abschrecken und schälen.
Toast {L} in a dry pan until they smell nutty. = {1} ohne Fett in der Pfanne rösten, bis es nussig duftet.
Toast {L} in a dry pan until it smells nutty. = {1} ohne Fett in der Pfanne rösten, bis es nussig duftet.
Get everything out and ready. = Alles bereitlegen.
# Steps: salad
Boil {L} in salted water until tender, 15 to 20 minutes, then drain. = {1} in Salzwasser in 15 bis 20 Minuten weich kochen, dann abgießen.
Fry {L} in a little of {L} until soft and golden. = {1} in etwas {2d} weich und goldbraun braten.
Fry {L} in {L} until soft and golden. = {1} in {2d} weich und goldbraun braten.
Boil {L} in salted water for 3 to 4 minutes, until just tender, then drain. = {1} in Salzwasser 3 bis 4 Minuten bissfest kochen, dann abgießen.
Fry {L} until crisp on all sides. = {1} rundum knusprig braten.
Let {L} cool a little. = {1} etwas abkühlen lassen.
No heat needed. = Der Herd bleibt aus.
The {L} can be roasted instead: in chunks at 210°C, about 40 minutes. = Oder {1} im Ofen rösten: in Stücken bei 210 °C, etwa 40 Minuten.
With more time, roast the {L} instead: in chunks at 210°C, about 40 minutes. = Mit mehr Zeit lieber {1} im Ofen rösten: in Stücken bei 210 °C, etwa 40 Minuten.
Whisk {L} into a dressing. = {1} zu einem Dressing verrühren.
Toss {L} in the dressing. = {1} im Dressing wenden.
Let it sit for 10 minutes, so the bread drinks the dressing. = 10 Minuten ziehen lassen, damit das Brot das Dressing aufsaugt.
Good warm or cold. = Schmeckt warm und kalt.
Serve straight away, while it's crisp. = Sofort servieren, solange es knackig ist.
# Steps: pasta
Fry {L} gently in {L} until soft. = {1} sanft in {2d} weich braten.
Fry {L} gently in {L} until soft, then add {L} for a minute. = {1} sanft in {2d} weich braten, dann {3} eine Minute mitbraten.
Warm {L} slowly in {L} until golden, not brown. = {1} langsam in {2d} erwärmen, bis alles goldgelb ist, nicht braun.
Warm {L} slowly in {L} until it smells good. = {1} langsam in {2d} erwärmen, bis es gut duftet.
Heat {L} in a wide pan. = {1} in einer weiten Pfanne erhitzen.
Add {L} and cook with a lid on until tender, about 15 minutes. = {1} dazugeben und mit Deckel in etwa 15 Minuten weich garen.
Add {L} and cook until soft, 10 to 12 minutes. = {1} dazugeben und in 10 bis 12 Minuten weich garen.
Meanwhile, boil the pasta in well-salted water. = Inzwischen die Pasta in gut gesalzenem Wasser kochen.
Boil the pasta in well-salted water. = Die Pasta in gut gesalzenem Wasser kochen.
Save a cup of the water before you drain it. = Vor dem Abgießen eine Tasse Kochwasser aufheben.
Add {L} to the sauce for the last 2 minutes. = {1} für die letzten 2 Minuten in die Soße geben.
Add {L} to the pan for 2 minutes. = {1} für 2 Minuten in die Pfanne geben.
Toss the pasta with the sauce and a splash of its water. = Die Pasta mit der Soße und einem Schuss Kochwasser schwenken.
Toss the pasta with a splash of its water. = Die Pasta mit einem Schuss Kochwasser schwenken.
Off the heat, stir in {L}. = Vom Herd nehmen und {1} einrühren.
Add {L}. = {1} dazugeben.
Serve at once, in warm bowls. = Sofort servieren, in warmen Schalen.
# Steps: stir-fry
Get a wide pan very hot with {L}. = Eine weite Pfanne mit {1d} sehr heiß werden lassen.
Fry {L} until crisp, then set it aside. = {1} knusprig braten, dann beiseitestellen.
Fry {L} for 3 minutes, then add {L} and fry until just tender. = {1} 3 Minuten braten, dann {2} dazugeben und alles bissfest braten.
Fry {L} hard and fast, until just tender. = {1} heiß und schnell bissfest braten.
Add {L} and fry until hot through. = {1} dazugeben und braten, bis alles heiß ist.
Fry {L} until hot through. = {1} braten, bis alles heiß ist.
Push everything to one side and scramble the eggs in the gap. = Alles zur Seite schieben und die Eier in der Lücke verrühren und stocken lassen.
Add {L} for the last minute. = {1} für die letzte Minute dazugeben.
Return {L} to the pan. = {1} wieder in die Pfanne geben.
Pour in the sauce and toss for a few seconds. = Die Soße dazugießen und ein paar Sekunden schwenken.
Add {L} and toss for a few seconds. = {1} dazugeben und ein paar Sekunden schwenken.
No sauce on the counter: a splash of soy sauce and a squeeze of lime would do it. = Keine Soße auf der Theke: Ein Schuss Sojasoße und ein Spritzer Limette reichen.
Stir in {L}. = {1} einrühren.
Serve at once. = Sofort servieren.
Serve at once, over rice or noodles. = Sofort servieren, auf Reis oder Nudeln.
# Steps: curry and soup
Heat {L} in a pot. = {1} in einem Topf erhitzen.
Add {L} and fry for a minute, until it smells good. = {1} dazugeben und eine Minute braten, bis es gut duftet.
Add {L} and a spoon of curry powder or paste and fry for a minute, until it smells good. = {1} und einen Löffel Currypulver oder Currypaste dazugeben und eine Minute braten, bis es gut duftet.
Add a spoon of curry powder or paste and fry for a minute. = Einen Löffel Currypulver oder Currypaste dazugeben und eine Minute braten.
Add {L} with the coconut milk and 2 cups of water. = {1} mit der Kokosmilch und 2 Tassen Wasser dazugeben.
Add {L} with the coconut milk. = {1} mit der Kokosmilch dazugeben.
Add {L} with 3 cups of water. = {1} mit 3 Tassen Wasser dazugeben.
Add {L} with a cup of water. = {1} mit einer Tasse Wasser dazugeben.
Simmer until {L} are soft, 25 to 30 minutes. = 25 bis 30 Minuten köcheln, bis {1} weich sind.
Simmer until {L} are soft, about 45 minutes. = Etwa 45 Minuten köcheln, bis {1} weich sind.
Simmer until tender, about 20 minutes. = Etwa 20 Minuten köcheln, bis alles weich ist.
Simmer until soft, about 15 minutes. = Etwa 15 Minuten köcheln, bis alles weich ist.
Simmer until soft, about 45 minutes. = Etwa 45 Minuten köcheln, bis alles weich ist.
Simmer until soft, 20 to 25 minutes. = 20 bis 25 Minuten köcheln, bis alles weich ist.
Add the coconut milk and simmer for 10 minutes. = Die Kokosmilch dazugeben und 10 Minuten köcheln.
Add a cup of water and simmer for 10 minutes. = Eine Tasse Wasser dazugeben und 10 Minuten köcheln.
Add {L} for the last 3 minutes. = {1} für die letzten 3 Minuten dazugeben.
A squeeze of lemon or lime at the end lifts it. = Ein Spritzer Zitrone oder Limette am Ende macht es frischer.
Serve with rice or bread. = Mit Reis oder Brot servieren.
Soften {L} in {L} over a low heat. = {1} in {2d} bei kleiner Hitze weich dünsten.
Add {L} and stir for a minute. = {1} dazugeben und eine Minute rühren.
Add {L} and cover with stock. = {1} dazugeben und mit Brühe bedecken.
Pour in the stock and bring it to a simmer. = Die Brühe dazugießen und zum Köcheln bringen.
Add {L} and simmer for 3 minutes. = {1} dazugeben und 3 Minuten köcheln.
Blend it smooth, or leave it chunky. = Glatt pürieren oder stückig lassen.
A few drops of lemon or vinegar wake it up. = Ein paar Tropfen Zitrone oder Essig wecken sie auf.
Serve hot. = Heiß servieren.
# Steps: tray, tacos, pizza, bowl
Nothing here needs the oven yet. = Hier braucht noch nichts den Ofen.
Heat the oven to 210°C. = Den Ofen auf 210 °C vorheizen.
Toss {L} with {L} and salt on a big tray, in one layer. = {1} salzen, mit {2d} mischen und in einer Schicht auf einem großen Blech verteilen.
Start with {L} alone for 15 minutes. = Zuerst nur {1} 15 Minuten rösten.
Then add {L} and roast for 20 to 25 minutes more, until the edges are dark. = Dann {1} dazugeben und weitere 20 bis 25 Minuten rösten, bis die Ränder dunkel sind.
Roast for {N} minutes, turning once, until the edges are dark. = {1} Minuten rösten, einmal wenden, bis die Ränder dunkel sind.
Stir in {L} for the last 5 to 10 minutes. = {1} für die letzten 5 bis 10 Minuten untermischen.
It wants something sour: a squeeze of lemon while it's hot, or a few drops of vinegar. = Es braucht etwas Saures: einen Spritzer Zitrone, solange es heiß ist, oder ein paar Tropfen Essig.
Serve it from the tray. = Direkt vom Blech servieren.
Fry {L} in {L} until soft and browned. = {1} in {2d} braten, bis alles weich und gebräunt ist.
Fry {L} in {L} until soft and browned, 12 to 15 minutes. = {1} in {2d} 12 bis 15 Minuten braten, bis alles weich und gebräunt ist.
Heat {L} in a pan. = {1} in einer Pfanne erhitzen.
Add {L} and fry for 2 minutes more. = {1} dazugeben und 2 Minuten weiterbraten.
Add {L} and fry for 3 to 4 minutes. = {1} dazugeben und 3 bis 4 Minuten braten.
Fry the eggs. = Die Eier als Spiegeleier braten.
Warm the tortillas in a dry pan. = Die Tortillas ohne Fett in der Pfanne erwärmen.
A squeeze of lime over everything is what it wants. = Ein Spritzer Limette über alles, das fehlt noch.
Fill the tortillas at the table. = Die Tortillas am Tisch füllen.
Heat the oven as hot as it goes, with a tray inside. = Den Ofen so heiß wie möglich vorheizen, mit einem Blech darin.
Roll out the dough. = Den Teig ausrollen.
Roll out the dough and brush it with {L}. = Den Teig ausrollen und mit {1d} bestreichen.
Spread it with {L}. = Mit {1d} bestreichen.
Lay {L} on top. = {1} darauflegen.
Bake on the hot tray for 8 to 12 minutes, until the edge is dark. = Auf dem heißen Blech 8 bis 12 Minuten backen, bis der Rand dunkel ist.
Crack the eggs on top for the last 5 minutes. = Für die letzten 5 Minuten die Eier darauf aufschlagen.
A thread of olive oil when it comes out does a lot. = Ein Faden Olivenöl nach dem Backen macht viel aus.
Let it sit a minute, then cut. = Eine Minute ruhen lassen, dann schneiden.
Fry {L} in {L} until soft and brown at the edges. = {1} in {2d} braten, bis alles weich und am Rand braun ist.
Fry {L} in {L} until soft and brown at the edges, 12 to 15 minutes. = {1} in {2d} 12 bis 15 Minuten braten, bis alles weich und am Rand braun ist.
Add {L} for the last 2 minutes. = {1} für die letzten 2 Minuten dazugeben.
Warm {L} in a pan with {L}, 3 to 4 minutes. = {1} in einer Pfanne mit {2d} 3 bis 4 Minuten erwärmen.
Nothing to cook but the grain. = Nur das Getreide muss gekocht werden.
Stir {L} into a sauce, with a little water if it's thick. = {1} zu einer Soße verrühren, mit etwas Wasser, falls sie dick ist.
No sauce on the counter: oil, something sour and salt will do. = Keine Soße auf der Theke: Öl, etwas Saures und Salz reichen.
It wants something sour too. = Etwas Saures fehlt auch noch.
Fill bowls with {L}. = Schalen mit {1d} füllen.
Fill bowls with {L}, then {L}. = Schalen mit {1d} füllen, dann {2} daraufgeben.
Fill bowls with {L}, then {L}, each in its own pile. = Schalen mit {1d} füllen, dann {2} daraufgeben, jedes für sich.
Spoon the sauce over. = Die Soße darüberlöffeln.
# Steps: eggs, toast, dessert
Add {L} and cook down to a thick sauce, about 10 minutes. = {1} dazugeben und in etwa 10 Minuten zu einer dicken Soße einkochen.
Add {L} and cook until soft. = {1} dazugeben und weich garen.
Add {L} for a minute. = {1} eine Minute mitgaren.
Fry {L} in {L} until soft. = {1} in {2d} weich braten.
Fry {L} in {L} until soft, 12 to 15 minutes. = {1} in {2d} in 12 bis 15 Minuten weich braten.
Make dips in the sauce and crack in the eggs. = Mulden in die Soße drücken und die Eier hineinschlagen.
Scatter over {L}. = {1} darüberstreuen.
Cover and cook until the whites are set, 5 to 8 minutes. = Zudecken und 5 bis 8 Minuten garen, bis das Eiweiß fest ist.
Whisk the eggs with salt and pour them over. = Die Eier mit Salz verquirlen und darübergießen.
Whisk the eggs with {L} and salt and pour them over. = Die Eier mit {1d} und Salz verquirlen und darübergießen.
Cook on a low heat with a lid on until just set. = Mit Deckel bei kleiner Hitze garen, bis die Eier gerade gestockt sind.
A few drops of lemon or vinegar on top lift it. = Ein paar Tropfen Zitrone oder Essig darauf machen es frischer.
A few drops of {L} on top lift it. = Ein paar Tropfen {1} darauf machen es frischer.
Eat it from the pan. = Direkt aus der Pfanne essen.
Cut it into wedges. = In Stücke schneiden.
Fry {L} in {L} until soft and browned, then add {L} for the last minute. = {1} in {2d} braten, bis alles weich und gebräunt ist, dann {3} für die letzte Minute dazugeben.
Toast {L} until golden. = {1} goldbraun toasten.
Toast thick slices of bread until golden. = Dicke Brotscheiben goldbraun toasten.
Rub the hot toast with the cut side of {L}. = Den heißen Toast mit der Schnittfläche von {1d} einreiben.
Spread the toast with {L}. = Den Toast mit {1d} bestreichen.
Eat it while the toast is still crisp. = Essen, solange der Toast noch knusprig ist.
Simmer {L} with {L} and a splash of water until soft, 8 to 10 minutes. = {1} mit {2d} und einem Schuss Wasser 8 bis 10 Minuten weich köcheln.
It has to be cooked. = Er muss gekocht werden.
Fry the oats in {L} until golden and crisp, then tip them out. = Die Haferflocken in {1d} goldbraun und knusprig braten, dann herausnehmen.
Toast the oats in a dry pan until golden. = Die Haferflocken ohne Fett in der Pfanne goldbraun rösten.
Warm {L} in the same pan until soft and glossy, about 5 minutes. = {1} in derselben Pfanne etwa 5 Minuten erwärmen, bis alles weich ist und glänzt.
Warm {L} in the same pan with {L} until soft and glossy, about 5 minutes. = {1} in derselben Pfanne mit {2d} etwa 5 Minuten erwärmen, bis alles weich ist und glänzt.
Warm {L} in {L} until soft and glossy, about 5 minutes. = {1} in {2d} etwa 5 Minuten erwärmen, bis alles weich ist und glänzt.
Warm {L} in {L} with {L} until soft and glossy, about 5 minutes. = {1} in {2d} mit {3d} etwa 5 Minuten erwärmen, bis alles weich ist und glänzt.
Melt {L} gently in a bowl over hot water. = {1} in einer Schüssel über heißem Wasser sanft schmelzen.
Don't let it get too hot. = Nicht zu heiß werden lassen.
Melt {L}. = {1} schmelzen.
Whip the cream until it just holds its shape. = Die Sahne schlagen, bis sie gerade die Form hält.
Whip the cream with {L} until it just holds its shape. = Die Sahne mit {1d} schlagen, bis sie gerade die Form hält.
Let {L} cool a little, then fold it into the cream. = {1} etwas abkühlen lassen, dann unter die Sahne heben.
Stir {L} into {L}. = {1} in {2} rühren.
Toss {L} with {L}. = {1} mit {2d} mischen.
Add a little of {L} to the fruit. = Etwas {1} zum Obst geben.
Add a little of {L}. = Etwas {1} dazugeben.
Spoon it into bowls. = In Schalen löffeln.
Spoon it into bowls and add {L}. = In Schalen löffeln und {1} dazugeben.
Spoon {L} into bowls. = {1} in Schalen löffeln.
Spoon {L} into bowls and add {L}. = {1} in Schalen löffeln und {2} dazugeben.
Put {L} in bowls. = {1} in Schalen geben.
Serve in small bowls or glasses. = In kleinen Schalen oder Gläsern servieren.
# Steps: the sauce, the salt, the top
Stir {L} into a sauce and spoon it over. = {1} zu einer Soße verrühren und darüberlöffeln.
Stir {L} into a quick sauce. = {1} zu einer schnellen Soße verrühren.
Stir {L} together and drizzle it over. = {1} verrühren und darüberträufeln.
Squeeze {L} over. = {1} darüber auspressen.
Squeeze {L} over everything. = {1} über allem auspressen.
Loosen {L} with a little water and spoon it over. = {1} mit etwas Wasser glatt rühren und darüberlöffeln.
Loosen {L} with a little water and spoon it over everything. = {1} mit etwas Wasser glatt rühren und über alles löffeln.
Spoon {L} on top. = {1} darauflöffeln.
Spoon {L} over everything. = {1} über alles löffeln.
Sprinkle a little of {L} over. = Etwas {1} darüberträufeln.
Sprinkle a little of {L} over everything. = Etwas {1} über alles träufeln.
Drizzle {L} over. = {1} darüberträufeln.
Drizzle {L} over everything. = {1} über alles träufeln.
Taste. = Probieren.
A small pinch of salt makes it taste sweeter. = Eine kleine Prise Salz lässt es süßer schmecken.
A few flakes of salt on top are good here. = Ein paar Salzflocken darauf sind hier gut.
Taste before you salt: stock is salty already. = Vor dem Salzen probieren: Brühe ist schon salzig.
Taste before you salt: {L} is salty already. = Vor dem Salzen probieren: Salz kommt schon von {1d}.
Taste before you salt: {L} are salty already. = Vor dem Salzen probieren: Salz kommt schon von {1d}.
Taste, and salt it well: nothing here is salty yet. = Probieren und gut salzen: Hier ist noch nichts salzig.
Top with {L}. = {1} obendrauf geben.
Pile on {L}. = {1} darauf verteilen.
Finish with {L}. = Zum Schluss {1} daraufgeben.
Serve with {L}. = Mit {1d} servieren.
Add {L} too. = {1} auch dazugeben.
# Tips
Rice from the day before, kept cold in the fridge, fries best. = Reis vom Vortag, kalt aus dem Kühlschrank, brät am besten.
Canned beans are already cooked. = Bohnen aus der Dose sind schon gekocht.
Only dried ones need the hard boil. = Nur getrocknete müssen sprudelnd kochen.
Rub the kale with the dressing for a minute. = Den Grünkohl eine Minute mit dem Dressing kneten.
It turns soft and sweet. = Er wird weich und süß.
Fish out the whole spices and stalks before you serve. = Ganze Gewürze und Stängel vor dem Servieren herausfischen.
Aubergine drinks oil. = Aubergine trinkt Öl.
Give it a little more when the pan looks dry, and time to go really soft. = Gib etwas nach, wenn die Pfanne trocken aussieht, und lass ihr Zeit, richtig weich zu werden.
Give the mushrooms room and leave them alone at first. = Gib den Pilzen Platz und lass sie erst einmal in Ruhe.
Crowded, they steam. = Zu eng gelegt, dünsten sie.
Press the tofu in a clean towel first. = Den Tofu erst in einem sauberen Tuch ausdrücken.
Dry tofu crisps, wet tofu sticks. = Trockener Tofu wird knusprig, nasser klebt.
Have everything cut before the pan goes on. = Alles schneiden, bevor die Pfanne auf den Herd kommt.
After that it takes minutes. = Danach dauert es nur Minuten.
The starch in the pasta water is what makes the sauce cling. = Die Stärke im Nudelwasser lässt die Soße haften.
Give everything room on the tray. = Gib allem Platz auf dem Blech.
Crowded vegetables steam and never brown. = Zu eng gelegtes Gemüse dünstet und wird nie braun.
Hot soup spits in a blender. = Heiße Suppe spritzt im Mixer.
Fill it half way and hold the lid down. = Nur halb füllen und den Deckel festhalten.
Spices burn fast. = Gewürze verbrennen schnell.
Have the water ready before they go in. = Stell das Wasser bereit, bevor sie hineinkommen.
Take it off while the middle still wobbles a little. = Vom Herd nehmen, solange die Mitte noch etwas wackelt.
It sets on its own. = Sie wird von allein fest.
Cut the avocado last, so it stays green. = Die Avocado zuletzt schneiden, damit sie grün bleibt.
Beetroot stains. = Rote Bete färbt.
Cut it last, and rinse the board at once. = Zuletzt schneiden und das Brett gleich abspülen.
A spoon of sugar on the cut strawberries ten minutes ahead draws out their juice. = Ein Löffel Zucker auf den geschnittenen Erdbeeren zieht in zehn Minuten den Saft heraus.
A very hot tray under the dough is what makes the base crisp. = Ein sehr heißes Blech unter dem Teig macht den Boden knusprig.
Warm tortillas bend. = Warme Tortillas biegen sich.
Cold ones crack. = Kalte brechen.
Dress it at the last minute, so the leaves stay crisp. = Das Dressing erst in letzter Minute dazugeben, damit die Blätter knackig bleiben.
`;
// What the recipes name that is no ingredient of the app: in a step | after "mit".
export const DE_WORDS = `
lemon juice|Zitronensaft
lime juice|Limettensaft
grapefruit juice|Grapefruitsaft
a little oil|etwas Öl
oil|Öl
butter or oil|Butter oder Öl
a neutral oil|neutrales Öl|neutralem Öl
3 spoons of oil|3 Löffel Öl|3 Löffeln Öl
1 spoon of lemon juice or vinegar|1 Löffel Zitronensaft oder Essig
2 spoons of sugar|2 Löffel Zucker|2 Löffeln Zucker
the grain|das Getreide|dem Getreide
`;

/** names, lines, words: the texts above. Gives tr(English) and know(ingredient, its word in a step). */
export function german(names, lines, words) {
  const rows = s => s.trim().split("\n").filter(l => l && l[0] !== "#"), bare = s => s.replace(/~/g, ""), cap = s => s && s[0].toUpperCase() + s.slice(1);
  const byId = new Map(rows(names).map(l => { const [id, name, step, dat, note] = l.split("|"), acc = step || bare(name); return [id, { name: name.replace(/~/g, "\u00AD"), acc, dat: dat || acc, note }]; }));
  const exact = new Map(), patterns = [], word = new Map(rows(words).map(l => { const [en, acc, dat] = l.split("|"); return [en, { acc, dat: dat ?? acc }]; })), memo = new Map();
  for (const l of rows(lines)) {
    const [en, de] = l.split(" = "), kinds = [];
    if (!en.includes("{")) { exact.set(en, de); continue; }
    const re = en.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(\w)\}/g, (_, k) => { kinds.push(k); return k === "N" ? "(\\d+(?: to \\d+)?)" : "(.+?)"; });
    patterns.push({ re: new RegExp(`^${re}$`), kinds, de, size: en.replace(/\{\w\}/g, "").length });
  }
  patterns.sort((a, b) => b.size - a.size); // the one with the most words of its own goes first
  // "the tomatoes, onion and lemon juice" → each word in German, or null when one of them is unknown.
  const list = text => {
    const found = text.split(/, | and /).map(s => word.get(s.toLowerCase()) ?? word.get(s.replace(/^the /i, "").toLowerCase()));
    if (found.some(x => !x)) return null;
    const say = k => found.length < 2 ? found[0][k] : found.slice(0, -1).map(x => x[k]).join(", ") + " und " + found.at(-1)[k];
    return { acc: say("acc"), dat: say("dat") };
  };
  const same = s => s == null ? null : { acc: s, dat: s }, name = s => exact.get(s) ?? exact.get(cap(s)) ?? null;
  const TASTE = { sweet: "süß", sour: "sauer", bitter: "bitter", umami: "umami", crunchy: "knackig", nutritious: "nahrhaft" };
  const read = {
    L: list, N: s => same(s.replace(" to ", " bis ")), K: s => same(name(s)),
    T: s => { const l = s.toLowerCase().split(/, | and /).map(t => TASTE[t]); return l.every(Boolean) ? same(l.length < 2 ? l[0] : l.slice(0, -1).join(", ") + " und " + l.at(-1)) : null; },
    W: s => { const whole = line(s); if (whole) return same(whole); for (let i = s.indexOf(" and "); i > 0; i = s.indexOf(" and ", i + 1)) { const a = line(s.slice(0, i)), b = line(s.slice(i + 5)); if (a && b) return same(a === b ? a : `${a} und ${b}`); } return null; },
    C: s => { if (name(s)) return same(name(s)); for (let i = s.indexOf(" "); i > 0; i = s.indexOf(" ", i + 1)) { const a = name(s.slice(0, i)), b = name(s.slice(i + 1)); if (a && b) return same(`${a}, ${b}`); } return null; },
  };
  function line(s) {
    if (exact.has(s)) return exact.get(s);
    if (word.has(s)) return word.get(s).acc;
    if (/^\w+ \d of 5(, \w+ \d of 5)+\.$/.test(s)) return s.replace(/(\w+) (\d) of 5/g, (_, t, n) => `${TASTE[t] ?? t} ${n} von 5`);
    for (const { re, kinds, de } of patterns) {
      const m = s.match(re); if (!m) continue;
      const got = kinds.map((k, i) => read[k](m[i + 1])); if (got.some(x => !x)) continue;
      const out = de.replace(/\{(\d)(d?)\}/g, (_, i, d) => got[i - 1][d ? "dat" : "acc"]);
      return /^[A-Z]/.test(s) ? cap(out) : out;
    }
    return null;
  }
  // The longest run of sentences that is known goes first, then the rest.
  function whole(s) {
    const one = line(s); if (one != null) return one;
    const parts = s.split(/(?<=[.!?])\s+/), out = []; if (parts.length < 2) return null;
    for (let i = 0; i < parts.length;) { let j = parts.length, t = null; for (; j > i && (t = line(parts.slice(i, j).join(" "))) == null; j--); if (t == null) return null; out.push(t); i = j; }
    return out.join(" ");
  }
  function tr(text) {
    if (memo.has(text)) return memo.get(text);
    const [, before, s, after] = text.match(/^(\s*)([\s\S]*?)(\s*)$/), de = s ? whole(s.replace(/\u00AD/g, "").replace(/\s+/g, " ")) : null, out = de == null ? text : before + de + after;
    if (memo.size > 5000) memo.clear(); memo.set(text, out); return out;
  }
  // An ingredient a variant added or renamed has no German here: it keeps its own name, and the sentence around it still turns German.
  function know(x, step, own = {}) {
    const g = own.name || !byId.has(x.id) ? { name: x.name, acc: x.name, dat: x.name } : byId.get(x.id), forms = { acc: g.acc, dat: g.dat };
    exact.set(x.name, g.name); for (const k of [x.name.toLowerCase(), step]) if (!word.has(k)) word.set(k, forms);
    if (g.note && x.meta && !own.meta) exact.set(x.meta, g.note); memo.clear();
  }
  return { tr, know, knows: s => whole(s) != null };
}

/** Runs in the page, before anything is painted: picks the language, and in German turns every text into German as it appears. */
export function speak() {
  const K = "plantjammer-lang"; let lang = null; try { lang = localStorage.getItem(K); } catch {}
  if (lang !== "de" && lang !== "en") lang = /^de\b/i.test(navigator.language ?? "") ? "de" : "en";
  const set = to => { try { localStorage.setItem(K, to); } catch {} location.reload(); };
  if (lang === "en") return { lang, set, tr: s => s, know() {}, again() {} };
  document.documentElement.lang = "de";
  const G = german(DE_NAMES, DE_LINES, DE_WORDS), said = new WeakMap(), NAMED = ["aria-label", "title", "placeholder"];
  const text = n => { const s = n.nodeValue; if (said.get(n) === s || !/[a-z]/i.test(s)) return; const de = G.tr(s); if (de !== s) { said.set(n, de); n.nodeValue = de; } };
  const label = (e, a) => { const s = e.getAttribute(a); if (!s) return; const was = said.get(e) ?? {}; if (was[a] === s) return; const de = G.tr(s); if (de !== s) { said.set(e, { ...was, [a]: de }); e.setAttribute(a, de); } };
  const walk = n => {
    if (n.nodeType === 3) return text(n);
    if (n.nodeType !== 1 || /^(script|style)$/i.test(n.tagName) || n.hasAttribute("data-as-is")) return;
    for (const a of NAMED) label(n, a); n.childNodes.forEach(walk);
  };
  new MutationObserver(list => { for (const m of list) if (m.type === "attributes") label(m.target, m.attributeName); else if (m.type === "characterData") { if (!m.target.parentElement?.closest("script,style,[data-as-is]")) text(m.target); } else if (!m.target.closest?.("script,style,[data-as-is]")) m.addedNodes.forEach(walk); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: NAMED });
  return { lang, set, tr: G.tr, know: G.know, again: () => walk(document.body) };
}
