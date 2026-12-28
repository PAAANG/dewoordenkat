// One line per sentence: Dutch sentence | right word=meaning | wrong | wrong | wrong | English sentence
// Only add new lines at the END of a region: saved progress is stored by region + line number.
const REGIONS = [
{ name: 'De Haagse markt', theme: 'Kopen en dagelijks leven', foes: ['meeuw', 'wolk', 'kaas'], q: `
Deze jas was eerst honderd euro, maar nu krijg je dertig procent ___.|korting=(de) discount|belasting=(de) tax|schuld=(de) debt|winst=(de) profit|This coat was a hundred euros at first, but now you get thirty percent off.
Ik heb geen contant geld bij me. Kan ik hier ook ___?|pinnen=to pay by card|sparen=to save up|ruilen=to exchange, swap|verdienen=to earn|I have no cash on me. Can I pay by card here too?
De broek is te klein. Gelukkig heb ik de bon nog, dus ik kan hem ___.|ruilen=to exchange, swap|repareren=to repair|verhuren=to rent out|bezorgen=to deliver|The trousers are too small. Luckily I still have the receipt, so I can exchange them.
De tomaten zijn vandaag in de ___: twee kilo voor de prijs van één.|aanbieding=(de) special offer|voorraad=(de) stock, supply|verpakking=(de) packaging|rekening=(de) bill|The tomatoes are on offer today: two kilos for the price of one.
Sorry, die kaas is helemaal ___. Morgen krijgen we weer nieuwe.|uitverkocht=sold out|overbodig=unnecessary|ingepakt=wrapped, packed|gesloten=closed|Sorry, that cheese is completely sold out. We will get new stock tomorrow.
We betalen ieder ons eigen deel. Zullen we de rekening ___?|splitsen=to split|bewaren=to keep, store|weigeren=to refuse|vergeten=to forget|We each pay our own share. Shall we split the bill?
Het brood is gisteren gebakken, dus het is niet meer helemaal ___.|vers=fresh|rijp=ripe|rauw=raw|scherp=sharp, spicy|The bread was baked yesterday, so it is no longer completely fresh.
De nieuwe telefoon deed het na een week al niet meer. Gelukkig zit er twee jaar ___ op.|garantie=(de) warranty|kwaliteit=(de) quality|reclame=(de) advertising|haast=(de) hurry|The new phone stopped working after a week. Luckily it has a two-year warranty.
Ik koop liever tweedehands kleren. Dat is goedkoper en beter voor het ___.|milieu=(het) environment|verkeer=(het) traffic|gevolg=(het) consequence|gebrek=(het) lack|I prefer to buy second-hand clothes. It is cheaper and better for the environment.
Je moet op de markt goed op je tas letten, want er zijn veel ___.|zakkenrollers=(de) pickpockets|getuigen=(de) witnesses|leveranciers=(de) suppliers|kunstenaars=(de) artists|You have to watch your bag at the market, because there are many pickpockets.
De marktkoopman riep zo hard dat iedereen zich ___.|omdraaide=turned around|vergiste=was mistaken|aankleedde=got dressed|verveelde=was bored|The market seller shouted so loudly that everyone turned around.
Ik twijfel tussen de rode en de blauwe trui. Ik kan niet ___.|kiezen=to choose|juichen=to cheer|wennen=to get used to|klagen=to complain|I am hesitating between the red and the blue jumper. I can't choose.
Wat een drukte! We staan al twintig minuten in de ___.|rij=(de) queue, row|kassa=(de) checkout, till|lade=(de) drawer|mand=(de) basket|So busy! We have been standing in the queue for twenty minutes.
De fiets kost driehonderd euro, maar de verkoper wil wel ___ over de prijs.|onderhandelen=to negotiate|roddelen=to gossip|opscheppen=to boast; to dish up|struikelen=to trip, stumble|The bike costs three hundred euros, but the seller is willing to negotiate the price.
Mijn oma geeft nooit veel geld uit. Ze is heel ___.|zuinig=thrifty|gul=generous|slordig=sloppy|verlegen=shy|My grandma never spends much money. She is very thrifty.
Wil je een tasje, of heb je er zelf een ___?|meegenomen=brought along|weggegooid=thrown away|uitgevonden=invented|opgegeten=eaten up|Would you like a bag, or did you bring one yourself?
Als je online iets bestelt, wordt het meestal de volgende dag ___.|bezorgd=delivered|verbouwd=renovated|gewassen=washed|ontslagen=fired, dismissed|When you order something online, it is usually delivered the next day.
Deze schoenen ___ me niet: mijn tenen doen er pijn in.|passen=to fit|geloven=to believe|volgen=to follow|herkennen=to recognise|These shoes don't fit me: my toes hurt in them.` },
{ name: 'Het station', theme: 'Reizen en verkeer', foes: ['duif', 'meeuw', 'tram'], q: `
Door een storing heeft de trein een half uur ___.|vertraging=(de) delay|bestemming=(de) destination|snelheid=(de) speed|aansluiting=(de) connection|Because of a fault the train has a half-hour delay.
Je moet in Utrecht ___ op de trein naar Groningen.|overstappen=to change trains|uitslapen=to sleep in|opstijgen=to take off (plane)|inpakken=to pack, wrap|You have to change in Utrecht to the train to Groningen.
Vergeet niet om in te checken voordat je ___.|instapt=get on, board|omvalt=fall over|verhuist=move house|trouwt=get married|Don't forget to check in before you board.
De trein naar Den Haag vertrekt vandaag van een ander ___.|spoor=(het) track, platform|kantoor=(het) office|eiland=(het) island|bezoek=(het) visit|The train to The Hague leaves from a different platform today.
De buschauffeur moest plotseling hard ___ voor een overstekende kat.|remmen=to brake|tanken=to refuel|groeien=to grow|fluisteren=to whisper|The bus driver suddenly had to brake hard for a cat crossing the road.
Er is een ongeluk gebeurd op de A12. Daarom staat er een lange ___.|file=(de) traffic jam|trap=(de) stairs|toren=(de) tower|oever=(de) riverbank|There was an accident on the A12. That is why there is a long traffic jam.
Ik wil ook terug met de trein, dus ik neem geen enkeltje maar een ___.|retour=(het) return ticket|formulier=(het) form|pakket=(het) parcel|aanbod=(het) offer|I also want to come back by train, so I am not buying a single but a return.
Ik was te laat op het station en heb de trein ___.|gemist=missed|verloren=lost|gewonnen=won|gemeten=measured|I got to the station too late and missed the train.
Met de fiets mag je hier niet rijden. Dit pad is alleen voor ___.|voetgangers=(de) pedestrians|fietsers=(de) cyclists|huurders=(de) tenants|werkgevers=(de) employers|You can't cycle here. This path is for pedestrians only.
Het is spits, dus alle plaatsen in de tram zijn ___.|bezet=occupied, taken|leeg=empty|eerlijk=honest, fair|geschikt=suitable|It is rush hour, so all the seats in the tram are taken.
Kunt u mij helpen? Ik ben de weg ___.|kwijt=lost|klaar=ready, finished|trots=proud|druk=busy|Can you help me? I have lost my way.
Neem een paraplu mee, want er wordt regen ___.|verwacht=expected|verkocht=sold|verboden=forbidden|vergeten=forgotten|Take an umbrella with you, because rain is expected.
In de stiltecoupé mag je niet bellen, want andere reizigers hebben daar ___ van.|last=(de) trouble, nuisance|zin=(de) desire; sentence|spijt=(de) regret|verstand=(het) understanding|You may not phone in the quiet carriage, because it bothers other travellers.
De conducteur komt langs om de kaartjes te ___.|controleren=to check|versieren=to decorate|vertalen=to translate|verstoppen=to hide|The conductor comes by to check the tickets.
Op Schiphol moet je minstens twee uur voor ___ aanwezig zijn.|vertrek=(het) departure|verdriet=(het) sadness|toezicht=(het) supervision|ontslag=(het) dismissal|At Schiphol you must be present at least two hours before departure.
Vanwege werkzaamheden is de weg afgesloten en moeten we ___.|omrijden=to take a detour|opruimen=to tidy up|meedoen=to join in|afwassen=to do the dishes|The road is closed because of roadworks and we have to take a detour.
Ik ga elke dag met de trein naar mijn werk, dus een ___ is voordeliger dan losse kaartjes.|abonnement=(het) subscription, pass|boete=(de) fine|koffer=(de) suitcase|omweg=(de) detour|I take the train to work every day, so a season ticket is cheaper than separate tickets.
Hij had geen geldig kaartje en kreeg daarom een ___ van vijftig euro.|boete=(de) fine|beloning=(de) reward|fooi=(de) tip|erfenis=(de) inheritance|He had no valid ticket and therefore got a fifty-euro fine.` },
{ name: 'Het kantoor', theme: 'Werk en solliciteren', foes: ['printer', 'duif', 'klok'], q: `
Ze zoekt een nieuwe baan en heeft gisteren op drie vacatures ___.|gesolliciteerd=applied|geprotesteerd=protested|geparkeerd=parked|getrakteerd=treated (someone)|She is looking for a new job and applied for three vacancies yesterday.
Voor deze baan heb je minimaal twee jaar ___ nodig.|ervaring=(de) experience|vakantie=(de) holiday|pauze=(de) break|ruzie=(de) argument, quarrel|For this job you need at least two years of experience.
Mijn collega is ziek. Kun jij haar taken vandaag ___?|overnemen=to take over|aantrekken=to put on; attract|uitlachen=to laugh at|ophangen=to hang up|My colleague is ill. Can you take over her tasks today?
Je moet het verslag vóór vrijdag ___, anders ben je te laat.|inleveren=to hand in|opsteken=to put up, raise|uitlenen=to lend out|weggooien=to throw away|You must hand in the report before Friday, otherwise you are too late.
Ik kan morgen niet komen. Kunnen we de afspraak naar volgende week ___?|verzetten=to reschedule|verwarmen=to heat|verbeteren=to improve|verliezen=to lose|I can't come tomorrow. Can we move the appointment to next week?
Aan het eind van de maand krijg ik mijn ___ op mijn rekening.|salaris=(het) salary|diploma=(het) diploma|ontslag=(het) dismissal|rooster=(het) schedule|At the end of the month I get my salary in my account.
We hebben om tien uur een ___ om de plannen te bespreken.|vergadering=(de) meeting|verzekering=(de) insurance|verdieping=(de) floor, storey|vergissing=(de) mistake|We have a meeting at ten o'clock to discuss the plans.
Het bedrijf gaat slecht, daarom worden er tien mensen ___.|ontslagen=fired, dismissed|aangenomen=hired|gefeliciteerd=congratulated|opgevoed=brought up, raised|The company is doing badly, so ten people are being laid off.
Mijn baas is tevreden. Hij gaf me een ___ voor het goede werk.|compliment=(het) compliment|verwijt=(het) reproach|probleem=(het) problem|excuus=(het) excuse, apology|My boss is satisfied. He gave me a compliment for the good work.
De computer doet het niet. Kun jij het probleem ___?|oplossen=to solve|aanbieden=to offer|veroorzaken=to cause|uitnodigen=to invite|The computer isn't working. Can you solve the problem?
Op hem kun je altijd rekenen. Hij is heel ___.|betrouwbaar=reliable|onzeker=insecure, uncertain|nieuwsgierig=curious|onhandig=clumsy|You can always count on him. He is very reliable.
We kunnen dit niet alleen. We moeten beter ___.|samenwerken=to work together|opgeven=to give up|tegenvallen=to be disappointing|afhaken=to drop out|We can't do this alone. We have to work together better.
Als je vragen hebt, kun je altijd ___ met de klantenservice opnemen.|contact=(het) contact|afscheid=(het) goodbye, farewell|afstand=(de) distance|genoegen=(het) pleasure|If you have questions, you can always contact customer service.
Zij is ___ voor de administratie. Zij regelt alle facturen.|verantwoordelijk=responsible|bang=afraid|jaloers=jealous|verslaafd=addicted|She is responsible for the administration. She handles all the invoices.
Na een lange werkdag moet je goed ___, anders word je ziek.|uitrusten=to rest|doorwerken=to keep working|overdrijven=to exaggerate|opschieten=to hurry up|After a long working day you have to rest well, otherwise you will get ill.
Het gesprek ging goed: ik heb de baan ___!|gekregen=got, received|gezocht=looked for|verzonnen=made up|opgezegd=quit, cancelled|The interview went well: I got the job!
Wil je deze formulieren even voor me ___? Ik heb twee exemplaren nodig.|kopiëren=to copy|verscheuren=to tear up|verbranden=to burn|verstoppen=to hide|Could you copy these forms for me? I need two copies.
Je moet het contract eerst goed lezen voordat je het ___.|ondertekent=sign|schildert=paint|bezoekt=visit|vouwt=fold|You should read the contract carefully before you sign it.` },
{ name: 'Het stadhuis', theme: 'Wonen, gemeente en regels', foes: ['formulier', 'printer', 'stempel'], q: `
Als je verhuist, moet je je nieuwe adres ___ aan de gemeente.|doorgeven=to pass on, report|opzoeken=to look up|uitdoen=to take off, turn off|nadoen=to imitate|When you move house, you have to report your new address to the municipality.
Om een paspoort aan te vragen, moet je eerst een ___ maken.|afspraak=(de) appointment|uitspraak=(de) verdict; pronunciation|inbraak=(de) burglary|toespraak=(de) speech|To apply for a passport, you first have to make an appointment.
Wilt u dit ___ invullen en onderaan ondertekenen?|formulier=(het) form|gebouw=(het) building|gesprek=(het) conversation|gerecht=(het) dish; court|Would you fill in this form and sign it at the bottom?
Mijn paspoort is nog maar een maand geldig. Ik moet het laten ___.|verlengen=to renew, extend|verdwijnen=to disappear|verhogen=to raise|verven=to paint, dye|My passport is only valid for one more month. I have to have it renewed.
Wie in Nederland woont of werkt, moet meestal een zorgverzekering ___.|afsluiten=to take out; to close|afzeggen=to cancel|uitvinden=to invent|aanraken=to touch|If you live or work in the Netherlands, you usually have to take out health insurance.
De ___ voor dit appartement is negenhonderd euro per maand.|huur=(de) rent|buur=(de) neighbour|muur=(de) wall|kuur=(de) course of treatment|The rent for this flat is nine hundred euros a month.
De bovenburen maken elke nacht lawaai. Ik ga een ___ indienen.|klacht=(de) complaint|kracht=(de) strength|vracht=(de) freight, load|jacht=(de) hunt|The upstairs neighbours make noise every night. I am going to file a complaint.
Het afval moet worden ___: papier, glas en plastic gaan apart.|gescheiden=separated|geroosterd=roasted, toasted|gekozen=chosen|geloofd=believed|The waste must be separated: paper, glass and plastic go apart.
Bij de ___ mag je vanaf je achttiende stemmen.|verkiezingen=(de) elections|verwachtingen=(de) expectations|verkeersborden=(de) road signs|verzekeringen=(de) insurances|In the elections you may vote from the age of eighteen.
Weet je al op welke partij je gaat ___?|stemmen=to vote|wachten=to wait|lijken=to resemble, seem|mikken=to aim|Do you know yet which party you are going to vote for?
Je mag hier alleen parkeren als je een ___ hebt.|vergunning=(de) permit|vergissing=(de) mistake|vergelijking=(de) comparison|vergoeding=(de) reimbursement|You may only park here if you have a permit.
Het huis is oud, maar de badkamer is vorig jaar helemaal ___.|verbouwd=renovated|vervoerd=transported|verwond=injured|verdiend=earned, deserved|The house is old, but the bathroom was completely renovated last year.
De verwarming in mijn huurhuis is kapot. Heb jij de ___ al gebeld?|huisbaas=(de) landlord|tandarts=(de) dentist|slager=(de) butcher|rechter=(de) judge|The heating in my rented house is broken. Have you called the landlord yet?
Volgens de ___ mag je hier niet roken.|wet=(de) law|kans=(de) chance|reden=(de) reason|wens=(de) wish|According to the law you may not smoke here.
Er is vannacht bij ons ingebroken. We hebben meteen ___ gedaan bij de politie.|aangifte=(de) police report|boodschappen=(de) groceries|moeite=(de) effort, trouble|ontdekking=(de) discovery|We were burgled last night. We reported it to the police right away.
De gemeente wil meer ___ bouwen, omdat veel mensen een huis zoeken.|woningen=(de) homes|bruggen=(de) bridges|gevangenissen=(de) prisons|kerken=(de) churches|The municipality wants to build more homes, because many people are looking for a house.
Ik ben het niet met dit besluit eens, dus ik ga ___ maken.|bezwaar=(het) objection|gebruik=(het) use|indruk=(de) impression|ruimte=(de) space, room|I don't agree with this decision, so I am going to object.
Wij zoeken ___ die één keer per week gratis oudere mensen willen helpen.|vrijwilligers=(de) volunteers|vijanden=(de) enemies|verdachten=(de) suspects|verkopers=(de) salespeople|We are looking for volunteers who want to help older people for free once a week.` },
{ name: 'De polder', theme: 'Gezondheid en natuur', foes: ['kikker', 'wolk', 'molen'], q: `
Ik voel me niet lekker. Ik denk dat ik ___ heb.|koorts=(de) fever|geduld=(het) patience|gelijk=(het) (to be) right|geluk=(het) luck, happiness|I don't feel well. I think I have a fever.
De huisarts schreef een ___ voor medicijnen.|recept=(het) prescription; recipe|dagboek=(het) diary|gedicht=(het) poem|verhaal=(het) story|The GP wrote a prescription for medicine.
Je moet deze pillen drie keer per dag met water ___.|innemen=to take (medicine)|inademen=to breathe in|inbreken=to break in|inschenken=to pour|You have to take these pills with water three times a day.
Ik ben van mijn fiets gevallen en nu is mijn arm ___.|gebroken=broken|gestolen=stolen|gebakken=baked, fried|gesloten=closed|I fell off my bike and now my arm is broken.
Ik heb gisteren te veel gesport. Vandaag heb ik overal ___.|spierpijn=(de) sore muscles|medelijden=(het) pity|heimwee=(de) homesickness|bezoek=(het) visit, visitors|I exercised too much yesterday. Today I have sore muscles everywhere.
Ik ben zo verkouden dat ik de hele tijd moet ___.|niezen=to sneeze|juichen=to cheer|zwemmen=to swim|liegen=to lie|I have such a cold that I have to sneeze all the time.
Als je gezonder wilt leven, moet je meer ___.|bewegen=to move, exercise|roken=to smoke|snoepen=to eat sweets|piekeren=to worry|If you want to live more healthily, you should move more.
De dokter heeft het druk. U kunt zolang in de ___ plaatsnemen.|wachtkamer=(de) waiting room|slaapkamer=(de) bedroom|badkamer=(de) bathroom|keuken=(de) kitchen|The doctor is busy. You can take a seat in the waiting room in the meantime.
In de lente staan de tulpen in ___.|bloei=(de) bloom|brand=(de) fire|paniek=(de) panic|dienst=(de) service|In spring the tulips are in bloom.
De boer ___ de koeien twee keer per dag.|melkt=milks|plukt=picks (flowers, fruit)|zaait=sows|snijdt=cuts|The farmer milks the cows twice a day.
Pas op, de weg is glad. Straks ___ je nog uit!|glijd=slip (uitglijden)|nodig=invite (uitnodigen)|leen=lend (uitlenen)|zet=turn off (uitzetten)|Watch out, the road is slippery. You might slip!
Omdat Nederland laag ligt, beschermen ___ het land tegen het water.|dijken=(de) dikes|daken=(de) roofs|doeken=(de) cloths|duiven=(de) pigeons|Because the Netherlands is low-lying, dikes protect the land from the water.
Het heeft wekenlang niet geregend. De grond is erg ___.|droog=dry|nat=wet|diep=deep|vlak=flat|It hasn't rained for weeks. The ground is very dry.
Het stormt zo hard dat er takken van de bomen zijn ___.|gewaaid=blown|geplant=planted|geklommen=climbed|geschreven=written|It is storming so hard that branches have blown off the trees.
Ik ben ___ voor katten: als er een in de buurt is, krijg ik rode ogen.|allergisch=allergic|dankbaar=grateful|geschikt=suitable|streng=strict|I am allergic to cats: when one is nearby, I get red eyes.
Vorige week was ik ziek, maar na een paar dagen rust ben ik weer helemaal ___.|opgeknapt=recovered, freshened up|uitgeput=exhausted|opgesloten=locked up|verdwaald=lost (the way)|I was ill last week, but after a few days of rest I have completely recovered.
Ze slaapt slecht, omdat ze zich veel ___ maakt over haar werk.|zorgen=(de) worries|grappen=(de) jokes|plannen=(de) plans|vrienden=(de) friends|She sleeps badly, because she worries a lot about her work.
Door de droogte zijn alle planten in mijn tuin ___.|doodgegaan=died|opgegroeid=grown up|aangekomen=arrived; gained weight|flauwgevallen=fainted|Because of the drought all the plants in my garden have died.` },
{ name: 'Scheveningen', theme: 'Gevoelens en meningen', foes: ['krab', 'formulier', 'kraak'], q: `
Ik ga graag naar zee, ___ het water erg koud is.|hoewel=although|omdat=because|zodat=so that|totdat=until|I like going to the sea, although the water is very cold.
We gaan vanmiddag naar het strand, ___ het gaat regenen.|tenzij=unless|sinds=since|zodat=so that|alsof=as if|We are going to the beach this afternoon, unless it rains.
Ze hebben ruzie gehad, maar ze hebben het gisteren weer ___.|goedgemaakt=made up, made right|kwijtgeraakt=lost|kapotgemaakt=broke|klaargezet=put ready|They had an argument, but they made up again yesterday.
Ik heb er ___ van dat ik zo boos tegen hem ben geweest.|spijt=(de) regret|zin=(de) desire; sentence|verstand=(het) understanding|gebrek=(het) lack|I regret that I was so angry with him.
Ze woont ver van haar familie en heeft soms ___.|heimwee=(de) homesickness|haast=(de) hurry|gelijk=(het) (to be) right|korting=(de) discount|She lives far from her family and is sometimes homesick.
Hij durft niets te zeggen in een groep. Hij is erg ___.|verlegen=shy|brutaal=cheeky, rude|trots=proud|behulpzaam=helpful|He doesn't dare to say anything in a group. He is very shy.
Het concert was geweldig! Ik heb er echt van ___.|genoten=enjoyed|gebaald=been annoyed|gewalgd=been disgusted|geleden=suffered|The concert was fantastic! I really enjoyed it.
Ik vergeet altijd alles. Kun je me morgen aan de afspraak ___?|herinneren=to remind|verwijderen=to remove|ergeren=to annoy|ophangen=to hang up|I always forget everything. Can you remind me of the appointment tomorrow?
Ik ken haar nog niet goed, maar ze ___ me aardig.|lijkt=seems|smaakt=tastes|kost=costs|duurt=lasts|I don't know her well yet, but she seems nice to me.
Toen ze het goede nieuws hoorde, begon ze van blijdschap te ___.|juichen=to cheer|klagen=to complain|mopperen=to grumble|schelden=to curse, call names|When she heard the good news, she started to cheer with joy.
Dat is niet waar! Je moet niet tegen me ___.|liegen=to lie|vliegen=to fly|dromen=to dream|knuffelen=to cuddle|That is not true! You shouldn't lie to me.
Blijf je thuis of ga je mee? Het maakt mij niet ___.|uit=matter (uitmaken)|mee=experience (meemaken)|aan=create, light (aanmaken)|schoon=clean (schoonmaken)|Are you staying home or coming along? It doesn't matter to me.
We hadden elkaar jaren niet gezien, maar ik ___ hem meteen.|herkende=recognised|ontkende=denied|verzon=made up|vergat=forgot|We hadn't seen each other for years, but I recognised him immediately.
Volgens mij heb je ___: het restaurant is inderdaad op maandag gesloten.|gelijk=(het) (to be) right|ongelijk=(het) (to be) wrong|geduld=(het) patience|honger=(de) hunger|I think you are right: the restaurant is indeed closed on Mondays.
De zon schijnt fel. Vergeet niet je in te ___.|smeren=put on sunscreen (insmeren)|pakken=pack (inpakken)|schrijven=register (inschrijven)|halen=overtake, catch up (inhalen)|The sun is shining brightly. Don't forget to put on sunscreen.
Mijn vriend had beloofd om te komen, dus ik was ___ toen hij niet kwam.|teleurgesteld=disappointed|opgelucht=relieved|verliefd=in love|uitgenodigd=invited|My friend had promised to come, so I was disappointed when he didn't.
___ we te laat waren, hebben we het begin van de film gemist.|doordat=because (cause)|hoewel=although|voordat=before|tenzij=unless|Because we were late, we missed the beginning of the film.
Ik heb geen zin om te koken. Laten we eten ___!|bestellen=to order|weigeren=to refuse|verspillen=to waste|verbieden=to forbid|I don't feel like cooking. Let's order food!` },
{ name: 'De school', theme: 'Leren en taal', foes: ['worm', 'formulier', 'pen'], q: `
Gefeliciteerd! Ik hoorde dat je voor het examen bent ___.|geslaagd=passed|gezakt=failed|gevallen=fallen|gestopt=stopped|Congratulations! I heard that you passed the exam.
Ik begrijp dit woord niet. Kun je de ___ uitleggen?|betekenis=(de) meaning|bestemming=(de) destination|bestelling=(de) order|belofte=(de) promise|I don't understand this word. Can you explain the meaning?
De docent spreekt te snel. Ik kan het niet ___.|bijhouden=to keep up with|bijdragen=to contribute|nakijken=to check, mark|afspreken=to agree, arrange|The teacher speaks too fast. I can't keep up.
Je hebt een paar kleine ___ gemaakt, maar de tekst is goed te begrijpen.|fouten=(de) mistakes|bochten=(de) bends|kansen=(de) chances|stemmen=(de) voices, votes|You made a few small mistakes, but the text is easy to understand.
De cursus begint in september. Je kunt je tot 1 augustus ___.|inschrijven=to register|aankleden=to get dressed|vervelen=to be bored|verslapen=to oversleep|The course starts in September. You can register until 1 August.
Ik moet vanavond nog mijn ___ maken voor de les van morgen.|huiswerk=(het) homework|cijfer=(het) grade, number|lokaal=(het) classroom|schoolplein=(het) playground|I still have to do my homework tonight for tomorrow's lesson.
Wil je beter worden in Nederlands? Dan moet je elke dag ___.|oefenen=to practise|spijbelen=to skip class|opgeven=to give up|afkijken=to copy, cheat|Do you want to get better at Dutch? Then you have to practise every day.
Kun je dat nog een keer ___? Ik heb het niet goed gehoord.|herhalen=to repeat|herkennen=to recognise|herstellen=to repair; to recover|herinneren=to remind|Can you repeat that once more? I didn't hear it well.
Hij kon zich niet ___, want er was te veel lawaai in de klas.|concentreren=to concentrate|scheren=to shave|omkleden=to change clothes|verontschuldigen=to apologise|He couldn't concentrate, because there was too much noise in the classroom.
Het antwoord is niet goed. Waarschijnlijk heb je de vraag verkeerd ___.|begrepen=understood|betaald=paid|bedankt=thanked|bezorgd=delivered|The answer is not right. You probably misunderstood the question.
Voor deze opleiding moet je vier jaar ___.|studeren=to study|logeren=to stay over|twijfelen=to doubt|protesteren=to protest|For this degree you have to study for four years.
Als je een woord niet kent, kun je het ___ in een woordenboek.|opzoeken=to look up|opruimen=to tidy up|opbellen=to call|opeten=to eat up|If you don't know a word, you can look it up in a dictionary.
Ze spreekt vloeiend Nederlands, maar je hoort nog een licht ___.|accent=(het) accent|gerucht=(het) rumour|geheugen=(het) memory|geheim=(het) secret|She speaks fluent Dutch, but you can still hear a slight accent.
De les gaat vandaag niet door, want de docent is ___.|afwezig=absent|aanwezig=present|leerzaam=educational|leesbaar=readable|The lesson is cancelled today, because the teacher is absent.
Ik snap de grammatica nu. De docent heeft het heel duidelijk ___.|uitgelegd=explained|uitgegeven=spent; published|uitgedaan=taken off, turned off|uitgescholden=called names|I get the grammar now. The teacher explained it very clearly.
Je mag tijdens de toets je telefoon niet ___.|gebruiken=to use|verdienen=to earn, deserve|vertalen=to translate|begrijpen=to understand|You may not use your phone during the test.
Zij leert heel makkelijk, maar haar broer heeft er veel ___ mee.|moeite=(de) difficulty, effort|ruimte=(de) space, room|liefde=(de) love|haast=(de) hurry|She learns very easily, but her brother finds it hard.
Hoe ___ je dit woord uit? Met een lange of een korte klank?|spreek=pronounce (uitspreken)|geef=spend (uitgeven)|zoek=choose (uitzoeken)|trek=take off (uittrekken)|How do you pronounce this word? With a long or a short sound?` },
{ name: 'Het restaurant', theme: 'Eten, koken en uitgaan', foes: ['wesp', 'meeuw', 'pan'], q: `
Heeft u een tafel voor vier personen? We hebben niet ___.|gereserveerd=reserved|geserveerd=served|gefeliciteerd=congratulated|geprobeerd=tried|Do you have a table for four? We haven't booked.
Ober, mogen wij de ___ zien? We willen graag iets bestellen.|menukaart=(de) menu|landkaart=(de) map|ansichtkaart=(de) postcard|toegangskaart=(de) admission ticket|Waiter, may we see the menu? We would like to order something.
De soep is nog veel te heet. Laat hem even ___.|afkoelen=to cool down|aanbranden=to burn (food)|overkoken=to boil over|invriezen=to freeze|The soup is still far too hot. Let it cool down for a bit.
Ik eet nooit vlees, want ik ben ___.|vegetariër=(de) vegetarian|slager=(de) butcher|jager=(de) hunter|visser=(de) fisherman|I never eat meat, because I am a vegetarian.
Er zit te weinig zout in de saus. Hij is een beetje ___.|flauw=bland; silly|zoet=sweet|pittig=spicy|zuur=sour|There is too little salt in the sauce. It is a bit bland.
Snijd de uien en ___ ze vijf minuten in een pan met olie.|bak=fry, bake|was=wash|pluk=pick|weeg=weigh|Cut the onions and fry them for five minutes in a pan with oil.
De bediening was uitstekend, dus we hebben een flinke ___ gegeven.|fooi=(de) tip|boete=(de) fine|klap=(de) slap, blow|hint=(de) hint|The service was excellent, so we gave a generous tip.
Het eten was zo lekker dat ik mijn hele bord heb ___.|leeggegeten=eaten empty|afgewassen=washed up|weggezet=put away|teruggestuurd=sent back|The food was so good that I cleared my whole plate.
We hebben geen eieren en melk meer. Kun jij even ___ doen?|boodschappen=(de) groceries|aangifte=(de) police report|examen=(het) exam|onderzoek=(het) research|We have no eggs and milk left. Could you do some shopping?
De melk ruikt vreemd. Ik denk dat hij ___ is.|bedorven=spoiled, gone off|bevroren=frozen|gesmolten=melted|gebakken=baked, fried|The milk smells strange. I think it has gone off.
Proef eens! Hoe ___ je de soep?|vind=find, think of|kies=choose|vul=fill|schil=peel|Have a taste! What do you think of the soup?
Nee, dank je, geen toetje. Ik zit helemaal ___.|vol=full|vast=stuck|stil=still, quiet|scheef=crooked|No thanks, no dessert. I am completely full.
Wilt u het broodje hier opeten of wilt u het ___?|meenemen=to take along|overnemen=to take over|waarnemen=to observe|deelnemen=to participate|Would you like to eat the sandwich here or take it away?
Het vlees is nog niet gaar. Het moet nog een uur in de ___.|oven=(de) oven|vaatwasser=(de) dishwasher|prullenbak=(de) bin|lade=(de) drawer|The meat is not done yet. It has to stay in the oven for another hour.
Mijn oma heeft dit ___ van haar moeder gekregen. Nu maken wij de taart ook zo.|recept=(het) recipe; prescription|bestek=(het) cutlery|servet=(het) napkin|fornuis=(het) stove|My grandma got this recipe from her mother. Now we make the cake that way too.
Zullen we vanavond uit eten gaan? Je hoeft niets te betalen: ik ___!|trakteer=treat (it's on me)|twijfel=doubt|verdwaal=get lost|verhuis=move house|Shall we eat out tonight? You don't have to pay: it's on me!
Het deksel zit heel vast. Ik krijg de pot niet ___.|open=open|dicht=closed|schoon=clean|leeg=empty|The lid is very tight. I can't get the jar open.
De kok is in de keuken druk bezig met het ___ van het eten.|bereiden=to prepare|begraven=to bury|beledigen=to insult|betreden=to enter|The cook is busy in the kitchen preparing the food.` },
{ name: 'De buurt', theme: 'Familie, vrienden en feest', foes: ['ballon', 'kikker', 'taart'], q: `
Zaterdag vier ik mijn verjaardag. Je bent van harte ___!|uitgenodigd=invited|uitgeput=exhausted|uitverkocht=sold out|uitgezonderd=excepted|I am celebrating my birthday on Saturday. You are warmly invited!
Toen wij op vakantie waren, heeft de buurvrouw goed voor onze kat ___.|gezorgd=cared for|gezongen=sung|gelogen=lied|gevochten=fought|When we were on holiday, the neighbour took good care of our cat.
Mijn zus krijgt in maart een baby. Ze is nu zes maanden ___.|zwanger=pregnant|jarig=having a birthday|zwaar=heavy|volwassen=adult, grown up|My sister is having a baby in March. She is now six months pregnant.
Mijn opa en oma vieren feest: ze zijn vijftig jaar ___.|getrouwd=married|geboren=born|geopend=opened|bereikt=reached|My grandparents are celebrating: they have been married for fifty years.
We hebben fijne buren. Als we hulp nodig hebben, staan ze altijd voor ons ___.|klaar=ready|leeg=empty|scheef=crooked|stil=still, quiet|We have nice neighbours. When we need help, they are always there for us.
Ik vind mijn schoonmoeder heel aardig. Ik kan goed met haar ___.|opschieten=to get along; to hurry|opstaan=to get up|opvallen=to stand out|opstijgen=to take off (plane)|I like my mother-in-law a lot. I get along well with her.
Ze lijkt erg op haar moeder. Ze hebben hetzelfde ___.|karakter=(het) character|toeval=(het) coincidence|gereedschap=(het) tools|geheim=(het) secret|She is a lot like her mother. They have the same character.
De kinderen konden niet wachten en wilden de cadeautjes meteen ___.|uitpakken=to unwrap|uitlachen=to laugh at|uitgeven=to spend|uitzetten=to turn off|The children couldn't wait and wanted to unwrap the presents right away.
Zijn opa is vorige week overleden. Morgen is de ___.|begrafenis=(de) funeral|bruiloft=(de) wedding|verhuizing=(de) house move|vakantie=(de) holiday|His grandfather died last week. The funeral is tomorrow.
We kennen elkaar al sinds de basisschool. Zij is mijn beste ___.|vriendin=(de) (girl)friend|vijand=(de) enemy|klant=(de) customer|getuige=(de) witness|We have known each other since primary school. She is my best friend.
In Nederland is het een ___ om op een verjaardag de hele familie te feliciteren.|gewoonte=(de) custom, habit|verrassing=(de) surprise|uitzondering=(de) exception|teleurstelling=(de) disappointment|In the Netherlands it is a custom to congratulate the whole family on a birthday.
We gaan zaterdag verhuizen. Kun je helpen om de zware dozen te ___?|dragen=to carry; to wear|bakken=to bake, fry|aaien=to stroke, pet|lezen=to read|We are moving house on Saturday. Can you help carry the heavy boxes?
Wat erg! Ik ben gisteren je verjaardag ___.|vergeten=forgotten|verhuisd=moved house|verdwenen=disappeared|verbrand=burned|How awful! I forgot your birthday yesterday.
Zij vertelt alles door. Je kunt haar geen geheim ___.|toevertrouwen=to entrust|toestaan=to allow|toevoegen=to add|toejuichen=to applaud|She passes everything on. You can't trust her with a secret.
Praat een beetje zachter, want de baby is net in slaap ___.|gevallen=fallen|gestaan=stood|gesprongen=jumped|gelopen=walked|Talk a bit more quietly, because the baby has just fallen asleep.
Mijn neef uit Canada stond opeens voor de deur. Wat een leuke ___!|verrassing=(de) surprise|vergadering=(de) meeting|vergunning=(de) permit|verkoudheid=(de) cold|My cousin from Canada was suddenly at the door. What a nice surprise!
We hebben elkaar lang niet gezien. Zullen we snel weer iets ___?|afspreken=to arrange to meet|afwassen=to do the dishes|afsnijden=to cut off|afbreken=to demolish|We haven't seen each other for a long time. Shall we arrange something soon?
Als je ruzie hebt, is het goed om het samen uit te ___.|praten=talk it out (uitpraten)|schakelen=switch off (uitschakelen)|rekenen=calculate (uitrekenen)|slapen=sleep in (uitslapen)|If you have an argument, it is good to talk it out together.` },
{ name: 'Amsterdam', theme: 'Nieuws, internet en cultuur', foes: ['rat', 'duif', 'dief'], q: `
Ik ben mijn ___ vergeten, dus ik kan niet inloggen.|wachtwoord=(het) password|spreekwoord=(het) proverb|voorwoord=(het) foreword|antwoord=(het) answer|I have forgotten my password, so I can't log in.
Je moet niet alles ___ wat je op internet leest.|geloven=to believe|gebeuren=to happen|genezen=to heal, cure|gehoorzamen=to obey|You shouldn't believe everything you read on the internet.
Volgens het ___ gaat het morgen sneeuwen.|weerbericht=(het) weather forecast|sprookje=(het) fairy tale|huwelijk=(het) marriage|schilderij=(het) painting|According to the weather forecast it is going to snow tomorrow.
De batterij van mijn telefoon is bijna leeg. Mag ik hem hier ___?|opladen=to charge|ophalen=to pick up|opeten=to eat up|opvouwen=to fold up|My phone battery is almost empty. May I charge it here?
Het bericht in de krant klopte niet. De volgende dag is de fout ___.|rechtgezet=corrected|klaargezet=put ready|neergezet=put down|stopgezet=discontinued|The article in the newspaper wasn't right. The mistake was corrected the next day.
Vergeet niet om je document op te ___, anders ben je alles kwijt.|slaan=save (opslaan)|staan=get up (opstaan)|eten=eat up (opeten)|bellen=call (opbellen)|Don't forget to save your document, otherwise you will lose everything.
In het Rijksmuseum hangen veel beroemde ___.|schilderijen=(de) paintings|gebouwen=(de) buildings|gewoontes=(de) habits|grachten=(de) canals|Many famous paintings hang in the Rijksmuseum.
De film is in het Engels, maar gelukkig met Nederlandse ___.|ondertiteling=(de) subtitles|onderneming=(de) company|ondersteuning=(de) support|onderbreking=(de) interruption|The film is in English, but luckily with Dutch subtitles.
Deze schrijver is heel ___: iedereen in Nederland kent zijn boeken.|beroemd=famous|onbekend=unknown|verdacht=suspicious|bescheiden=modest|This writer is very famous: everyone in the Netherlands knows his books.
De website doet het niet. Waarschijnlijk is er een ___.|storing=(de) malfunction|korting=(de) discount|aanbieding=(de) special offer|voorstelling=(de) performance|The website isn't working. There is probably a malfunction.
Klik niet op die link! Het is waarschijnlijk ___.|oplichting=(de) scam, fraud|verlichting=(de) lighting|inrichting=(de) furnishing|voorlichting=(de) information, education|Don't click on that link! It is probably a scam.
De ___ heeft in Den Haag gezegd dat de belasting volgend jaar omhooggaat.|minister=(de) minister|tandarts=(de) dentist|schilder=(de) painter|goochelaar=(de) magician|The minister said in The Hague that taxes will go up next year.
Er ___ vannacht brand in een oud pakhuis aan de gracht.|ontstond=broke out, arose|ontsnapte=escaped|ontmoette=met|ontving=received|A fire broke out last night in an old warehouse on the canal.
De politie heeft de dief gisteren ___. Hij zit nu vast.|opgepakt=arrested|opgevoed=brought up, raised|opgewarmd=warmed up|opgelicht=scammed|The police arrested the thief yesterday. He is locked up now.
Ik heb je drie berichtjes gestuurd, maar je hebt nog niet ___.|gereageerd=responded|gerepareerd=repaired|geregeerd=governed|geregend=rained|I sent you three messages, but you haven't responded yet.
Ik ben het niet met je eens. Ik heb een andere ___.|mening=(de) opinion|menigte=(de) crowd|mededeling=(de) announcement|meerderheid=(de) majority|I don't agree with you. I have a different opinion.
Vroeger las iedereen de krant, maar nu lezen steeds ___ mensen het nieuws online.|meer=more|meest=most|veel=many, much|minst=least|Everyone used to read the newspaper, but now more and more people read the news online.
De dief vluchtte over de brug, maar een toerist heeft alles ___.|gefilmd=filmed|gewogen=weighed|gestreken=ironed|geproefd=tasted|The thief fled across the bridge, but a tourist filmed everything.` }
];
REGIONS.forEach((r, ri) => {
  r.q = r.q.trim().split('\n').map((line, i) => {
    const p = line.split('|');
    return { id: ri + '-' + i, s: p[0], en: p[5], w: p.slice(1, 5).map(x => { const k = x.indexOf('='); return { nl: x.slice(0, k), en: x.slice(k + 1) }; }) };
  });
});
const ALLQ = REGIONS.flatMap(r => r.q);
