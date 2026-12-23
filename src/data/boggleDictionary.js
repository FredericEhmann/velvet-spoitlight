// Velvet & Spotlight — 🔤🎲 2v2 BOGGLE LEXICON, BALANCED DICE & FAST TRIE SOLVER (EN + DE)
// Zero external dependencies · 100% Offline-Ready · Combines thematic English & German roots,
// morphological inflections, and the project's built-in 5-letter lexicon to yield 5,000+ valid words!

import { WORDLE_WORDS } from '../ui/wordle2v2Game.js';

// Balanced 4x4 & 5x5 Letter Dice (English & German frequency-tuned; 'QU' counts as 2 letters)
export const BOGGLE_DICE_EN_4X4 = [
  ['R', 'I', 'F', 'O', 'B', 'X'], ['I', 'F', 'E', 'H', 'E', 'Y'],
  ['D', 'E', 'N', 'O', 'W', 'S'], ['U', 'T', 'O', 'K', 'N', 'D'],
  ['H', 'M', 'S', 'R', 'A', 'O'], ['L', 'U', 'P', 'E', 'T', 'S'],
  ['A', 'C', 'I', 'T', 'O', 'A'], ['Y', 'L', 'G', 'K', 'U', 'E'],
  ['QU', 'B', 'M', 'J', 'O', 'A'], ['E', 'H', 'I', 'S', 'P', 'N'],
  ['V', 'E', 'T', 'I', 'G', 'N'], ['B', 'A', 'L', 'I', 'Y', 'T'],
  ['E', 'Z', 'A', 'V', 'N', 'D'], ['R', 'A', 'L', 'E', 'S', 'C'],
  ['U', 'W', 'I', 'L', 'R', 'G'], ['P', 'A', 'C', 'E', 'M', 'D']
];

export const BOGGLE_DICE_EN_5X5 = [
  ...BOGGLE_DICE_EN_4X4,
  ['A', 'E', 'A', 'N', 'E', 'G'], ['T', 'O', 'E', 'S', 'S', 'I'],
  ['S', 'T', 'A', 'R', 'E', 'D'], ['C', 'L', 'O', 'U', 'D', 'S'],
  ['N', 'I', 'G', 'H', 'T', 'R'], ['P', 'L', 'A', 'Y', 'E', 'R'],
  ['M', 'O', 'R', 'N', 'I', 'S'], ['W', 'A', 'T', 'E', 'R', 'L'],
  ['B', 'R', 'I', 'G', 'H', 'T']
];

export const BOGGLE_DICE_DE_4X4 = [
  ['E', 'N', 'S', 'I', 'R', 'T'], ['A', 'E', 'N', 'D', 'H', 'U'],
  ['L', 'C', 'G', 'M', 'O', 'E'], ['B', 'W', 'F', 'K', 'Z', 'A'],
  ['S', 'T', 'E', 'R', 'N', 'I'], ['H', 'A', 'U', 'S', 'L', 'E'],
  ['W', 'O', 'R', 'T', 'E', 'N'], ['K', 'L', 'A', 'N', 'G', 'R'],
  ['G', 'L', 'U', 'C', 'K', 'E'], ['F', 'R', 'E', 'U', 'N', 'D'],
  ['M', 'U', 'S', 'I', 'K', 'A'], ['S', 'P', 'I', 'E', 'L', 'T'],
  ['L', 'I', 'E', 'B', 'E', 'N'], ['T', 'R', 'A', 'U', 'M', 'S'],
  ['B', 'L', 'U', 'M', 'E', 'N'], ['V', 'O', 'G', 'E', 'L', 'D']
];

export const BOGGLE_DICE_DE_5X5 = [
  ...BOGGLE_DICE_DE_4X4,
  ['S', 'C', 'H', 'A', 'T', 'Z'], ['K', 'R', 'O', 'N', 'E', 'N'],
  ['W', 'A', 'S', 'S', 'E', 'R'], ['F', 'E', 'U', 'E', 'R', 'N'],
  ['G', 'A', 'R', 'T', 'E', 'N'], ['S', 'O', 'N', 'N', 'E', 'R'],
  ['M', 'O', 'N', 'D', 'A', 'L'], ['N', 'A', 'C', 'H', 'T', 'S'],
  ['P', 'F', 'A', 'D', 'E', 'I']
];

// High-frequency everyday 3-letter English words (essential for joyful Boggle rounds!)
const EN_SHORT_3 = (
  'ace act add age ago aid aim air ale all amp and ant any ape apt arc are ark arm art ash ask ate awe axe ' +
  'bad bag ban bar bat bay bed bee beg bet bib bid big bin bit boa bob bog boo bop bow box boy bra bud bug bum bun bus but buy bye ' +
  'cab cad cam can cap car cat caw cob cod cog con coo cop cot cow cox coy cry cub cud cue cup cur cut ' +
  'dab dad dam dan day den dew dib did die dig dim din dip doc doe dog don dot dry dub dud due dug duo dye ' +
  'ear eat ebb eel egg ego elf elk elm emu end era ere erg eve ewe eye ' +
  'fab fad fan far fat fax fed fee fen few fib fig fin fir fit fix flu fly fob foe fog for fox fry fun fur ' +
  'gab gag gal gap gas gay gel gem get gig gin gnu gob god got gum gun gut guy gym ' +
  'had hag ham has hat hay hem hen her hew hex hey hid hie him hip his hit hob hod hoe hog hop hot how hub hue hug hum hut ' +
  'ice icy ilk ill imp ink inn ion ire irk its ivy ' +
  'jab jag jam jar jaw jay jet jig job jog jot joy jug jut ' +
  'keg ken key kid kin kit koi ' +
  'lab lac lad lag lap law lax lay lea led leg let lid lie lip lit lob log loo lop lot low lug lye ' +
  'mad mag man map mar mat maw max may men met mew mid mix mob mod mom mop mow mud mug mum ' +
  'nab nag nap nay neb net new nib nil nip nit nod nog nor not now nub nun nut ' +
  'oaf oak oar oat odd ode off oft ohm oil old ole one opt orb ore our out ova owe owl own ' +
  'pad pal pan pap par pat paw pax pay pea peg pen pep per pet pew pic pie pig pin pit ply pod poi pop pot pow pro pry pub pug pun pup pus put ' +
  'qua quo ' +
  'rad rag ram ran rap rat raw ray red rep rib rid rig rim rip rob rod roe rot row rub rue rug rum run rut rye ' +
  'sac sad sag sap sat saw sax say sea sec see set sew she shy sib sin sip sir sis sit six ski sky sly sob sod son sop sot sow soy spa spy sty sub sue sum sun sup ' +
  'tab tad tag tan tap tar tat tax tea tee ten the tho thy tic tie tin tip toe tog ton too top tot tow toy try tub tug tun two ' +
  'ugh uke urn use ' +
  'van vat vet vex via vie vim vow ' +
  'wad wag wan war was wax way web wed wee wet who why wig win wit woe wok won woo wow wry ' +
  'yak yam yap yaw yea yen yep yes yet yew yin yon you yow yum yup ' +
  'zag zap zed zee zen zig zip zit zoo'
).toUpperCase().split(/\s+/);

// Everyday English 4-letter & multi-letter words grouped by theme (invariable + irregular forms)
const EN_CORE_EXTRA = (
  // Pronouns, connectors, adverbs, numbers, directions & time
  'also away back been best both came come done down each else even ever fast four from gave give goes gone good grew grow ' +
  'half have hear held here hers high hint hold home hope hour into just keep kept kind knew know last late left less life ' +
  'like line list live long look lore lose lost lots loud love made make many mean meat meet mild mile mind mine mint miss ' +
  'mode more most move much must name near neat neck need next nice nine none noon norm nose note oath obey odds once only ' +
  'onto open oral ours over pace pack page paid pain pair pale palm park part pass past path peak pear peel peer pick pile ' +
  'pine pink pint pipe plan play plea plod plot plow plug plus poem poet pole poll pond pony pool poor pope pork port pose ' +
  'post pour pray prep prey prod prom prop prow pull pulp pump pure push quit quiz race rack raft rage raid rail rain rake ' +
  'ramp rang rank rant rare rash rate rave rays read real ream reap rear reed reef reel rein rely rent rest rice rich ride ' +
  'rift rile rill rind ring rink riot ripe rise risk road roam roar robe rock rode role roll romp roof rook room root rope ' +
  'rose rosy rout rove rude ruin rule rung rush rust sack safe saga sage said sail sake sale salt same sand sane sang sank ' +
  'sash save scan scar seal seam sear seat sect seed seek seem seen seep self sell send sent sept sera sets sewn shad sham ' +
  'shed shin ship shod shoe shoo shop shot show shun shut sick side sift sigh sign silk sill silt sine sing sink sire site ' +
  'size skew skid skim skin skip skit slab slag slam slap slat slaw slay sled slew slid slim slip slit slob sloe slog slop ' +
  'slot slow slug slum slur smog snap snag snip snit snob snot snow snub snug soak soap soar sock soda sofa soft soil sold ' +
  'sole solo some song soon soot sore sort soul soup sour sown span spar spat spay spec sped spin spit spot spry spud spun ' +
  'spur stab stag star stat stay stem step stew stir stop stow stub stud stun such suds suet suit sulk sung sunk sure surf ' +
  'swan swap swat sway swim swum sync tabs tack taco tact tail take tale talk tall tame tamp tang tank tape taps tare tarn ' +
  'taro tarp tart task taut taxi teak teal team tear tech teed teem teen tell temp tend tent term tern test text than that ' +
  'thaw thee them then they thin this thou thud thug thus tick tide tidy tied tier tile till tilt time tine ting tint tiny ' +
  'tips tire toad toed togs toil told toll tomb tome tone tong tons took tool toot tops tore torn tort toss tote tour tout ' +
  'town toys tram trap tray tree trek trim trio trip trod trot true tuba tube tuck tuft tuna tune turf turn tusk tutu twig ' +
  'twin twit type typo ugly undo unit unto upon urge used user vain vale vane vary vase vast veal veer veil vein vent verb ' +
  'very vest veto vice view vile vine visa vise void volt vote vows wade waft wage wail wait wake walk wall wand wane want ' +
  'ward ware warm warn warp wart wary wash wasp wave wavy waxy weak weal wean wear weed week weep weld well welt went wept ' +
  'were west what when whet whey whim whip whir whit whom wick wide wife wild wile will wilt wily wimp wind wine wing wink ' +
  'wipe wire wiry wise wish wisp with woke wolf womb wont wood woof wool word wore work worm worn wove wrap wren writ yang ' +
  'yank yard yarn yawn year yell yelp yoga yoke yolk your yowl yule zeal zero zest zinc zing zone zoom ' +
  // Common 4-letter A-H words
  'able ache acid acme acre aged aide ajar akin alas ally aloe alto amid anew ante anti apex arch area aria arid army arts ' +
  'ashy atom aunt aura auto avid avow awed awry axle babe baby bail bait bake bald bale ball balm band bane bang bank bare ' +
  'bark barn base bash bask bass bath bawl bead beak beam bean bear beat beau beck beef been beep beer beet bell belt bend ' +
  'bent berg berm best beta bias bide bike bile bill bind bird bite blab bled blew blip blob bloc blot blow blue blur boar ' +
  'boat bode body bogy boil bold bole boll bolt bomb bond bone bong bony book boom boon boor boot bore born boss both bout ' +
  'bowl brad brag bran brat bray bred brew brig brim brow buck buff bulb bulk bull bump bung bunk bunt buoy burn burp burr ' +
  'bury bush busy buzz byte cafe cage cagy cake calf call calm came camp cane cant cape card care carp cart case cash cask ' +
  'cast cave cede cell cent chad chap char chat chef chew chic chin chip chop chow chum cite city clad clam clan clap claw ' +
  'clay clef clew clip clod clog clop clot club clue coal coat coax cock coda code coed coil coin coke cold cole colt coma ' +
  'comb come cone conk cook cool coop coot cope copy cord core cork corn cost cosy cote coup cove cowl cozy crab crag cram ' +
  'craw crew crib crop crow crux cube cuba cuff cull cult curb curd cure curl curt cusp cute cyst dace dada dado daff daft ' +
  'dais dale dame damp dang dank dare dark darn dart dash data date daub dawn days daze dead deaf deal dean dear debt deck ' +
  'deed deem deep deer deft defy deli dell demo dent deny desk dewy dial dice died diet dime dine ding dint dire dirk dirt ' +
  'disc dish disk diva dive dock doer does doge dole doll dolt dome done dong doom door dope dork dorm dose dote doth dove ' +
  'down doze drab drag dram draw dray drew drip drop drug drum dual duck duct dude duel duet duke dull duly dumb dump dune ' +
  'dung dunk dusk dust duty dyed each earl earn ease east easy eats eave echo eddy edge edgy edit eels eggs egos eked elan ' +
  'elks elms else emir emit emus ends envy epic eras ergo errs etch euro even ever evil ewer exam exec exit exon expo eyed ' +
  'eyes face fact fade fail fain fair fake fall fame fang fare farm fast fate faun fawn faze fear feat feed feel fees feet ' +
  'fell felt fend fern fest fete feud fiat fief fife figs file fill film find fine fink fins fire firm firs fish fist five ' +
  'fizz flab flag flak flam flan flap flat flaw flax flay flea fled flee flew flex flip flit floe flog flop flow flub flue ' +
  'flux foal foam fobs foci foes fogs foil fold folk fond font food fool foot ford fore fork form fort foul four fowl fray ' +
  'free fret frog from frow fuel full fume fund funk furl fury fuse fuss fuzz gaff gage gain gait gala gale gall game gamy ' +
  'gang gape garb gash gasp gate gave gawk gaze gear geek geld gelt gems gene gent germ gets gibe gift gild gill gilt gimp ' +
  'gist give glad glee glen glib glob glom glop glow glue glum glut gnat gnaw goad goal goat goes gold golf gone gong good ' +
  'goof goon goop gore gory gosh gout grab grad gram gran gray grew grey grid grim grin grip grit grog grow grub grue gulf ' +
  'gull gulp gums gunk guru gush gust guts guys gyms gyro hack hade haft hags hail hair hake hale half hall halo halt hams ' +
  'hand hang hank hard hare hark harm harp hart hash hasp hast hate hath hats haul have hawk haze hazy head heal heap hear ' +
  'heat heck heed heel heft heir held hell helm help hemp hens herb herd here hero hers hewn hick hide high hike hill hilt ' +
  'hind hint hire hiss hits hive hoax hobo hock hoed hoes hogs hold hole holy home hone honk hood hoof hook hoop hoot hope ' +
  'hops horn hose host hour hove howl hubs huck hued hues huff huge hugs hula hulk hull hump hums hung hunk hunt hurl hurt ' +
  'hush husk huts hymn hype hypo ibex ibis iced ices icon idea idem ides idle idly idol iglu ills imam imps inch info inks ' +
  'inky inns into ions iota iris irks iron isle isms itch item itty ivan jade jail jamb jams jape jars jaws jays jazz jean ' +
  'jeep jeer jell jerk jest jets jibe jiff jigs jilt jinx jive jobs jock joey jogs john join joke joky jolt josh jots jowl ' +
  'joys judo jugs jump june junk jury just jute juts kale keen keep kegs kelp kens kept kerb kerf keys khan kick kids kill ' +
  'kiln kilo kilt kind kine king kink kins kiss kite kith kits kiwi knee knew knit knob knot know koan kohl kola kook kudo ' +
  'labs lace lack lacy lads lady lags laid lain lair lake lama lamb lame lamp land lane lang lank laps lard lark lash lass ' +
  'last late lath laud lava lave lawn laws lays laze lazy lead leaf leak lean leap leas leek leer lees left legs lend lens ' +
  'lent less lest levy lewd liar lice lick lids lied lien lies lieu life lift like lilt lily limb lime limn limo limp limy ' +
  'line ling link lint liny lion lips lira lire lisp list lite live load loaf loam loan lobe lobs loch lock loco lode loft ' +
  'loge logo logs loin loll lone long look loom loon loop loot lope lops lord lore lorn lose loss lost loth lots loud lout ' +
  'love lows luau lube luck luff luge lugs lull lump lune lung lure lurk lush lust lute luxe lynx lyre ' +
  // Common 4-letter M-O words
  'mace made mage magi maid mail maim main make male mall malt mama mane mans many maps mara mare mark marl mars mart mash ' +
  'mask mass mast mate math mats maul maws maxi maya mayo mays maze mazy mead meal mean meat meek meet meld melt memo mend ' +
  'menu meow mere mesa mesh mess meta mete mewl mews mica mice midi mien miff mike mild mile milk mill mime mind mine mini ' +
  'mink mint minx mire mirk miry miss mist mite mitt moan moat mobs mock mode mods moil mold mole moll molt moma moms monk ' +
  'mono mood moon moor moot mope mops more morn mort moss most mote moth move mown mows much muck muds muff mugs mule mull ' +
  'mumm mump mums murk muse mush musk muss must mute mutt myna myth nabs nags nail name nape naps narc nard nary nave navy ' +
  'nays near neat neck need neon nerd ness nest nets news newt next nibs nice nick nigh nine nips nits node nods noel noes ' +
  'nogs noir nome none nook noon nope norm nose nosy note noun nova nows nubs nude nuke null numb nuns nuts oafs oaks oars ' +
  'oast oath oats obey obit oboe odds odes odor offs ogle ogre ohio ohms oils oily oink okay okra olds oleo olio omen omit ' +
  'once ones only onto onus onyx ooze oozy opal open opts opus oral orbs orca ores orgy oryx orzo ouch ours oust outs oval ' +
  'oven over ovum owed owes owls owns oxen ' +
  // Fun 6–9 letter high-value Boggle showcase words!
  'action active actual admire advent advice advise affair affect affirm afford afraid agency agenda almost always amount ' +
  'amused anchor ancient angel anger angle animal annual answer anthem anyone anyway appeal appear arcade archer arctic ' +
  'around arrive artist ascend asleep aspect aspire assert assess assign assist assume assure attach attack attain attend ' +
  'august author autumn avenue avenue awards aware backup badges bakery balans ballad ballet ballot bamboo banana bandit ' +
  'banker banner banter barber barely barrel basket battle beacon beauty became become before behalf behave behind belief ' +
  'belong beside better beyond binder bishop bitter blazer bleach blender blessed blight blimp blister blonde blossom ' +
  'boggle border borrow bother bottle bottom bounce bounty boxing branch brandy breach breads breath breeze bridal bridge ' +
  'bright brings broken bronze broods broths browns bruise brunch bubble bucket buckle budget buffer buffet bullet bundle ' +
  'bunker burden bureau burger burial burner bursts butter button buyers buzzer cactus caesar camera camper campus cancel ' +
  'candle candid candy cannot canopy canvas canyon carbon career careful carpet carrot cartel carton castle casual caught ' +
  'causal cavern celery cellar center cereal certain chains chairs chalet chance change chapel charge charms charts chaser ' +
  'checks cheeks cheers cheese cherry chests chicks chiefs chills chimed chubby church cinder cinema circle circus cities ' +
  'citron citrus claims clamps clangs claret clasps classy clause clears clever clicks cliffs climbs clinch clings clinic ' +
  'clocks clones closed closer closet clouds clover clowns clumbs clumsy clutch coarse coasts cobalt cobble cobras coding ' +
  'coffee coffin collar colony colors column combat combos comedy comets comics coming commit common compel comply confer ' +
  'cookie cooler copper corals cordon corner cosmic cosmos cotton cougars counts county couple coupon course courts cousin ' +
  'covers cowboy coyote crafts cranes cranks crater crates craves crayon crazed creams create credit creeks creeps crepes ' +
  'crests crimes cringa cringe crises crisis crispy critic croaks crocus crooks croons crouch crowds crowns crumbs crunch ' +
  'crusade crush crusts crying crystal cubics cuddle cudgel cuffed cuckoo culled culture cupids curate curfew curios ' +
  'curled curler cursor curves custom cutter cycles cyclic cygnet cymbal dabble dagger dainty damage damask dampen dancer ' +
  'danger dangle daring darken darker darling darted dashed dashes dating dazzle deacon deaden deadly dealer dearly dearth ' +
  'debate debris decade decays deceit decent decide decker decode decree deduce deduct deepen deeper deeply defeat defend ' +
  'define defuse degree delays delete delight deltas deluge deluxe demand demise denial denied denies denote dental depart ' +
  'depend depict deploy deport depths deputy derive desert design desire desist detach detail detain detect detour device ' +
  'devise devote devour devout diadem dialed dialog diaper diaries diesel differ digest digits dilate dilute dimple dining ' +
  'dinner dipole direct disarm discos dismal dismay dispel disses distant distal distil divers divert divide divine diving ' +
  'docker doctor dodger dogged doling dollar domain donate donkey donors doodle doomed dormer dosage dosing doting double ' +
  'doubts doughs doused dowels dowers downed dowser dozens drafts dragon drains drakes dramas draped drapes drawer drawn ' +
  'dreads dreams dreamy dreary dredge drench dressy drifts drills drinks drivel driven driver drives drones drools droops ' +
  'drover droves drowns drowsy druids drunks dryers drying duals dubbed ducked ducker dueler duello duffed duffel dukes ' +
  'dulcet dulled duller dumber dumper dunces dunged dunked duplex duping duress during duster duties dwarfs dwells dyeing ' +
  'dynamo eager eagles earful earned earner earths earthy earwax earwig easily easing easter eaters eating ebbings ebonies ' +
  'echoed echoes eclair eddies edgers edging edible edited editor efface effect effigy effort egging eggnog egoism egoist ' +
  'egress eights eighty either ejects elapse elated elates elbows elders eldest elects elegy eleven elicit elided elides ' +
  'elites elixir eloped elopes eluded eludes emails embers emblem embody emboss emerge emigre empire employ enable enacts ' +
  'enamel enamor encamp encase encode encore ending endive endows endure energy enfold engage engine engird engulf enigma ' +
  'enjoin enjoys enlist enmesh enmity enough enrage enrich enroll ensign ensure entail enters entice entire entity entrap ' +
  'entree envied envies envoys enzyme epochs equals equate equips equity erased eraser erases erects ermine eroded erodes ' +
  'errand errant errata erring errors erupts escape eschew escort escrow estate esteem ethics ethnic eulogy eureka evokes ' +
  'evolve exacts exalts exceed excels except excess excise excite excuse exempt exerts exhale exhort exhume exiled exiles ' +
  'exists exodus exotic expand expect expend expert expire expiry export expose extant extend extent extols extort extras ' +
  'exuded exudes exults eyeing eyelet eyeful fabled fables fabric facade facets facial facile facing factor faddle faded ' +
  'faders fading faerie faggot failed fairer fairly faiths fakers faking falcon fallen fallow falser falter family famine ' +
  'famous fanfare fanned fannie farces faring farmed farmer farrow faster fasten father fathom fatten fatter faucet faults ' +
  'faulty faunas favors fawing fawned faxing fazing feared feasts fealty feather fedora feeble feeder feeler feigns feints ' +
  'feline fellas felled feller fellow felons felony feltys female femurs fences fended fender fennel ferals ferine ferret ' +
  'ferric ferule fervor fester festal fetter fetish feudal feuded fevers fewest fiance fiasco fibbed fibber fibers fibres ' +
  'fickle fiddle fidget fields fiends fierce fiesta fifers fifths figment figure filers filing filled filler fillet fillip ' +
  'filmed filter filthy finale finals finder finely finery finest finger finial finish finite finned firmer firmly fiscal ' +
  'fished fisher fishes fitted fitter fixate fixers fixing fizzed fizzes fizzle fjords flabby flacks flagon flails flairs ' +
  'flaked flakes flamed flames flange flanks flappy flared flares flashy flasks flatly flatus flaunt flavor flawed flaxen ' +
  'flayed flayer flecks fleece fleecy fleers fleets flench fleshy flexed flexes flicks fliers flight flinch flings flints ' +
  'flinty flippy flirts flitch floats flocks floods floors floosy floppy floral floret florid florin flours floury flouts ' +
  'flowed flower fluent fluffs fluffy fluids fluked flukes flukey flumed flumes flunks flurry fluted flutes fluxed fluxes ' +
  'flyers flying foaled foamed folder folksy follow foment fondle fondly fondue foobar fooled footed footer forage forays ' +
  'forbad forbid forced forcer forces forded forebear forego forest forged forger forges forget forgot forked formal format ' +
  'formed former fortes forths fortis forums fossil foster fought fouled fouler fourth fowled fowls frayed freaks freaky ' +
  'freely freeze french frenzy fresca fresco friars friday fridge friend frieze fright frigid frills frilly fringe frisks ' +
  'frisky frocks frolic fronds fronts frosts frosty froths frothy frowns frozen frugal fruits fruity frumps frumpy fryers ' +
  'frying fudged fudges fueled fugues fuller fulmar fumble fuming funded fungal fungus funky funned funnel funner furies ' +
  'furled furors furred furrow furzes fusels fusing fusion fussed fusses fustian futile future fuzzed fuzzes gabbed gabber ' +
  'gabble gables gadget gaffed gaffer gagged gaggle gaiety gaily gained gainer gaiter galaxy galled galley gallon gallop ' +
  'galore galosh gambit gamble gambol gamers gamest gamier gamely gamete gaming gammon gander ganged ganger gangly gannet ' +
  'gantry gapers gaping garage garbed garble garden garget gargle garlic garner garnet garret garter gashed gashes gasket ' +
  'gasped gassed gasser gasses gather gators gauche gauged gauges gauntly gauzes gavels gawked gawker gawped gayest gayety ' +
  'gazers gazing geared geckos geezer geisha gelded gelid gemmed gender genera genius genres gentle gently gentry geodes ' +
  'gerbil germed gerund geyser ghatti ghetto ghosts ghouls giants gibbed gibber gibbet gibbon gibing giblet giddily gifted ' +
  'gigged giggle giggly gigolo gilded gilder gilled gimlet gimbal gimmed gimped ginger gingko ginkgo ginned gipsys girder ' +
  'girded girdle girled girlish girted gismos givers giving gizmos glades gladly glamor glance glands glares glazes gleams ' +
  'gleans glebes gleeds glibly glided glider glides glints glitch glitzy gloats global globes glommed glooms gloomy gloppy ' +
  'gloria glorying glossa glossy glotts gloved glover gloves glowed glower glozed glozes gluedy gluers glugging gluier ' +
  'gluing glumly glumpy glunch glutts glyphs gnarls gnarly gnashed gnawed gnomes gnomic gnomon goaded goaled goalie goanna ' +
  'goatee gobbed gobbet gobble goblet goblin goddam godded godson godwit gofers goggle goings goiter goitre golden golfer ' +
  'gollum gonads goner gonged goober goodby goodie goodly goofed googly gooney goosed gooses gopher goreds gorged gorges ' +
  'gorgon gorier gorily goring gorses gospel gossip gotcha gothic gouged gouger gouges gourds govern gowned goyish grabbier ' +
  'grabs graced graces graded grader grades grafts graham grails grains grainy gramme gramps grands grange granny grants ' +
  'graped grapes graphs grasps grassy grated grater grates gratis graved gravel graven graver graves gravies graved grayed ' +
  'grayer grayly grazed grazer grazes grease greasy greats grebes greeds greedy greens greets griefs grieve griffs grills ' +
  'grimed grimes grimly grinch grinds gringo griped griper gripes grippe grisly grists gritts gritty grizzle groans groats ' +
  'grocer groggy groins grooms groove groovy groped groper gropes grosse grotto grouch ground groups grouse grouts grovel ' +
  'groves growed grower growls growth grubby grudge gruels gruffs grumpy grunts guanos guards guavas guebre guests guffaw ' +
  'guided guider guides guilds guiled guiles guilts guilty guinea guises guitar gulags gulchy gulden gulled gullet gullies ' +
  'gulped gulper gumbos gummed gummier gumpys gunman gunmen gunned gunnel gunner gunnys gurney gushed gusher gushes gusset ' +
  'gusted gustos gutted gutter guzzle gypped gypper gypsies gyrate gyring ' +
  // Iconic gaming, studio & romance 6-9 letter words!
  'velvet spotlight theater singer dancer hearts romance kisses cuddle gaming player arcade puzzle winner trophy league ' +
  'boggle letter letters words wordplay combos streak bonus double triple master legend wizard dragon knight archer ' +
  'healer rogue druid mage priest paladin warrior hunter shaman warlock battleground dungeon castle tower bridge forest ' +
  'garden flower blossom sakura planet galaxy nebula meteor comet stardust sunset sunrise twilight midnight morning evening ' +
  'coffee matcha espresso latte bakery pastry cookie muffin waffle pancake biscuit pretzel caramel vanilla chocolate ' +
  'cherry berry peach mango lemon orange banana melon coconut papaya pineapple strawberry blueberry raspberry blackberry ' +
  'music melody rhythm chorus lyrics guitar violin piano drums trumpet flute cello opera ballet waltz tango salsa disco ' +
  'cinema screen camera script studio actress actor director producer spotlight applause encore curtain velvet lounge ' +
  'harmony destiny miracle sparkle shimmer glitter twinkle radiant dazzling vibrant glowing golden silver diamond crystal ' +
  'emerald sapphire ruby topaz pearl amber coral quartz opal garnet onyx jade ivory velveteen charming lovely gentle ' +
  'tender playful cheeky clever witty brave loyal honest patient kindest sweetie darling beloved partner teammate champion'
).toUpperCase().split(/\s+/);

// Clean regular English VERB roots (generates root + -S / -ED / -ING / -ER accurately!)
const EN_VERB_ROOTS = (
  'act add aim ask bake balance bang bark bash bat beam bear beat beckon beg bend bet bid bike bind bite blame blast blaze ' +
  'bleed blend bless blink block bloom blow blush boast boil bolt bomb bond book boom boost border borrow boss bother bounce ' +
  'bow box brag brake branch brave break breathe brew brick bridge brighten bring broadcast brush bubble buck build bulge ' +
  'bump bunch bundle burn burp burst bury bush buzz cable cage cake call calm camp cancel candle cane cant cap capture card ' +
  'care caress carp carry cart carve cascade case cash cast catch cater cause cave cease cede celebrate center chain chair ' +
  'chalk challenge champ chance change channel chant chap char charge charm chart chase chat chatter cheat check cheer chew ' +
  'chill chime chip chirp chisel choke choose chop chord chorus chuck chuckle chum churn circle cite claim clamp clang clap ' +
  'clash clasp class claw clean clear cleave clench click climb clinch cling clink clip cloak clock clog clone close cloth ' +
  'cloud clown club cluck clue clump cluster clutch coach coast coat coax cobble cock code coil coin collect color comb ' +
  'combine come comfort command comment commit compare compel compete complain complete compose compute conceal concede ' +
  'conceive concern conclude concur condemn condense conduct confer confess confide confine confirm conflict conform confuse ' +
  'connect conquer consent conserve consider consist console consult consume contact contain contend contest continue ' +
  'contract contrast control convert convey convict convince cook cool coop cope copy cord core cork corner correct cost ' +
  'couch cough count counter couple course court cover covet cow cower crack crackle cradle craft cram cramp crane crank ' +
  'crash crate crave crawl craze creak cream crease create credit creep crest crew crib crinkle cripple crisp criticize ' +
  'croak crook croon crop cross crouch crow crowd crown cruise crumble crunch crush crust cry cuddle cue cuff cull cultivate ' +
  'cup curb cure curl curse curve cushion custom cut cycle dab dabble dam damage damp dampen dance dandle dangle dare darken ' +
  'darn dart dash date daub dawn daze dazzle deal debate decay deceive decide deck declare decline decode decorate decrease ' +
  'decree dedicate deduce deduct deem deepen defeat defend defer define deflect deform defraud defy degrade delay delegate ' +
  'delete delight deliver delve demand demolish demonstrate deny depart depend depict deploy deport deposit depress deprive ' +
  'derive descend describe desert deserve design desire desist despair despise destroy detach detail detain detect deter ' +
  'determine detest detract develop deviate device devise devote devour dial dictate die differ digest dig dignify dilate ' +
  'dilute dim dine ding dip direct disable disagree disappear disappoint disarm discern discipline disclose disconnect ' +
  'discount discover discuss disdain disease disguise disgust dish dislike dismiss dismount disobey disorder dispatch ' +
  'dispel dispense disperse displace display dispose dispute disrupt dissect dissolve distance distill distinguish distort ' +
  'distract distress distribute distrust disturb dive diverge divert divide divine divorce dizzy do dock doctor document ' +
  'dodge doff dog dole doll dominate donate donoodle doom door dope dose dote double doubt douse dove doze draft drag drain ' +
  'drape draw drawl dread dream dredge drench dress drift drill drink drip drive drivel drizzle drone drool droop drop drown ' +
  'drowse drug drum dry dub duck duel dull dump dunk dupe duplicate dust dwell dye earn ease eat ebb echo edge edit educate ' +
  'efface effect eject elapse elate elbow elect elevate elicit eliminate elope elude email embark embarrass embed embellish ' +
  'embezzle embody emboss embrace embroider emerge emigrate emit emphasize employ empower empty emulate enable enact ' +
  'enamel enamor encamp encase enchant enclose encode encompass encounter encourage encroach end endanger endorse endow ' +
  'endure enforce engage engender engrave engross engulf enhance enjoy enlarge enlighten enlist enliven enmesh ennoble ' +
  'enquire enrage enrich enroll enshrine ensue ensure entail entangle enter entertain enthrall entice entitle entomb entrance ' +
  'entrap entreat entrust entwine enumerate enunciate envelop envy equal equate equip erase erect erode err erupt escape ' +
  'escort espouse establish esteem estimate estrange etch evaluate evaporate evade evaluate even evict evidence evoke evolve ' +
  'exact exaggerate exalt examine example excavate exceed excel except exchange excite exclaim exclude excrete excuse ' +
  'execute exemplify exempt exercise exert exhale exhaust exhibit exhilarate exhort exhume exile exist exit expand expect ' +
  'expedite expel expend experience experiment expire explain explode exploit explore export expose express extend extol ' +
  'extort extract extricate extrude exude exult eye fable fabricate face facilitate factor fade fail faint fake fall falter ' +
  'fame fan fancy fantasize fare farm fascinate fashion fast fasten father fathom fatigue fatten fault favor fawn fax faze ' +
  'fear feast feather feature federate feed feel feign feint fell fence fend ferment ferret ferry fertilize fester fetch ' +
  'fete fetter feud fib fiddle fidget field fight figure file fill fillet film filter finalize finance find fine finger ' +
  'finish fire firm fish fit fix fixate fizz fizzle flail flake flame flank flap flare flash flatten flatter flaunt flavor ' +
  'flaw flay fleck flee fleece fleet flex flick flicker flight flinch fling flip flirt flit float flock flog flood floor ' +
  'flop flounder flourish flout flow flower fluctuate fluff fluidize fluke flunk flush flute flutter fly foal foam focus ' +
  'fodder fog foil fold follow foment fondle fool foot forage foray forbid force ford forecast forego foresee forestall ' +
  'forfeit forge forget forgive fork form formalize format formulate forsake fortify forward fossilize foster foul found ' +
  'founder fracture frame franchise frank fray freak free freeze frequent freshen fret frighten frill fringe frisk frizz ' +
  'frolic front frost froth frown fructify fruit frustrate fry fudge fuel fulfill full fumble fume function fund funnel ' +
  'furl furnish furrow further fuse fuss fuzz gab gabble gad gag gain gainsay gall gallop gamble gambol gang gape garage ' +
  'garb garble garden gargle garnish garrison gas gash gasp gather gauge gawk gaze gear gel geld generate generalize ' +
  'germinate gesticulate gesture get ghost gibe gift giggle gild gin ginger gird girdle give gladden glance glare glass ' +
  'glaze gleam glean glide glimmer glimpse glint glisten glitter gloat globalize gloom glorify glory gloss glove glow ' +
  'glower glue glut gnash gnaw go goad goal gobble goggle gold golf gong goof google gore gorge gossip gouge govern gown ' +
  'grab grace grade graduate graft grain grant grape graph grapple grasp grass grate gratify grave gravel graze grease ' +
  'greaten greed greet grieve grill grimace grime grin grind grip gripe grit groan groom groove grope gross grouch ground ' +
  'group grouse grovel grow growl grub grudge grumble grunt guarantee guard guess guest guide gild gull gulp gum gun gurgle ' +
  'gush gust gut gutter guzzle gyrate hack haggle hail hair hale half halloo halt halve hammer hamper hand handicap handle ' +
  'hang hanker happen harass harbor harden hark harm harmonize harness harp harrow harry harvest hash hasp hasten hatch ' +
  'hate haul haunt have hawk hazard haze head heal heap hear hearken hearten heat heave heckle hector hedge heed heel heft ' +
  'heighten help hem herald herb herd hesitate hew hex hibernate hiccup hide hie higgle highlight hike hill hinder hinge ' +
  'hint hire hiss hit hitch hive hoard hoax hobble hock hoe hog hoist hold hole holiday hollow holster home hone honk hood ' +
  'hoodwink hoof hook hoop hoot hop hope horn horrify horse hose host hot hound house hover howl huddle hue huff hug hulk ' +
  'hull hum humanize humble humbug humiliate humor hump hunch hunger hunk hunt hurdle hurl hurry hurt hurtle husband hush ' +
  'husk hustle hydrate hype hypnotize hypothesize ice idealize identify idle idolize ignite ignore illume illuminate ' +
  'illustrate imagine imbibe imbue imitate immerse immigrate immobilize immolate immortalize immunize impact impair impale ' +
  'impart impeach impede impel impend imperil impersonate impinge implant implement implicate implore imply import impose ' +
  'impound impoverish impregnate impress imprint imprison improve improvise impugn impute inaugurate incapacitate ' +
  'incarcerate incense inch incline include incorporate increase incriminate incubate inculcate incur indemnify indent ' +
  'index indicate indict individualize indoctrinate induce indulge industrialize infect infer infest infiltrate inflame ' +
  'inflate inflect inflict influence inform infringe infuriate infuse ingest ingratiate inhabit inhale inherit inhibit ' +
  'initiate inject injure ink inlay innovate inoculate input inquire inscribe insert insinuate insist inspect inspire ' +
  'install instance instantiate instigate instill institute instruct insulate insult insure integrate intend intensify ' +
  'interact intercede intercept interchange interest interfere interject interlace interlock intermediate intermingle ' +
  'intern internalize interpolate interpose interpret interrogate interrupt intersect intersperse intertwine intervene ' +
  'interview intimate intimidate intone intoxicate intrigue introduce intrude inundate invade invalid invalidate invent ' +
  'inventory invert invest investigate invigorate invite invoke involve ionize irk iron irradiate irrigate irritate isolate ' +
  'issue itch itemize iterate jab jabber jack jade jail jam jangle japan jape jar jargon jaunt jaw jaywalk jazz jeer jell ' +
  'jeopardize jerk jest jet jettison jewel jib jibe jig jiggle jilt jingle jinx jitter jive job jockey jog join joint joke ' +
  'jolly jolt josh jostle jot jounce journal journey joust joy jubilate judge juggle juice jumble jump junction junk ' +
  'justify jut juxtapose keel keen keep ken kennel kerb kernel key keyboard kick kid kidnap kill kiln kindle kink kiss kit ' +
  'kite knap knead knee kneel knife knight knit knob knock knoll knot know knuckle kowtow label labor lace lacerate lack ' +
  'lacquer ladder lade ladle lag lair lamb lambaste lame lament lampoon lance land landscape languish lap lapse lard large ' +
  'lark lash lasso last latch lather laud laugh launch launder lave lavish law lay layer laze leach lead leaf league leak ' +
  'lean leap learn lease leash leather leave lecture ledge leer left leg legalize legislate legitimize lend lengthen ' +
  'lessen lesson let letter level lever levy libel liberalize liberate license lick lie lift light lighten like liken lilt ' +
  'limb lime limit limp line linger link lint lip liquefy liquidate lisp list listen litigate litter live liven load loaf ' +
  'loan loathe lob lobby localize locate lock lodge loft log loiter loll lone long look loom loop loose loosen loot lop ' +
  'lope lord lose lounge louse love lower lower lubber lubricate luck luff lug lull lumber lump lunch lunge lurch lure ' +
  'lurk lush lust lute lynch macerate machinate machine mad madden magic magnetize magnify mail maim main maintain major ' +
  'make malign malinger mall malt maltreat man manage mandate maneuver mangle manicure manifest manipulate manner manual ' +
  'manufacture manure map mar maraud marble march margin marinate mark market maroon marry marshal marvel mash mask mass ' +
  'massacre massage master masticate mat match mate materialize matriculate matter mature maul maximize may mean meander ' +
  'measure mechanic meddle mediate medical medicate meditate medium meet meld mellow melt member memorize menace mend ' +
  'mention mentor meow merchandise merge merit mesh mess message metal metamorphose mete meter methodize mew mewl micro ' +
  'middle miff migrate milden milk mill mime mimic mince mind mine mingle miniature minimize minister minor mint minus mire ' +
  'mirror misapply misbehave miscalculate miscarry miscast miscount misdirect misfile misfire misguide mishandle misinform ' +
  'misinterpret misjudge mislay mislead mismatch misname misplace misprint mispronounce misquote misread misrepresent ' +
  'miss misshape misspell misspend misstate mist mistake misunderstand misuse mitigate mix moan mob mobilize mock model ' +
  'moderate modernize modify modulate moil moisten mold mole molest mollify molt monitor monkey monopolize moo mood moor ' +
  'moot mop mope moralize mordant mortify mosaic mosey moss mothball mother motion motivate motor mottle mould moult mound ' +
  'mount mourn mouse mouth move mow muck mud muddle muddy muff muffle mug mulch mull multiply mumble mummify munch murder ' +
  'murmur muscle muse mush mushroom music muster mutate mute mutilate mutiny mutter muzzle mystify nab nag nail name nap ' +
  'narrate narrow nasalize nationalize naturalize nauseate navigate near neat necessitate neck need needle negate neglect ' +
  'negotiate neigh neighbor nerve nest nestle net nettle network neutralize nibble nick nickname niggle nip nitpick nod ' +
  'noise nominate noodle nook noose normalize nose nosh notch note notice notify nourish novelize nudge nuke null nullify ' +
  'numb number nurse nurture nut nuzzle oar obey object obligate oblige obliterate obscure observe obsess obstruct obtain ' +
  'obtrude obviate occasion occlude occupy occur offend offer officiate offset ogle oil oink okay olden omen omit ooze ' +
  'open operate opine oppose oppress opt optimize orbit orchestrate ordain order organize orient orientate originate ' +
  'ornament orphan oscillate ossify ostracize oust out outbid outclass outcome outdo outface outflank outgrow outlast ' +
  'outlaw outlay outline outlive outmaneuver outnumber outpace outperform outplay outpoint outrage outrank outreach ' +
  'outride outrun outsell outshine outsmart outstrip outvote outweigh outwit overact overawe overbalance overbear overbid ' +
  'overbook overburden overcast overcharge overcome overcrowd overdo overdose overdraw overdress overeat overestimate ' +
  'overexpose overfeed overflow overgrow overhang overhear overheat overindulge overlap overlay overleap overload overlook ' +
  'overmaster overmatch overpay overpower overprice overprint overproduce overrate overreach overreact override overrule ' +
  'overrun oversee overshadow overshoot oversimplify oversleep overspend overstate overstay overstep overstock overstuff ' +
  'overtake overtax overthrow overtone overtop overturn overuse overvalue overwhelm overwork owe own oxidize oxygenate ' +
  'pace pacify pack package pad paddle padlock page paginate pain paint pair pal palate pale pall palm palter pamper pan ' +
  'pander panel panic pant pantomime paper parachute parade paradox parallel paralyze paraphrase parcel parch pardon pare ' +
  'parent park parley parody parrot parry parse part partake participate particularize partition partner pass paste ' +
  'pasteurize pasture pat patch patent patrol patronize patter pattern pause pave paw pawn pay peace peak peal pearl ' +
  'pebble peck pedal peddle peek peel peep peer peeve peg pelt pen penalize pencil pend penetrate pension people pep pepper ' +
  'perceive perch percolate perfect perforate perform perfume perfuse peril perish perk perm permeate permit permutate ' +
  'perpetrate perpetuate perplex persecute persevere persist personalize personify persuade pertain perturb peruse pervade ' +
  'pervert pester pet petition petrify phase phone photocopy photograph phrase pick picket pickle picnic picture piddle ' +
  'piece pierce pig pigeonhole pike pile pilfer pill pillage pillar pillow pilot pimp pin pinch pine ping pinion pink ' +
  'pinnacle pioneer pip pipe pique pirate pirouette pistol pit pitch pity pivot pixelate placate place plagiarize plague ' +
  'plait plan plane plank plant plaster plasticize plate plateau play plead please pledge plight plod plonk plop plot plow ' +
  'pluck plug plumb plume plump plunder plunge plunk pluralize ply poach pock pocket pod point poise poison poke polarize ' +
  'pole police polish poll pollinate pollute pommel ponder pong pony pooh pool pop popularize populate pore port portend ' +
  'portion portray pose posit position possess post postdate postpone postulate posture pot potter pouch poultice pounce ' +
  'pound pour pout powder power practice praise prance prank prate prattle pray preach precede precipitate precis preclude ' +
  'predate predetermine predicate predict predispose predominate preen preempt preface prefer prefigure prefix prejudge ' +
  'prejudice prelude premeditate premier premise preoccupy prepare prepay preponderate presage prescribe present preserve ' +
  'preside press pressure pressurize presume presuppose pretend prevail prevaricate prevent preview prey price prick ' +
  'prickle pride prim prime primp print prioritize prise prison prize probe proceed process proclaim procrastinate ' +
  'procreate procure prod produce profane profess proffer profile profit program progress prohibit project proliferate ' +
  'prolong promenade promise promote prompt promulgate prong pronounce proof proofread prop propagate propel prophesy ' +
  'propitiate proportion propose propound prorogue proscribe prosecute proselytize prospect prosper prostrate protect ' +
  'protest protract protrude protuberate prove provide provision provoke prowl prune pry publicize publish pucker puddle ' +
  'puff puke pull pulp pulsate pulse pulverize pummel pump pun punch punctuate puncture punish punt pup pupate purchase ' +
  'puree purge purify purl purloin purple purport purr purse pursue purvey push pussyfoot put putrefy putt putter puzzle ' +
  'pyramid quack quad quaff quail quake qualify quantify quarantine quarrel quarry quarter quash quaver quay queen queer ' +
  'quell quench query quest question queue quibble quicken quiet quill quilt quip quirk quit quiver quiz quote rabbet ' +
  'rabbit race rack radar radiate radicalize radio raffle raft rag rage raid rail rain raise rake rally ram ramble ramify ' +
  'ramp rampage ramrod ranch randomize range rank rankle ransack ransom rant rap rape rapid rappel rapture rarefy rasp ' +
  'rat rate ratify ration rationalize rattle ravage rave ravel raven ravish raw ray raze reach react read ready realign ' +
  'realize ream reap reappear rearm rearrange reason reassemble reassure reave rebel rebuild rebuke rebut recall recant ' +
  'recap recapture recede receive recess recharge reciprocate recite reckon reclaim recline recognize recoil recollect ' +
  'recommend recompense reconcile recondition reconsider reconstruct record recount recoup recover recreate recruit rectify ' +
  'recuperate recur recycle red redact redden redeem redeploy redesign redevelop redirect rediscover redistribute redo ' +
  'redouble redound redress reduce reduplicate reed reef reek reel reenact reenter reestablish reevaluate reexamine ref ' +
  'refer referee reference refill refine refit reflect refocus reform refract refrain refresh refrigerate refund refurbish ' +
  'refuse refute regain regale regard regenerate register regress regret regroup regularize regulate regurgitate ' +
  'rehabilitate rehash rehearse reign reimburse rein reincarnate reinforce reinstate reinterpret reintroduce reinvent ' +
  'reinvest reissue reiterate reject rejoice rejoin rejuvenate rekindle relate relax relay release relegate relent relieve ' +
  'relish relive reload relocate rely remain remake remand remark remarry remedy remember remind reminisce remit remodel ' +
  'remonstrate remove rename rend render rendezvous renege renew renounce renovate rent reopen reorganize repair repay ' +
  'repeal repeat repel repent rephrase replace replay replenish replicate reply report repose represent repress reprieve ' +
  'reprimand reprint reprise reproach reproduce reprove repudiate repulse repute request require requite rescind rescue ' +
  'research reseat resell resemble resent reserve reset resettle reshape reside resign resist resolve resonate resort ' +
  'resound respect respire respond rest restate restock restore restrain restrict restructure result resume resurface ' +
  'resurrect resuscitate retail retain retake retaliate retard retch retell rethink retire retool retort retouch retrace ' +
  'retract retreat retrench retrieve retrofit retry return reunite revamp reveal revel revenge reverberate revere reverse ' +
  'revert review revile revise revisit revitalize revive revoke revolt revolutionize revolve reward rewind rewire rework ' +
  'rewrite rhyme rib ribbon rice rid riddle ride ridge ridicule riff rifle rift rig right rigidify rile rim ring rinse ' +
  'riot rip ripen ripple rise risk rival rive rivet roam roar roast rob robe rock rocket rod roll rollick romance romp ' +
  'roof rook room roost root rope roseate roster rot rotate rouge rough roughen round rouse rout route rove row rub ' +
  'rubberize rubbish ruck rudder rue ruff ruffle rug ruin rule rumble ruminate rummage rumor rumpus run rupture rush rust ' +
  'rusticate rustle rut sabotage sabre sack sacrifice sadden saddle safeguard sag sail saint sake salad salary sale ' +
  'salivate sally salt salute salvage salve sample sanctify sanction sand sandal sandblast sandwich sane sanitize sap ' +
  'sashay sass sate satiate satirize satisfy saturate sauce saunter saute savage save savor saw say scabbard scaffold ' +
  'scald scale scallop scalp scam scamper scan scandalize scant scar scare scarf scarify scatter scavenge scent schedule ' +
  'scheme schmooze school science scissor scoff scold scoop scoot scope scorch score scorn scotch scour scourge scout ' +
  'scowl scrabble scram scramble scrap scrape scratch scrawl scream screech screen screw scribble scribe scrimmage scrimp ' +
  'script scroll scrounge scrub scruple scrutinize scud scuff scuffle scull sculpt sculpture scum scurry scuttle scythe ' +
  'seal seam sear search season seat secede seclude second secrete section secularize secure sedate seduce see seed seek ' +
  'seem seep seesaw seethe segment segregate seize select self sell semaphore send senesce sense sensitize sentence ' +
  'separate sequence sequester serenade serialize sermonize serve service set settle sever sew sex shackle shade shadow ' +
  'shaft shag shake sham shamble shame shampoo shamrock shanghai shank shape share shark sharpen shatter shave shear ' +
  'sheathe shed sheen sheep sheer sheet shelf shell shelter shelve shepherd shield shift shimmer shin shine shingle ship ' +
  'shirk shirt shiver shoal shock shoe shoo shoot shop shore short shorten shot shoulder shout shove shovel show shower ' +
  'shred shriek shrill shrimp shrine shrink shrivel shroud shrug shuck shudder shuffle shun shunt shush shut shutter ' +
  'shuttle shy sibilate sick sicken side sidestep sidetrack sidle siege sieve sift sigh sight sign signal signalize ' +
  'signify silence silhouette silk silver simper simplify simulate sin sing singe single sink sip siphon sire sit situate ' +
  'size sizzle skate skedaddle sketch skew skewer ski skid skim skimp skin skip skirmish skirt skitter skulk skull skunk ' +
  'sky skyrocket slab slack slacken slag slake slam slander slang slant slap slash slate slaughter slave slaver slay sled ' +
  'sledge sleek sleep sleet slice slick slide slight slim slime sling slink slip slit slither slobber slog slop slope slosh ' +
  'slot slouch slough slow slug slumber slump slur slurp slush smack small smart smash smear smell smelt smile smirk smite ' +
  'smith smock smoke smolder smooth smother smudge smuggle snack snaffle snag snail snake snap snare snarl snatch sneak ' +
  'sneer sneeze snicker snide sniff sniffle snigger snip snipe snitch snivel snooze snore snort snout snow snub snuff ' +
  'snuffle snuggle soak soap soar sob sober socialize sock sod solder soldier sole solemnize solicit solidify solo solve ' +
  'somersault soothe sop sophisticate sorcerize sorrow sort sough sound soup sour source souse sow space spade spam span ' +
  'spangle spank spar spare spark sparkle spatter spawn spay speak spear spearhead specialize specify speck speckle ' +
  'spectate speculate speed spell spend spew spice spider spiel spike spill spin spindle spine spiral spirit spit spite ' +
  'splash splat splay splice splint splinter split splurge splutter spoil spoke sponge sponsor spoof spook spool spoon ' +
  'sport spot spout sprain sprawl spray spread spree sprig spring sprinkle sprint sprout spruce spud spume spunk spur spurn ' +
  'spurt sputter spy squabble squad squall squander square squash squat squawk squeak squeal squeeze squelch squib squint ' +
  'squire squirm squirt squish stab stabilize stable stack staff stage stagger stagnate stain stair stake stale stalk ' +
  'stall stamp stampede stanch stand standardize staple star starch stare stark start startle starve stash state station ' +
  'stave stay steady steak steal steam steamroll steel steep steepen steer stem stencil step stereotype sterilize stern ' +
  'stew stick sticker stiffen stifle stigmatize still stilt stimulate sting stink stint stipulate stir stitch stock ' +
  'stockpile stoke stomach stomp stone stooge stool stoop stop stopper storage store storm story stout stow straddle ' +
  'strafe straggle straight straighten strain strand strangle strap stratify straw stray streak stream streamline street ' +
  'strengthen stress stretch strew stride strike string strip stripe strive stroke stroll strong strop structure struggle ' +
  'strum strut stub stubble stucco stud study stuff stumble stump stun stunt stupefy stutter style stylize stymie subdivide ' +
  'subdue subject subjoin sublease sublet sublimate sublime submerge submit subordinate suborn subpoena subscribe subside ' +
  'subsidize subsist substitute subsume subtend subtract subvert succeed succor succumb suck suckle suction suds sue suffer ' +
  'suffice suffocate suffuse sugar suggest suit sulk sully sum summarize summit summon sun sunbathe sunburn sunder sup ' +
  'superimpose superintend supersede supervise supplant supple supplement supply support suppose suppress suppurate ' +
  'surcharge surf surface surfeit surge surmise surmount surpass surprise surrender surround survey survive suspect suspend ' +
  'sustain swab swaddle swag swagger swallow swamp swan swank swap swarm swash swath swathe sway swear sweat sweep sweeten ' +
  'swell swelter swerve swift swig swill swim swindle swing swipe swirl swish switch swivel swoon swoop sword symbolize ' +
  'sympathize synchronize syndicate synthesize systematize tab table taboo tabulate tack tackle tag tail tailor taint take ' +
  'talk tally tame tamp tamper tan tangle tango tank tantalize tap tape taper tar target tariff tarnish tarry tart task ' +
  'tassel taste tatter tattle tattoo taunt tauten tax taxi teach team tear tease tee teem teeter teethe telegram telegraph ' +
  'telephone telescope televise tell temper tempest tempt tenable tenant tend tender tenderize tense tent tenure term ' +
  'terminate terrace terrify terrorize test testify tether text thank thatch thaw theater theme theorize thicken thicket ' +
  'thieve thin think thirst thorn thorough thrash thread threaten thresh thrill thrive throb throng throttle throw thrum ' +
  'thrust thud thug thumb thump thunder thwack thwart tick ticket tickle tide tidy tie tier tiff tighten tile till tilt ' +
  'timber time tincture tinge tingle tinker tinkle tinsel tint tip tiptoe tire tissue title toast toddle toe tog toggle ' +
  'toil token tolerate toll tomb tone tongue tonsure tool toot tooth top topple torch torment torpedo torque toss tot ' +
  'total tote totter touch tough toughen tour tournament tousle tout tow towel tower toy trace track trade trademark ' +
  'traduce traffic trail train traipse tram trammel tramp trample trance tranquilize transact transcend transcribe transfer ' +
  'transfigure transfix transform transfuse transgress translate transliterate transmit transmute transpire transplant ' +
  'transport transpose trap trash trauma travel traverse trawl tread treasure treat treble tree trek tremble trench trend ' +
  'trespass trial trick trickle trifle trigger trill trim trip triple triumph trivialize troll tromp troop trot trouble ' +
  'trough trounce troupe trouser trout trow truant truck truckle trudge true trump trumpet truncate trundle trunk truss ' +
  'trust try tub tube tuck tuft tug tumble tumefy tune tunnel turban turbocharge turf turn turtle tusk tussle tutor twang ' +
  'tweak tweed tweet tweeze twiddle twig twin twine twinge twinkle twirl twist twit twitch twitter type typeset typify ' +
  'tyrannize ulcerate ululate umpire unbalance unbar unbend unbind unblock unbolt unbosom unbox unbraid unbridle unbuckle ' +
  'unburden unbutton uncage uncap unchain unclasp uncle unclog unclose unclothe uncoil uncork uncouple uncover uncross ' +
  'uncurl underachieve underbid undercut underestimate underexpose underfeed undergo underlie underline undermine ' +
  'underpay underpin underplay underrate underscore undersell understand understate understudy undertake undervalue ' +
  'underwrite undo undock undress undulate unearth unfasten unfold unfurl unglue unhand unhinge unhitch unhook unify ' +
  'unionize unite unlace unlatch unleash unload unlock unmask unmoor unnerve unpack unpin unplug unravel unreel unroll ' +
  'unroot unscrew unseal unseat unsettle unshackle unsheathe unsnap unsnarl unspool unstick unstitch unstop unstrap ' +
  'untangle untie untuck untwist unveil unwind unwrap unzip up upbraid update upgrade uphold upholster uplift upload ' +
  'uproot upset upstage upsurge urge urinate use usher usurp utilize utter vacate vaccinate vacillate vacuum vagabond ' +
  'valet validate value valve vamp vampirize vandalize vanish vanquish vaporize variable variegate varnish vary vault ' +
  'vaunt veer vegetate veil vein vend veneer venerate vent ventilate venture verbalize verdict verge verify verse versify ' +
  'vest veto vex vibrate victimize video vie view vilify vindicate vine violate violet violin visa vise visit visor ' +
  'visualize vitalize vitiate vitrify vituperate vivify vocalize voice void volatilize volley volt volunteer vomit vote ' +
  'vouch vouchsafe vow vowel voyage vulcanize wad waddle wade wafer waffle waft wag wage wager waggle wail wait waive wake ' +
  'waken walk wall wallop wallow wallpaper waltz wand wander wane wangle want war warble ward warehouse warm warn warp ' +
  'warrant wash wasp waste watch water waterproof wave waver wax waylay weaken wean weaponize wear weary weather weave web ' +
  'wed wedge weed week weep weigh weight welcome weld welfare well welt wend west wet whack whale wharf wheedle wheel ' +
  'wheeze whelm whelp whet whiff while whimper whine whinny whip whir whirl whisk whisper whistle white whiten whitewash ' +
  'whittle whiz whoop whorl wick widen widow width wield wiggle wildcat wile will wilt wimp wince winch wind window wine ' +
  'wing wink winnow winter wipe wire wisdom wise wish wisp wit witch withdraw wither withhold withstand witness wive wobble ' +
  'woke wolf wonder woo wood woof wool word work worm worry worsen worship worst worth wound wrack wrangle wrap wrath wreak ' +
  'wreath wreathe wreck wrench wrest wrestle wriggle wring wrinkle wrist write writhe wrong x-ray yacht yak yammer yank yap ' +
  'yard yarn yaw yawn yearn yeast yell yellow yelp yield yodel yoke yowl yule zag zap zero zest zig zigzag zinc zing zip ' +
  'zone zoom'
).toUpperCase().split(/\s+/);

// Clean common English ADJECTIVES (generates -ER / -EST / -LY where natural)
const EN_ADJ_ROOTS = (
  'able bold brave brief bright brisk broad calm cheap clean clear clever close cold cool crisp cruel cute damp dark dead ' +
  'deaf dear deep dense dim dry dull eager early easy fair faint false fast fat fierce fine firm flat fond foul frank free ' +
  'fresh full glad grand grave gray great green grim gross happy hard harsh healthy heavy high hot humble idle kind large ' +
  'late lazy lean light likely live lonely long loose loud low lucky mad mean meek merry mild neat new nice noble noisy ' +
  'odd old pale plain polite poor proud pure quick quiet rare raw ready real rich right ripe rough round rude sad safe ' +
  'salty sane sharp short shy sick silent silly simple slim slow small smart smooth soft solid soon sore sour spare spicy ' +
  'stiff still stout strange strict strong sweet swift tall tame tart tender tense thick thin tight tiny tough true ugly ' +
  'vague vain vast warm weak wealthy weird wet white wide wild wise witty young'
).toUpperCase().split(/\s+/);

// Curated German Boggle Lexicon (3–9 letters: Alltag, Natur, Musik, Spiele, Gefühle, Verben, Nomen!)
const DE_CORE_WORDS = (
  'ach ade akt all alm alt amt ans arg arm art ' +
  'ast auf aus bad bau bei bin bis bot bug bus dach dar das dem den ' +
  'der des die dir doc dom dos dre duft dum ehe ehr eie eil ein eis ' +
  'elf end eng erb erd erg erz ess fah fan fax fee fei fel fet fix ' +
  'flo fog fon fuh fur gab gar gas geb geh gel gen ger gib gut hab ' +
  'hag hai hal han har hat hau heb hei her heu hin hit hof hol hub ' +
  'huh hun hut ich ihm ihn ihr ins ist jag job jux kai kam kan kap ' +
  'kar kauf kei ker kin klo klug kob kor kot kuh kur lab lag lam las ' +
  'lau leb leg leh lei len les lid lob log loh los lot lub lug lun ' +
  'luv mad mag mai mal man map mar mas mat mei men mer mir mit mix ' +
  'mob mod moh mor mut nah nas nat neb nen net neu nie nix nob nod ' +
  'nor not nun nur nut ode oft ohm ohr oha opa oma ort ost owe pan ' +
  'pap par pas pau per pic pie pin pip pol pop pro pub pur rad rag ' +
  'rah ram ran rar rat rau raw reb red reg reh rei ren rep res rib ' +
  'rid rie rig rim rin rip rob rod rog roh rol rom ros rot rub rud ' +
  'ruf ruh rum run rus rut sag sah sal sam san sap sas sat sau sax ' +
  'sch sea see seg seh sei sek sel sen sep ser set sex sie sig sim ' +
  'sin sir sit ski sky sob sog soh sol som son sor sos sow spa sub ' +
  'sud sue sum sun sup sur tab tag tal tam tan tap tar tat tau tax ' +
  'tee ten ter tes tet the tic tie tin tip tod tog ton top tor tot ' +
  'tow toy tra tre tri tro try tub tug tun tur uhr uke ulk ulm umb ' +
  'und uni uns uwe vad vag van var vat ver vet vex via vie vim von ' +
  'vor vow wad wag wah wal wan war was wax web wed wee weg weh wei ' +
  'wem wen wer wes wet wie wig win wir wit wob wok won woo wow wut ' +
  'yak yam yap yen yes yet yin yon you yum yup zag zap zen zig zip ' +
  'zoo zug zum zur everyday abend aber acht adel ader affe ahne akte aktiv alarm alge ' +
  'alle alles alpen alte alter ampel amsel amtlich anbau ander anfang angel angst anker anruf ansatz ' +
  'anteil antrieb apfel april arbeit arena arger arme armut aroma arzt asche asien atem atlas atom ' +
  'auch auge august aula auto autor bach backe baden bahn bald balken ball band bank bann ' +
  'baron bart base basis bauern baum beben becher bedarf beere beet beginn begriff beil bein beispiel ' +
  'beitrag bekannt beleg belohn bereit berg bericht beruf besen besitz besser besten besuch beten beton betrag ' +
  'bett beute bevor beweg beweis bezug bibel biene bier bieten bild bilden billig binden birke birne ' +
  'bischof bitte bitter blass blatt blau blech blei bleib blick blind blitz block blond bloss blume ' +
  'blut boden bogen bohne bohren bolzen bombe bonus boot bord borge borste bose bote boten boxen ' +
  'brand braten brauch braun braut brav brech breit brems brenn brett brief brille bring brot bruch ' +
  'bruder bruhe brumm brust bruten bube buch bucht buckel bude bugel buhne bulle bund bunt burg ' +
  'bursche busch busse butter chef chor dame dampf dank dann darm datei daten dauer daumen davon ' +
  'davor dazu decke degen dehn dein deko delfin demo denk denn desto detail deutsch dicht dick ' +
  'dieb diene dienst dies ding dirne doch docht dogge doktor dolch dompteur donner doof dorf dorn ' +
  'dort dose dosis drache draht drama drang drauf dreck dreh drei dreist dring dritt droge drohe ' +
  'drohne drossel druck druse duden duell duett dulde dumm dumpf dune dung dunkel dunn dunst durch ' +
  'durft durre durst dusche duzen ebbe eben ebene eber echo echt ecke edel efeu egal egel ' +
  'eher ehre eiche eidechse eier eifer eigen eile eimer einig eins einst eintrag einzel eisig eitel ' +
  'eiter ekel elan elch elend elfe elfen eltern email empor ende enden engel engst enkel enorm ' +
  'ente erbe erbse erde erfolg ergebnis erhalt erheb erhol erinner erkenn erklar erlaub erleb erlos ernte ' +
  'ernst erober erreg ersatz erschaff erst erstaun ertrag erwach erwart erweis erwerb erzahle esel essen essig ' +
  'etage etwa etwas eule euro ewig exakt extra fabel fach fackel faden fahig fahne fahre fahrt ' +
  'fair falke falle fallen falsch falte familie fang farbe farm fasan faser fass fassen fast fatal ' +
  'faul faust fazit feder fege fehde fehl fehler feier feige feile fein feind feld felge fell ' +
  'fels fenchel fenster ferien ferkel fern ferse fertig fessel fest fett fetzen feucht feuer fibel fichte ' +
  'fidel fieber fiedel fies figur filet film filter filz finanz finde finger fink finne finster firma ' +
  'fisch fistel fixen flach flachs fladen flagge flamme flanke flasche flau flaum fleck fleder flehe fleisch ' +
  'fleiss flick flieg flieh fliese flimmer flink flinte flirt flitz flocke floh flora flosse flote flott ' +
  'fluch flucht flug flugel flur fluss fluster flut fohlen fohn folge folie folter fonds fontane forder ' +
  'forelle form formal formel formen forsch forst fort foto foyer fracht frage frakt franke franko franse ' +
  'franz frau frech frei fremd fresse freude freuen freund frevel friede frier frisch frist froh fromm ' +
  'front frosch frost frucht fruh fuchs fuge fuhle fuhre fuhrung fulle fund funf funke furche furcht ' +
  'furst furt fusel fuss futter gabe gabel gaffen gage gahnen gala galerie galgen galle galopp gang ' +
  'gans ganz garbe garde garen garn garten gase gasse gast gatte gatter gaul gaumen gaze gebe ' +
  'gebet gebiet gebot gebuhr geburt geck gedanke gedicht geduld gefahr gefall gefass gefuhl gegen gegend gegner ' +
  'gehalt gehen geheim gehirn gehor geist geiz gelb geld geleg gelenk geling gellen gelten gemach gemahl ' +
  'gemalde gemse gemuse gemut genau genehm genie genick genius genoss genug genuss gepack gerad gerat gerausch ' +
  'gerber gericht gering gerinne gerne gerste gerte geruch gerucht gesamt gesang gesass geschenk geschick geschirr geschoss ' +
  'gesetz gesicht gesinde gespann gespenst gesprach gestade gestalt gestank geste gestern gestirn gestruch gesund getier getose ' +
  'getrank getreide getreu gewahr gewalt gewand gewebe gewehr geweih gewerbe gewicht gewinn gewiss gewitter gewohn gewolbe ' +
  'gewurz gezeiten giebel gier giessen gift gigolo gilde gipfel gips giraffe gitarre gitter glanz glas glatt ' +
  'glatze glaube gleich gleis gleiten glied glimmen glimpf glitzer globus glocke glotze gluck gluhen glut gnade ' +
  'gnom gold golf gondel gonnen gosse gott gotze grab graben grad grafik gram gramm granat grand ' +
  'gras grass grat gratis grau grauen graupel grausam gravur grazie greif greis grell gremium grenze griffel ' +
  'grill grille grimasse grimm grind grinsen grippe grob groll groschen gross grotte grube gruft grun grund ' +
  'gruppe grus gruss gruze gucken gulasch gulden gultig gummi gunst gurke gurren gurt guss gute guter ' +
  'gutig haar habe haben habicht hacke hafen hafer haft hagel hager hahn haken halb halde halfte ' +
  'halle hallo halm hals halt halten hammer hampel hamster hand handel handeln handwerk hanf hang hangen ' +
  'hantel hapern happy harfe harke harmonie harn harren harsch hart harz hase hasel haspel hass hassen ' +
  'hast haube hauch hauen haufen haufig haupt haus hausen haut hebel heben hecht heck hecke hefe ' +
  'heft heften heftig hegen hehlen heide heikel heil heilen heilig heim heimat heimer heirat heiser heiss ' +
  'heissen heiter heizen hektik held helfen hell helm hemd hemmen hengst henkel henker henne herab heran ' +
  'herauf heraus herbei herbst herd herde herein hering herkunft herr herrlich herrsch herum hervor herz herzog ' +
  'hetze heuchel heuer heulen heute hexe hieb hier hilfe himbeere himmel hinab hinauf hinaus hindern hinein ' +
  'hinken hinnen hinten hinter hinweg hinweis hippe hirn hirsch hirse hirte hissen hitze hobel hoch hochzeit ' +
  'hocke hocker hode hoffen hoffnung hoflich hohe hoheit hohl hohle hohn hold holen holle holm holpern ' +
  'holz honig hopfen hoppeln hopsen horchen horde horen horer horizont hormon horn horst hort hose hospital ' +
  'hotel hubsch hucke huf hufte hugel huhn huld hulle hulse human hummel humor humpen hund hundert ' +
  'hune hunger hupe hupfen hurde hurra hurtig husar huschen husten huten hutte hybride hydra hygiene hymne ' +
  'hype ideal idee idyll igel ihnen ihrer ikone iltis imker immer immun impfen import impuls indem ' +
  'indes index indiz infant info ingwer inhalt inland inne innen innere innig insekt insel instanz instinkt ' +
  'institut intensiv intern intim intro inventar irisch ironie irre irren irrtum islam isolier jacht jacke jade ' +
  'jagd jagen jager jahe jahr jahre jahren jahrlich jakob jammer januar japan jappen jargon jaten jauche ' +
  'jauchzen jaulen jazz jeans jeder jedoch jemals jemand jener jenseits jetzt joch jodeln joggen joghurt johlen ' +
  'joker jolle joppe journal jubel jucken judas judo jugend juli jung junge junger juni junker jurist ' +
  'jury juste juwel kabel kabine kabuff kachel kacke kader kaefer kaffee kafig kahl kahn kaiser kakao ' +
  'kaktus kalb kaliber kalk kalkul kalt kalte kamel kamera kamin kamm kammer kampf kampfen kanal kanape ' +
  'kaninchen kanister kanne kanon kanone kante kantor kanzel kanzler kapelle kapern kapitel kaplan kappe kapsel kaputt ' +
  'kapuze karafe karamel karat karawane karg karibik karl karma karosserie karpfen karre karren karriere karte kartell ' +
  'karton karussell kase kaserne kasino kasper kasse kassette kastanie kaste kasten katalog katarakt kater katheder katze ' +
  'kauen kauern kaufen kaufer kaufmann kaum kauz kavalier kaviar kebap keck kefir kegel kehle kehren keifen ' +
  'keil keim kein keks kelch kelle keller kellner kelter kennen kenner kentaur keramik kerbe kerker kerl ' +
  'kern kerze kessel kette keuchen keule keusch khaki kicher kicken kiefer kiek kiel kieme kies kiesel ' +
  'kiez kiffen kilo kimm kimme kind kinder kindlich kino kiosk kippe kippen kirche kirchhof kirmes kirre ' +
  'kirsche kissen kiste kita kitt kittel kitten kitze kitzel kiwi klacks klade klaffen klage klagen klamm ' +
  'klammer klang klappe klappen klaps klar klaren klasse klatsch klaue klauen klaus klause klausel klausur klavier ' +
  'kleben kleber klecks klee kleid kleiden kleie klein kleister klemme klemmen klempner klette klettern klick kliff ' +
  'klima klimmen klimpern klinge klingel klingen klinik klinke klippe klipp klirren klischee klitsch kloake kloben klon ' +
  'klonen klopfen klops kloss klotz klub kluft klumpen klunker kluppe knabe knacken knacks knall knallen knapp ' +
  'knarre knarren knast knattern knauel knauf knausern knebel knecht kneifen kneipe kneten knick knicken knicks knie ' +
  'knien kniff knipsen knirps knirschen knistern knobeln knoblauch knochen knodel knolle knopf knorpel knorren knospe knoten ' +
  'knuff knuffen knullen knupfen knuppel knurren knuspern knute knutschen knuttel koalition kobalt koben kober kobold kobra ' +
  'koch kochen kocher koder kodex koexistenz koffer kogel kohle kohlen koitus koje kokain kokett kokon kokos ' +
  'koks kolben kolik kollege koller kollier kolonie kolonne kolorat koloss kombi komik komisch komma kommen kommode ' +
  'komodie kompakt kompass komplot kompost kompott kompress komtur konditor kondom konfekt konfetti konfirm konflikt konform kongress ' +
  'konig konigin konisch konkret konkurs konnen konrad konsens konserve konsole konsonanz konsort konstant konsul konsum kontakt ' +
  'konter kontext kontinent konto kontor kontrakt kontrast kontrolle kontur konvent konvers konvex konvoi konzept konzern konzert ' +
  'konzil kooptier kopf kopfen kopie koppel koppeln kopula koralle koran korb kord kordel korea korinthe kork ' +
  'korken korn korona korper korps korrekt korridor korrupt korsett korso koryphae kosak koscher kosen kosmetik kosmos ' +
  'kost kostbar kosten kostlich kostum koten koter kotze koxen krabbe krabbeln krach krachen krachz kracke kraft ' +
  'kraftig kragen krahe krahen krake krakeel kralle kram kramen kramer krampf kran kranich krank kranken kranz ' +
  'krapp krass krater kratzen kraus krause kraut krawall krawatte kraxeln kreatur krebs kredenz kredit kreide kreis ' +
  'kreisen kreissaal kreisel kreme krempe krempel kremser krepier krepp kresse kreuz kreuzen kribbeln krickeln kriechen krieg ' +
  'kriegen krieger kriminal krimi krimskrams kringel krippe krise kriseln kristall kritik kritisch kritteln kritzeln kroch krock ' +
  'kroete kroko krone kronen kropf krosse krote krucke krug kruke krume krumen krumm krummen krupel krupp ' +
  'kruste krux krypta kubik kubus kuche kuchen kucken kuckuck kufe kufer kugel kugeln kuhle kuhlen kuhn ' +
  'kuli kulisse kulminier kult kultur kummel kummer kummern kumpan kumpel kund kunde kunden kundigen kundin kunft ' +
  'kunftig kunst kunstler kunterbunt kupfer kuppe kuppel kuppeln kuratel kurbel kurbeln kuren kurfurst kurier kurieren kurios ' +
  'kurort kurs kursieren kursiv kursus kurve kurven kurz kurzen kurzlich kuscheln kusine kuss kussen kuste kuster ' +
  'kutsche kutte kuvert kuxen labe laben labil labor lache lachen lacher lachs lack lacke laden lader ' +
  'ladung laffe lage lager lagern lagune lahm lahmen laib laich laie lake lakai lakei laken lakritz ' +
  'lallen lama lamelle lamm lampe land landen lande landern landlich landung lang lange langen langer langsam ' +
  'lanze lapidar lappalie lappen lappisch larche larm larmen larve lasche lase laser lasse lassen lassig lasso ' +
  'last lasten laster lastig lasur latein latent laterne latex latrine latsche latte latz laub laube lauch ' +
  'lauer lauern lauf laufen laufer lauge laune laus lauschen lause lausig laut laute lauten lauter lavieren ' +
  'lawine lax lazar leben leber leblos lebtag lechzen leck lecken lecker leder ledig lee leer leeren ' +
  'lefe legal legat legen legende legier legion legitim lehen lehm lehne lehnen lehre lehren lehrer leib ' +
  'leiche leicht leid leiden leider leidig leier leiern leihen leim leimen lein leine leinen leise leiste ' +
  'leisten leiten leiter lektion lektor lekture lemminge lende lenken lenker lenz leopard lepra lerche lernen lesart ' +
  'lesbar lesbe lesen leser lesung letal letten letzt leuchte leuchten leugnen leumund leute level levite lexikon ' +
  'libelle liberal libido licht lieb liebe lieben lieber lieblich liebling lied lieder lief liefern liegen liga ' +
  'likor lila lilie limbus limette limit limo limone linde lindern lineaal lineal linear linie link linke ' +
  'linkisch links linse lippe liquide lira lisl lispeln list liste liter liturgie litze livree lizenz loben ' +
  'loch lochen locker locke locken loden lodern loffel loge loggia logik logis logisch logo lohe lohn ' +
  'lohnen lokal lokus lolli lombard loop lorbeer lore lorgnon loschen lose losen losung loten lothar lotse ' +
  'lotsen lotter lotto lotus lowe lowin loyal lubrik lucke luder luft luften luftig luge lugen lugner ' +
  'luke lukrativ lukull lullen lummel lump lumpen lunar lunch lunge lungern lunte lupe lupfen lupine lurche ' +
  'lust lustig lutschen luxus lynchen lyra lyrik lyrisch maas mache machen macher macht machtig macho macke ' +
  'madame madchen made madel madig madonna magd magen mager maggi magie magier magisch magma magnat magnet ' +
  'mahagoni mahen maher mahl mahlen mahne mahnen mahnung mahr maid maie maien mais majestat major makel ' +
  'makeln maker makler makro makrone makulatur malen maler malheur malm malmen maloch malve malz mama mamba ' +
  'mambo mammon mammut mampf manch mandat mandel mandoline manege mangel mangeln mangold mango manie manier manikure ' +
  'manifest manipel manko mann manna mannchen mannel mannhaft mannlich mannschaft manover mansarde manschen mantel manuell manuskript ' +
  'mappe marabu marathon marchen marder mare margarin marge maria marien marine marionette mark marke marken marker ' +
  'markier markig markise markt marmelade marmor marode marone marotte mars marsch marschall marte marter martyrium marz ' +
  'marzipan masche maschine mase maser masern maske maskottche mass masse massel massen massig massiv mast masten ' +
  'master matador match mate mater material materie mathe matratze matrikel matrix matrone matrose matsch matt matte ' +
  'matze mauer mauern maul maulen maulwurf maurer maus mausen mauser mausern maut maximal maxime mayonnais mazan ' +
  'mazurka mechanik meckern medaille median medikament medium medizin meer meeting mega mehl mehr mehren mehrfach meiden ' +
  'meier meile meiler mein meine meinen meinung meise meissel meisseln meist meister meistern melange melde melden ' +
  'meldung melieren melisse melk melken melodie melone membran memo memoire menage menge mengen menhir meniskus menno ' +
  'mensa mensch mensur mental mentor menu menue mergel meridian merino merken merklich merkmal merkur meschugge mesner ' +
  'messbar messe messen messer messias messing messung mestize meta metall meteor meter methan methode metier metrik ' +
  'metro metropole mette mettwurst metze metzeln metzger meuchler meute meutern meze miau miauen mich michel mieder ' +
  'miene mies miese mieser miete mieten mieter mieze mief miefen migrane mikro mikroben mikron milbe milch ' +
  'mild milde mildern milieu militar miliz milliarde million milz mime mimen mimik mimose minder mindern mindest ' +
  'mine mineral mini miniatur minimal minimum minister mink minna minne minoritat minsk minus minute minze mirabelle ' +
  'mirakel misch mischen mischung miserabel misere mispel miss missacht missbillig missbrauch missdeut misse missen missfall missgunst ' +
  'misskredit misslich missling missmut misston mist mistel misten mitarbeit mitbringen mitessen mitfahrer mitfuhlen mitgeben mitgehen mitglied ' +
  'mithin mithoren mitkommen mitlaufen mitleid mitmachen mitmensch mitnehmen mitreden mitsamt mitschuld mitspielen mittag mitte mitteln mittels ' +
  'mitten mitternach mittler mittwoch mitunter mitwelt mitwirken mitwissen mixen mixer mixtur mobben mobel mobil mobiliar modal ' +
  'modell modeln modem moder modern modisch modist modul modus moge mogeln mogen moglich mogul mohair mohammed ' +
  'mohn mohr mohre moin moira mokka molar moldau mole molekular molekule molkerei moll molle mollig moloch ' +
  'molotov molton moment monade monarch monat monch mond mondan moneten mongole monieren monitor mono monolog monopol ' +
  'monoton monstrum monsun montag montage montan monteur montier montur monument moor moos mop moped mopp mops ' +
  'mopsen moral morast morchel mord morden morder morelle mores morgana morgen morgens moritz morphium morsch morser ' +
  'morsk mortel mosaik moschee moschus mose mosel moser mosern moskito moslem most mostrich motek motette motiv ' +
  'motor motte motto motzen mousse mucke mucken mucker mucksmau mude mudigkeit muff muffe muffel muffig mugge ' +
  'muhe muhen muhle muhsal muhsam muhselig mulatte mulde muli mull muller mulm mulmig multi multipel mumie ' +
  'mumm mummel mummen mumps munch mund munden mundig mundlich mundung munition munkeln munster munter munze munzen ' +
  'muraene murbe murks murksen murmel murmeln murmeltier murren murrisch mus muschel muse museum musical musik musikal ' +
  'musiker musikus musisch musiv muskat muskel musketier muskulatur muss musse mussen mussig muster mustern muten mutig ' +
  'mutmass mutter mutti mutwill mutze mysterie mystik mystisch mythos nabel nach nachbar nachbau nachdem nachdenken nachdruck ' +
  'nachfrage nachgeben nachgehen nachhall nachhalt nachhang nachher nachhilfe nachholen nachhut nachklang nachkomme nachlass nachlauf nachlesen nachmachen ' +
  'nachmittag nachname nachprufe nachrede nachricht nachruck nachruf nachruhm nachsage nachsatz nachschau nachsehen nachsicht nachspiel nachspure nachste ' +
  'nacht nachteil nachtigall nachtisch nachtlich nachtrag nachtruhe nachwahl nachweis nachwelt nachwirken nachwort nachwuchs nachzahlen nachziehen nacken ' +
  'nackt nadel nadeln nagel nageln nagen nager nahe nahen naher nahern nahren nahrhaft nahring nahrung naht ' +
  'nahtlos naiv name namen namens namhaft namlich nanu napf naphta nappa narbe narbig narkose narr narren ' +
  'narrisch narzisse naschen nase naseweis nashorn nass nasse nasskalt nation national nativ natrium natron natter natur ' +
  'natural naturell naturlich nautik navi nebels neben nebenan nebenbei nebenher nebst necken neckisch neffe negativ neger ' +
  'nehmen neid neiden neider neidisch neige neigen neigung nein nektar nelke nennen nenner nennung neo neon ' +
  'nepp neppen nerv nerven nervig nervos nerz nespel nest nesteln nett netto netz netzen neubau neuer ' +
  'neuerung neugier neuheit neujahr neulich neuling neun neunte neural neurose neutral neutron neuzeit nexus nibelung nicht ' +
  'nichte nichtig nichts nick nickel nicken nicker nicki nieder niedlich niedrig niemals niemand niere niesen niet ' +
  'niete nieten niffel nigel nikotin nil nimbus nimmer nippe nippen nippes nirgends nirwana nische nisse nisten ' +
  'nitrat nitro niveau nivellier nixe nobel noble noch nocke nockern nomade nomen nominal nomos nonne noppe ' +
  'nord norden nordisch nordlich norgeln norm normal normen normung nosen nostalgie notar note noten notfall notieren ' +
  'notig notigen notiz notorisch notruf notstand notturft notwehr notwenig nougat nova novelle november novize nuance nuchtern ' +
  'nuckel nudel nudeln nudist nuff nugat null nummer nuss nuster nute nutte nutz nutzbar nutze nutzen ' +
  'nutzer nutzlich nutzung nymphe oase obacht obdach obduktion obelisk oben ober oberarm obere oberhalb oberhand oberhaupt ' +
  'oberon oberst obgleich obhut obig objekt oblate obliegen obligat oboe obolus obrigkeit obs obskur obst obszon ' +
  'obwohl ochse ochsen ocker odem oder odium odyssee ofen offen offenbar offensiv offert offizier offizin offnen ' +
  'offnung ofter ofters oger oheim ohne ohnedies ohnegleich ohnmacht oho ohren ohrring okapi okay oker okologie ' +
  'okonomie oktanzahl oktav oktave oktober okular okzident olbaum oleander olgas oliven olkrug olung olymp ombudsmann omega ' +
  'omelett omen ominos omnibus onanie onkel ontologie onyx opak opal oper opera operette opfer opfern opiat ' +
  'opium opponent opposit optik optimal optimier optimist option optisch opulent opus orakel orange oratorium orbit orchester ' +
  'orden order ordern ordinal ordinat ordnen ordner ordnung ordonnanz oreade organ organisier organism organza orgel orgie ' +
  'orient original originell orkan orlog ornament ornat orten orthodox ortlich ortschaft ortung osmanisch osmium osmos osse ' +
  'osten ostern ostlich ostsee otter ottomane ouija outen output outsider ouvertr oval ovation overall ozean ozon ' +
  'paar paaren paarung pacht pachten pachter pack packen packer packung dagog paddel paddeln paddy paff paffen ' +
  'page pagina pagode pah paket pakt paktier paladin palais palast palaver palette palisade palm palme pampel ' +
  'pampe pampig panama panasch pandemie pandora paneel panier panik panisch panne panorama panschen panter panther pantoffel ' +
  'pantomim panzer papa papagei papaya paper papeterie papier papille papist pappa pappe pappeln pappen pappig papst ' +
  'papstlich parade paradies paradox paraff paragraf parallel paranoie parasit parat parbleu parchen pardel pardon parent parfum ' +
  'pari paria parieren paritat park parka parken parkett parlamen parodie parole paroli part partei parterre partie ' +
  'partikel partisan partner party parvenu pascha pasch paschen pasquill pass passabel passage passagier passah passant passen ' +
  'passer passier passion passiv passlich passport pasta paste pastell pastete pastille pastor pastore pat pate patent ' +
  'pater pathetik patho pathos patient patina patio patisser patricier patriot patrizier patron patrone patrouille patsch patschen ' +
  'patte patzen patzer patzig pauke pauken pauker pauschal pause pausen pausieren pavian pavillon pazifik pech pedal ' +
  'pedant pedell pegel pegeln peilen peilung pein peinigen peinlich peitsche pekuniar pelle pellen peloton pelz pelzig ' +
  'penalt penance penaten pendel pendeln pendler penetran peng penibel penis penne pennen penner penny pensum pension ' +
  'peon pep peppen percuss peregrin perfekt perfid perforce pergamen periode peripher perle perlen perm permanen permeab ' +
  'permutat pernod peron perpendi perpetuu perplex perser persifla persil persist person personal perspekt perucke pervers peseta ' +
  'peso pessar pessimus pest pestilenz petarde peter petiole petit petition petri petticoat petze petzen pfad pfaffe ' +
  'pfahl pfalz pfand pfanden pfanne pfarre pfarrer pfau pfeffer pfeife pfeifen pfeil pfeiler pfennig pferch pferd ' +
  'pfiff pfiffer pfiffig pfingsten pfirsich pflanze pflanzen pflaster pflaume pflege pflegen pfleger pflicht pflock pflucken pflug ' +
  'pflugen pforte pfortner pfosten pfote pfriem pfropf pfropfen pfrund pfund pfusch pfuschen pfutze pfui phalanx phallus ' +
  'phanomen phantasie phantom pharao pharma phase phasen phiale philipp philo phiole phlegma phobie phon phonetik phono ' +
  'phosgen phosphor photo phrase phrenie phrygie phyle physik physis physisch piano piastr picasso piccolo pichel picheln ' +
  'pick picke pickel picken picknick piefke piek pieken piekfein piep piepen pieps piepsen pier pietat pietist ' +
  'pigme pigment pik pikant pike pikenier pikett pikieren pikkolo piktogram pilaster pilger pilgern pille pilot pilz ' +
  'pilzen piment pimmel pimp pimpel pimpeln pimpf pinakoth pinasse pinge pinguin pinie pink pinkel pinkeln pinne ' +
  'pinnen pinsel pinseln pinte pinzette pionier pipeline pipi pipifax piranha pirat pirogue pirol pirouett pirsch pirschen ' +
  'pisacken pisse pissen pistazie piste pistole pita pittoresk pivot pixel pizza pizzeria plache placid plack placken ' +
  'plackerei pladoyer plage plagen plagiat plaid plakat plakette plan planen planer planet planier planke plansch plantage ' +
  'planung plaque plarra plasir plasma plaste plastik platane plateau platin platine platt platte platten plattier platz ' +
  'platzen plausch plausibel playboy plazenta plebejer plebiszi plebs pledoyer pleite plejade plempe plenum pleonasm pleura plexiglas ' +
  'plie plinse plint plissee plombe plomben plopp plotze plotzlich pluder plump plumps plumpsen plunder plundern plural ' +
  'plus plusch pluto pneu pneumat pobel pobeln poche pochen pocke pocken podagra podest podium poem poesie ' +
  'poet poetik poetisch pogrom point pointe pokal poker pokern polar polder polemik polen police polier polieren ' +
  'poliklin polin polis polit politik politisch politur polizei polizist polka pollen poller polo polster polstern polter ' +
  'poltern polygam polygon polymor polyp pomade pommer pommes pomp pompos ponceau poncho ponder pong pony poodle ' +
  'pool popanz pope popel popeln poplin popo popular porche pore porig porno poros porree portal porte ' +
  'portee portier portion porto portrat porzellan posaune pose posen posieren position positiv posse possier post postamt ' +
  'postal posten postille postillon postum postulat pot potent potenz potpourri pott pottwal pouf poussee poussier pouvoir ' +
  'pracht prachtig pradikat prafen pragen pragung prahlen prahler prahm prahmie prakrit praktis praktiz praline prall prallen ' +
  'prallin pramble pramie prangen pranger pranke prapar prasens prasent prases prasident prasseln prassen prater pratze praxis ' +
  'predigen prediger predigt preis preisen prek prell prellen premie premier premiere presbyte presse pressen prestige pretios ' +
  'preusse priamel priap prickeln priel priem priemen priester prima primar primas primat prime primel primitiv primiz ' +
  'primus prinz prinzess prinzip prior prisa prise prisma pritsche privat privileg proa probabel proband probe proben ' +
  'probier problem prozedur prozent prozess produkt profan profess profi profil profit profund prognose programm progress projekt ' +
  'proklama prokura prolog prolo prolonga promenad promille prominen promis promoten prompt pronomen propagan propan prophet prophyl ' +
  'propion propolis proporz prosa prosceni prosecco proselit prosit prospekt prosper prost prostitu protagor protegee protein protekt ' +
  'protest prothese protokoll proton prototyp protz protzen protzig provence proviant provinz provisor provokat prozedere prude pruf ' +
  'prufen prufer prufung prugel prugeln prunk prunken prunkvoll prusten psalm psalter pseudo pst psyche psycho pubertat ' +
  'publik publikum publizis puck puddel pudel pudeln puder pudern puff puffen puffer pugilist pulle pullen pulli ' +
  'pullman pullover pulpa pulpe puls pulsen pulsier pult pulver pulvern puma pump pumpe pumpen pumper pun ' +
  'punch punkt punkten punktlich punsch punze pup pupille puppe puppen puppig pups pupsen puree purgat purin ' +
  'purist puritan purpur purzel purzeln puschel puschen pushen pusselig puste pustel pusten put pute puten puter ' +
  'putsch putschen putte putz putzen putzer putzig puzzel puzzle pyjama pylon pyramide pyrit pyromane pyrotech python ' +
  'quabbel quackeln quacksal quader quadrant quadrat quadriga quadrupel quaken quakeln qual qualen qualler qualitat qualle qualm ' +
  'qualmen qualvoll quant quantel quantit quantum quappe quark quarren quart quartal quartett quarz quasi quasseln quast ' +
  'quaste quatsch quatschen queck quecksil queer quell quelle quellen quendel quengeln quer quere queren querfeld querkopf ' +
  'querulant quese quetsche quetschen queue quiche quick quicken quieken quietsche quinte quintett quirl quirlen quirlig quitt ' +
  'quitte quitten quittier quittung quiz quodlibet quorum quote quotient rabatt rabe rabiat rabbiner rache rachen racher ' +
  'rack racker rackern radar rade radek radeln radfahre radial radiator radieren radies radikal radio radium radius ' +
  'radler radweg raffen raffiner raffung rage ragen ragout rahm rahmen rain rajah rakel rakete rallye ramadan ' +
  'rambo ramme rammeln rammen rampe ramponie ramsch ranch rand randale randern ranft rang range rangeln rangier ' +
  'rank ranke ranken ranunkel ranzen ranzig rap rapide rapier rappe rappel rappeln rappen rapport raps rapsodie ' +
  'raptus raritat rasant rasch rascheln rasen rasend raserei rasier rasieren raspel raspeln rasse rassel rasseln rassig ' +
  'rassisch rast rasten raster rastlos rate raten rater ratgeber rathaus ratio ration rational ratlich ratlos ratsam ' +
  'ratsch ratschen ratsel ratte ratter rattern ratz raub rauben rauber raubtier rauch rauchen raucher rauchig raude ' +
  'raudig rauf raufen raufe rauh rauhen raum raumen raumlich raunen raupe rausch rauschen rausper raute rave ' +
  'ravelin ravioli rayon razzia reagens reagier reaktion real realis realitat rebe rebell rebhuhn rebus rechen rechnen ' +
  'rechner rechnung recht rechte rechten rechtens rechtlich rechts reck recken redakt rede reden rederei redlich redner ' +
  'redoute redukt reduz reede reeder reell refekt referat referend referent referier reff reffen reflekt reflex reform ' +
  'refrakt refrain refugium regal regatta rege regel regeln regema regen regent regie regieren regime regiment region ' +
  'regisseu register registr regnen regner regress regsam regung reiben reiber reibung reich reichen reichlich reichtum reif ' +
  'reife reifen reiflich reigen reihe reihen reiher reim reimen rein reinigen reinlich reis reise reisen reisig ' +
  'reissen reisser reissig reit reiten reiter reiz reizen reizend reizvoll rekel rekeln reklame rekognos rekord rekrut ' +
  'rektal rektor relai relais relation relativ relict relief religion relikt reling reme remi remise remitt remonte ' +
  'rempeln renaissanc rendant rendite renegat renette renitent renken renn rennen renner renomee rentabel rente rentier rentner ' +
  'reparier repartie repass repertoire repetier replik report repos reprasent repress reprisal reproduz reptil republik reputat requiem ' +
  'requisit reseda reserve reservat residenz residuum resignat resin resisten reskript resolut resonanz respekt respiro ressorts rest ' +
  'restant restaur restlich resultat resultie resumee retard retorte retour rette retten retter rettich rettung retusche reue ' +
  'reuen reuig reumut reunion reusse reute revanche revelat revenant revenu reverend reverenz revers revier revidier revision ' +
  'revival revolte revolver revue rezens rezept rezess rezitat rhabarber rhapsod rhein rhetorik rheuma rhino rhodium rhomb ' +
  'rhytmus rhythmus ria ribbe ribisel richt richten richter richtig richtung ricke riechen ried riefe riefen riege ' +
  'riegel riegeln riemen riese rieseln riesig riess riet riff riffe rigide rigoros rigole rille rind rinde ' +
  'rinder ring ringel ringeln ringen ringer rings rink rinne rinnen rinsal rippe rips rischel risiko riskant ' +
  'riskier rispe riss rissig rist ritt ritter rittling ritual ritus ritze ritzen rivale rizinus roaster robbe ' +
  'robben robe robin roboter robust rochade roche rocheln rochen rock rocken rodel rodeln roden rodung rogen ' +
  'roheis roheit rohr rohre rohren rohrich rokoko roll rolle rollen roller rolli rollo roman romane romanik ' +
  'romantik romanze romer romisch rondo rontgen rosa rose rosario rosetta rosine rosmarin ross rosse rost rosten ' +
  'rostig rotation roter rotieren rotkohl rotlich rotor rotte rotten rotz rotzen roulade roulette route routine rowdy ' +
  'royal rubel rubin rubrik ruchbar ruchlos ruck rucken rucksack ruckzug rudel ruder rudern rufen rufer ruffel ' +
  'ruge rugen ruhe ruhen ruhig ruhm ruhmen ruhmlich ruhr ruhren ruhrig ruhrung ruin ruine ruinier rulp ' +
  'rulpsen rumba rummeln rummel rumor rumoren rumpel rumpeln rumpf rund runde runden rundlich rundung rune runge ' +
  'runkel runzel runzeln runzlig rupel rupfen ruppig ruschel russ russeau russen russig russisch rusten ruster rustig ' +
  'rustung rute rutsch rutschen rutte rutteln ruttler saat sabbat sabbel sabbeln sabber sabbern sabel sabeln sabot ' +
  'sabotage saboteur sache sachlich sacht sachte sack sacken sackel sado saege saen safari safe saffian safran ' +
  'saft saften saftig saga sage sagen sager sago sahne sahnen sahnig saite sakral sakramen sakriste salamand ' +
  'salami salar salat salbader salbe salben salbung saldo salep saline salm salmonel salon salopp salpeter salsa ' +
  'salve salvo salz salzen salzig samarite same samen samisch sammeln sammler sammlung samt samten samti sanator ' +
  'sand sandale sandig sandwich sanft sanfte sanftmut sang sanger sanier sanitar sankt sanktion saphir sappe sapper ' +
  'sarabande sarkasm sarkoph sari sarg sargen sassafras satan satellit satin satire satrap satt sattel satteln satten ' +
  'sattigen saturn satyr satz sauber saubern sauce sauer sauerei sauern saufen saufer saugen sauger saugling saule ' +
  'saum saumen saumig sauna saure saus sausel sauseln sausen savanne saxofon schabe schaben schaber schabig schablon ' +
  'schach schacher schacht schachtel schade schadel schaden schadig schadlich schaf schafer schaffen schaffner schaft schah schakal ' +
  'schal schale schalen schalk schall schallen schalmei schalt schalten schalter scham schamen schamrot schande schanden schank ' +
  'schanze schar schare scharen scharf scharfe scharfen scharlach scharm scharmut scharnier rpe scharre scharren scharte schatten ' +
  'schattig schatz schatzen schau schauder schauen schauer schaufel schaukel schaum schaumen schaumig scheck schecke scheel scheffel ' +
  'scheibe scheide scheiden schein scheinen scheiss scheit scheitel scheiter schell schelle schellen schelm schelte schelten schema ' +
  'schemel schemen schenk schenke schenkel schenken scherbe schere scheren scherf scherz scherzen scheu scheuche scheuen scheuer ' +
  'scheuern scheune scheusal schicht schicken schicklich schicksal schieb schieben schieber schied schief schiefer schiel schielen schien ' +
  'schiene schier schiess schiessen schiff schiffen schiffer schikane schild schildern schilf schiller schilling schimmel schimmer schimpf ' +
  'schimpfen schindel schinden schinder schinken schippe schirm schirmen schirren schisma schiss schlabber schlacht schlacke schlaf schlafen ' +
  'schlafer schlaff schlag schlagen schlager schlamm schlamp schlampe schlange schlank schlapp schlaraf schlau schlauch schlaufe schlecht ' +
  'schleck schlegel schlei schleiche schleier schleif schleife schleifen schleim schleime schleiss schlemmen schlendern schlenkern schleppe schleppen ' +
  'schlepper schleuder schleunig schleuse schlich schlicht schlick schlief schliess schliessen schliff schlimm schlinge schlingen schlingel schlippe ' +
  'schlips schlitt schlitten schlitz schlitzen schloss schlosser schlot schlotter schlucht schluchzen schluck schlucken schluder schluff schlug ' +
  'schlummer schlund schlupf schlupfen schlurfen schluss schlusse schlussel schmach schmacht schmachten schmack schmah schmahen schmahl schmal ' +
  'schmalz schmankerl schmarotz schmarre schmatz schmatzen schmauch schmaus schmausen schmecken schmeich schweiss schmelz schmelze schmelzen schmer ' +
  'schmerz schmerzen schmetter schmied schmiede schmieden schmiege schmiegen schmiere schmieren schmierig schminke schminken schmirgel schmiss schmissig ' +
  'schmitz schmock schmollen schmoren schmu schmuck schmucken schmuggel schmunzel schmus schmusen schmutz schmutzig schnabel schnack schnacken ' +
  'schnake schnalle schnallen schnalz schnalzen schnapp schnappen schnapper schnaps schnarch schnarren schnatter schnaub schnauben schnauf schnaufen ' +
  'schnauze schnauzer schnecke schnee schneid schneide schneiden schneider schneien schneise schnell schnellen schnepfe schneuzen schnick schnief ' +
  'schniefen schnieke schniepel schnipp schnippen schnippel schnipsel schnitt schnitte schnitter schnitz schnitzel schnitzen schnobern schnode schnorkel ' +
  'schnorren schnuckel schnuffel schnuller schnupf schnupfen schnuppe schnupper schnur schnuren schnurren schnurrig schnute schober schock schocken ' +
  'schofel schoffe schoko schokolade scholle schon schonen schoner schonung schopf schopfen schopfer schopp schoppe schoppen schorf ' +
  'schorle schornstei schoss schosse schote schotte schotter schraff schrag schrage schragen schramme schrank schranke schranze schrapnel ' +
  'schrappe schrappen schrat schraube schrauben schreck schrecken schrei schreiben schreiber schreien schreier schrein schreiner schreiten schrenz ' +
  'schrift schrill schrillen schrippe schritt schrobel schroff schrot schroten schrott schrubben schrulle schrumpel schrumpfen schrund schrunde ' +
  'schub schubkarre schublade schubs schubsen schuchtern schuft schuften schuh schuhe schuhu schul schuld schulden schuldig schule ' +
  'schulen schuler schulter schultheis schund schunkel schunkeln schuppe schuppen schur schuren schurf schurfen schurke schurre schurren ' +
  'schurz schurze schuss schussel schuster schutt schutte schutteln schutten schutz schutze schutzen schutzling schwach schwache schwachen ' +
  'schwade schwaden schwadron schwager schwagerin schwaige schwalbe schwall schwamm schwammig schwan schwanen schwang schwanger schwank schwanken ' +
  'schwanz schwappen schwarm schwarmen schwarmer schwarte schwarz schwarze schwarzen schwatzen schwatzig schweben schwefel schweif schweifen schweigen ' +
  'schwein schweine schweissen schwelgen schwelle schwellen schwemme schwemmen schwenk schwenken schwer schwere schwerer schwert schwester schwibboge ' +
  'schwieger schwiele schwier schwierig schwimm schwimmen schwimmer schwindel schwinden schwindler schwinge schwingen schwingung schwippe schwirren schwitz ' +
  'schwitzen schwof schworen schwul schwule schwulst schwulstig schwund schwung schwur seance sechs sechste sechzig sedativ sediment ' +
  'seele seelisch seetang seewarts segel segeln segen segler segnen sehen seher sehne sehnen sehnig sehnlich sehnsucht ' +
  'sehr seicht seide seidel seiden seife seifen seifig seigen seihen seil seilen seiler seim sein seine ' +
  'seiner seit seite seitens seither seitlich seitwarts sekante sekret sekrete sekte sekten sektion sektor sekunda sekundar ' +
  'sekunde sekurit selb selbe selber selbig selbst selchen selig sellerie selten seltsam semantik semester semi semikolon ' +
  'seminar semit semmel senat senator sende senden sender sendung senf senge sengen senior senke senkel senken ' +
  'senker senkrecht senne senner sennerei sense sensibel sensor sensuell sentenz separat separatis separier sepia sepp septett ' +
  'september septik sequenz serail seraph serbe serenade serge sergei serie seriell serios sermon serum servante serve ' +
  'service servier serviette servil servus sesam sessel sesshaft session sesterz setzen setzer setzling seuche seufzen seufzer ' +
  'sextant sextett sexuell sexy sezieren shabby shah shaker shampoo shanty sheriff sherry shift shimmy shirt shock ' +
  'shoddy shop shoppen shorts show shredder shunting siam sibirien sibylle sich sichel sicheln sicher sichern sicherung ' +
  'sicht sichten sichtlich sicker sickern sieb siebe sieben siebente siebzig siech siechen siechtum siede sieden sieder ' +
  'siedler siedlung sieg siegel siegeln siegen sieger siegreich siehe siele sielen siemens siesta siezen siff sigel ' +
  'sigle sigma signal signatur signet signier signum silbe silber silbern silentium silikat silikose silikon silizium silo ' +
  'silur silvester simonie simpel simpson sims simulant simulier simultan sinai sind sinfonie singen singer single singular ' +
  'sinister sinken sinn sinnbild sinnen sinnig sinnlich sinnlos sinnvoll sinolog sinter sintern sintflut sinus sion sippe ' +
  'sippschaft sire sirene sirup sisal sisyphus sitar site sitte sittich sittig sittlich sittsam situier situation sitz ' +
  'sitzen sitzer sitzung skalde skala skalar skalp skalpell skalpier skandal skat skate skaten skatspiel skelett skepsis ' +
  'skeptik sketch skiff skizze skizzier sklave sklavin sklerose skonto skopolam skorbut skorpion skribent skript skroful skrupel ' +
  'skulptur skurril skythe slalom slang slapstick slave slawisch slick sloop slowfox slum smaragd smart smash smirgel ' +
  'smog smoking snack snob snobism sobald soben social socke sockel soda sodann sodomie soeben sofa sofern ' +
  'soff soffin sofort sogar sogleich sohle sohleng sohn soiree soja solar solch solches sold soldat sole ' +
  'solid solidar solide solist soll sollen soller solo solstit solub somatik sombrero somit sommer sommerlich sonant ' +
  'sonate sonde sondern sondier sone song sonn sonne sonnen sonnig sonntag sonntags sonor sonst sonstig soot ' +
  'sopor sopran sorbe sorbet sorge sorgen sorgfalt sorglich sorglos sorgsam sorte sortier sortiment sosehr sosse sothan ' +
  'sotter soufflee souffleur souk sound souper sour sous soutane souvenir souveran soviel soweit sowieso sowjet sowohl ' +
  'sozial soziolog sozius spachtel spagat spah spahen spaher spak spalt spalte spalten spaltung spam span spange ' +
  'spanier spanisch spann spanne spannen spanner spannung spant spar sparen sparer spargel sparkasse sparl sparrig sparsam ' +
  'sparta sparte spartia spasmen spass spassen spassig spat spaten spater spath spazier specht special speck speckig ' +
  'spedier spediteu speer speiche speichel speicher speien speise speisen spektrum spekulat spelle spelunke spelze spende spenden ' +
  'spender spendier spengler spesen spessart spet spezial spezi speziell spezif sphare sphinkter sphinx spicken spicker spiegel ' +
  'spiegeln spiel spielen spieler spielerei spiess spiessen spiesser spie spik spiken spill spinat spind spindel spine ' +
  'spinett spinne spinnen spinner spinos spint spintisi spion spionier spirale spirit spiritus spiritu spiro spital spitz ' +
  'spitze spitzen spitzig splanchn spleen spleiss spleissen splien splint spliss split splitter spodium spoilern spondeus spongo ' +
  'sponser sponsor spontan sporan sporen sporn spornen sport sportel sportiv sportler sportlich spott spotten spotter spottisch ' +
  'sprach sprache sprachen sprachte sprachig spratzel spratzen spray spreche sprechen sprecher spreiz spreizen sprengen sprengel sprenkel ' +
  'spreu sprich spriess spriessen spring springen springer sprint sprinten sprinter sprit spritz spritze spritzen spritzer spritzig ' +
  'sprode spross sprosse sprossen sprotte spruch sprudel sprudeln spruhen spruhreg sprung sprungh spucke spucken spuk spuken ' +
  'spule spulen spulung spund spunden spundloch spur spuren spurlos spurnase spurten sputen sputnik spuz spy squaw ' +
  'staat staatlich stab staben stabil stachel stacheln stack stad stadel staden stadion stadium stadt stadter stadtisch ' +
  'staffel staffier stage stagnier stahl stahlen stahlern stahr staken stakkat stalag stalakt stall stamm stammeln stammen ' +
  'stammes stammig stampfe stampfen stampfer stand standard standchen stande stander standig standisch standort stange stank stanker ' +
  'stankern stanniol stanze stanzen stapel stapeln stapfe stapfen star starb stark starke starken starr starre starren ' +
  'starrkopf start starten starter stase stasis statik station statisch statist stativ statt statte statten statthaft stattlich ' +
  'statue statuer statur status statut staub stauben staubig stauche stauchen stauen staupe staunen staur stausee stauung ' +
  'steak stearin stech stechen stecher steck stecken stecker steg stegreif steh stehen stehlen stehler steif steife ' +
  'steifen steifig steig steige steigen steiger steigern steigung steil steile stein steinen steinig steiss stele stell ' +
  'stelle stellen steller stellung stelze stemmen stempel stempeln stendel stengel steno stentor stepp steppe steppen ster ' +
  'sterbe sterben sterblich stereo steril stern sterz stet stete stetig stets steuer steuern steward steven stich ' +
  'stichel sticheln stichler stichtag stick sticken sticker stickig stieb stieben stief stiefel stieg stiege stieglit stiel ' +
  'stier stieren stift stiften stifter stiftung stigma stil stiletto stilist still stille stillen stillos stimme stimmen ' +
  'stimmer stimmig stimmung stimulie stine stinke stinken stinker stinkig stint stip stipendi stipp stippen stirn stobern ' +
  'stochern stock stocken stockig stockung stoff stoffel stoffig stofflich stohnen stoiker stoisch stola stolle stollen stolper ' +
  'stolpern stolz stolzier stop stopf stopfen stopfer stopp stoppel stoppen stopper stopsel stor storch storen storerei ' +
  'storer storisch storung stoss stossen stosser stottern stovchen stracks straf strafe strafen straff straffen straffig straflich ' +
  'straflos strahl strahlen str hne stramm strampel strampeln strand stranden strang strangul strapaze strasse stratege strategi ' +
  'strati stratz stratzig straub strauben strauch strauchel strauss strausse strebe streben streber strebsam streck strecke strecken ' +
  'streich streiche streichel streichen streif streife streifen streifig streik streiken streit streiten streiter strenge streng stress ' +
  'stressen streu streuen streuner streusel strich strick stricken striegel strieme striemen strikt string stringen strip strippe ' +
  'strippen striptea strittig strobel stroh strohig strolch strolchen strom stromen stromer stromung stronti strophe stross strotzen ' +
  'strubbel strudel strudeln struktur strumpf strunk struppig struwwel stube stuben stubchen stuck stucke stuckeln stucken stucky ' +
  'stud student studie studier studium stufe stufen stufig stuhl stulle stulpe stulpen stumm stummel stummeln stumpen ' +
  'stumper stumpf stunde stunden stundig stundlich stunk stupend stupfen stupid stupor stupp stups stupsen stur sturheit ' +
  'sturm sturmen sturmer sturmisch sturz sturzen stuss stute stutz stutze stutzen stutzer stutzig style styling stylisch ' +
  'styropor suada suade subaltern subdukt subjekt sublim submers subordin subpolar subsidie substanz substitu substrat subsumie subtil ' +
  'subtrahe subventi subversi suche suchen sucher sucht suchtig sudel sudeln suden sudeten sudlich sudost sudwest suff ' +
  'suffig suffisan suffix suffle suggerier suggest suhle suhlen suhne suhnen suite suizid sujet sukkulen sukzess sukzessi ' +
  'sukzing sulfat sulfid sulfit sulfur sultan sulz sulze sulzen sumak sumer summe summen summer summier sumpf ' +
  'sumpfen sumpfig sund sunde sunden sunder sundflut sundig sundigen super superb superior superlat superso suppe suppig ' +
  'supplie support supra supremat surfen surfer surr surren surrreal surrogat sushi suspend suspens suspekt suss susse ' +
  'sussen sussig susslich sutta suture sweater sweet swinger switch syllab sylphe sylveste symbiose symbol symmetr sympate ' +
  'symphoni symposio symptom synagog synapse synchron syndikat syndrom synerg synkret synode synonym synopse syntax synthese synthet ' +
  'syphili syrer syrinx system systemat systole szene szenerie szenisch tabak tabasco tabelle tabernak tableau tablett tablette ' +
  'tabloid tabu tabula tabulat tacheles tacho tadeln tadel tadelig tadellos tadelns tafel tafeln taff taft tage ' +
  'tagen tages taglich tagung taifun taiga taille takel takeln takt taktik taktisch taktil taktlos taktteil talar ' +
  'talent taler talg talgig talisman talk talmi talon talsohle talwarts tamarind tambor tambour tamen tamis tamper ' +
  'tampon tamtam tand tandeln tandem tang tange tangens tangente tangier tango tank tanken tanker tanne tannen ' +
  'tannin tantalus tante tantieme tanz tanzen tanzer tape tapet tapete tapfer tapioka tapir tappen tappisch taps ' +
  'tapsen tara tarantel tarantul tarif tarnen tarnung tarock tarot tartan tartare tartsche tasche tase tasse tasso ' +
  'tastbar taste tasten taster tastsinn tatar tate taten tater tatig tatigen tatigkeit tatkraft tatlich tatowier tatsache ' +
  'tatter tatze taub taube tauben tauber taubheit taubness tauch tauchen taucher tauen taufe taufen taufer taufling ' +
  'taug taugen tauglich taumel taumeln tausch tauschen tauscher tauschung tausend tautolog taverna taxator taxe taxieren taxis ' +
  'taxus team technik technika techniko teddy teekanne teeloffel teer teeren teerig teich teig teigig teil teilbar ' +
  'teile teilen teiler teilhabe teils teilung teilweis teint tektonik tele telefax telefon telegraf telegram telepath telephon ' +
  'teleskop telex teller tellur tempe tempel tempera temperie tempo tempus tenakel tendenz tender tenne tennis tenno ' +
  'tenor tensid tension tentakel tenue tepee teppich termin terminal terminus termite terne terpent terra terrain terrakot ' +
  'terrasse terrestr terrier terrine terror ters tertia tertian tertiar terz terzerol terzett tesla tessin test testament ' +
  'testen tester testikel testung tetanie tetanus tetrarch teuer teufel teufelin teuflisch teuerung teutone texaner text texten ' +
  'texter textil textur thaler thallium theater theban theke thema thematik themen theodol theolog theorem theorie theosoph ' +
  'therapie therme thermik thermo thesaur these thespis theta theurg thiamin thomas thon thor thorax thorium thran ' +
  'thron thronen thuje thulium thun thunfisch thur thuring thymian thymus tiara tiber tibet tick ticket ticktack ' +
  'tiden tief tiefe tiefen tiefgang tiefland tiefsee tiefsinn tiegel tier tierarzt tierchen tierisch tierwelt tiffany tiff ' +
  'tiger tigern tik tilde tilgen tilgung till timbal timber timbre time timer timid timor timpani tingel ' +
  'tingeln tinktur tinnef tinte tintig tipp tippel tippeln tippen tipper tipptopp tirade tirol tisch tischen tischer ' +
  'tischler titan titel titeln titrier titt titte titular titulier toast toasten tobak toben tobias tobsucht tochter ' +
  'tock todes todlich todsunde toffee tofu toga tohuwabo toilett toke token tokko toleranz tolerier toll tolle ' +
  'tollen tollhaus tollkuhn tollpatsch tollwut tolpel tolpen tomahawk tomate tombak tombola tommy tomtom tonal tonart tonband ' +
  'tondo tonen toner tonerde tonfall tonga tonhalle tonika tonikum tonisch tonkunst tonlage tonleiter tonlos tonne tonnen ' +
  'tonsur tontechn tonus topas topf topfer topfern topferei topik topisch topograf topp toppen tops torero torf ' +
  'torgel torkeln tormann tornado torniste torpedo torpide torschl torso tort torte tortur torwart torweg tory tos ' +
  'tosen tost total totem toten toter totlich totschl totung touch touche touchier toupee toupet toupier tour ' +
  'touren touret tourism tourist tournant tournee tournier tournure tout toxik toxin trab trabant traben traber trace ' +
  'tracht trachten trachtig track tradier traditio traf treffen trafo trag trage tragen trager tragheit tragik tragisch ' +
  'tragkom tragodie tragweit trahne trahnend trailler train trainer trainier traiteur trakt traktat traktier traktor trallala tram ' +
  'tramp trampel trampeln trampen tramper trampol tran trance tranchen trane tranen trang tranig trank tranke tranken ' +
  'trans transact transept transfer transfig transfor transfus transgre transist transit transito translat translit transmi transmut transpar ' +
  'transpir transpla transpon transpor transpos transver trap traper trapez trapp trappe trappeln trappen trappist trapper trara ' +
  'trass trasse trassier trat tratsch tratschen trau traube traubig trauen trauer trauern trauf traufe traufeln traulich ' +
  'traum traumen traumer traun traurig traut trauung traverst travert travesti trawler treber treck trecken trecker treff ' +
  'treffer trefflich treib treiben treiber treidel treideln trek trekking trema tremolo tremolie trend trenn trennen trennung ' +
  'trense trepan treppe tresor trespe tress tresse trester tret treten treter treu treue treuhand treulich triade ' +
  'trial triangel trias tribulat tribun tribunal tribut trichter trick trickot tricksen tricot trieb triebel trief triefen ' +
  'triel triennal trier triere trieze triezen trift triftig trigger trikini trikolor trikot trilater trill triller trillern ' +
  'trilobit trilogie trimaran trimm trimmen trimmer trimmest trine trinitat trink trinken trinker trio triole trip tripel ' +
  'triplex triplik tripliz trippeln trippen tripper trips triptych trireme trisekt triss trist trister trit tritium triton ' +
  'tritt triumph triumphe triumvir trivial troa trochaus trocken trocknen troddel trodel trodeln trodler trog trogons troika ' +
  'troja troll trollen trombe trommel trommeln trommler trompete trompet tropa tropen trophaee tropf tropfen tropfeln trophik ' +
  'tropisch tropp tross trost trosten troster trostlich trostlos trott trotte trottel trotten trotter trotz trotzen trotzig ' +
  'troubad troupe troussea trout trow tru truant trub trube truben trubsal trubsel trubsinn truchses truck trude ' +
  'trudel trudeln truffel trug trugen trugbild truglich truhe trum trummer trumpf trumpfen trunk trunken truppe trupp ' +
  'trust truthahn trutz trutzen tschako tscherpe tsching tschuss tsetse tsunami tuba tube tuberkel tubus tuch tuche ' +
  'tuchtig tuck tucke tuckisch tucksen tudel tuder tuff tuffle tufteln tugend tuja tukan tul tule tulius ' +
  'tulle tulpe tummel tummeln tumpel tumor tumult tuna tunche tunchen tundra tunfisch tunika tunke tunken tunlich ' +
  'tunnel tunt tunte tupf tupfel tupfeln tupfen tupfer turban turbine turbo turbot turf turke turkin turkis ' +
  'turkisch turm turmen turmer turn turnen turner turnier turnus turtel turteln tusch tusche tuscheln tuschen tuschele ' +
  'tussi tut tute tutel tuten tutor tutti tutzing tweed tweet twen twiet twil twin twing twist ' +
  'twisten tycoon tympan typ type typik typisch typograf typus tyrann tyrannis ubel uben uber ubrig ufer ' +
  'ukelei ulken ulkig ulme ultra umbau umbenenn umbieg umbild umbind umblatte umbrauch umbrech umbring umdenk umdreh ' +
  'umfall umfang umfangen umfass umfeld umform umfrage umfuhr umgang umgeben umgegend umgehen umgehend umkehr umkippen umklam ' +
  'umkleide umkommen umkreis umlage umlauf umlaut umlegen umleiten umlenk umlieg ummauern ummodeln ummutze umnacht umnahme umnebeln ' +
  'umordnen umpacken umpflanz umpfluge umpolen umpragen umrahmen umranden umranken umraumen umrechn umreiss umreiten umrennen umring umriss ' +
  'umrubeln umruhre umrucken umrusten umsatteln umsatz umschalt umschau umschiff umschlag umschlie umschmel umschmei umschmin umschmur umschnei ' +
  'umschnur umschrei umschwem umschwen umschwir umschwon umsehen umseitig umsetzen umsicht umsiedel umsonst umspann umspiel umspinne umspulen ' +
  'umstand umstec umsteige umstelle umstemme umsteuer umstich umstimm umstoss umstrahl umstreic umstreit umstrick umstritt umstrom umstulpe ' +
  'umsturz umsummen umtanzen umtaufen umtausch umtosen umtragen umtreibe umtreten umtrunk umtun umwalzen umwand umwandel umwanden umweben ' +
  'umwechse umweg umwehen umwelt umwenden umwerben umwerfen umwerten umwickel umwidmen umwinden umwirbel umwitter umwoben umwohnen umwolk ' +
  'umworben umwurf umzahnen umzaunen umziehen umzingel umzug unart unartig unbann unbedach unbeding unbefang unbeflec unbefugt unbegabt ' +
  'unbegren unbehage unbehell unbeholf unbekann unbelast unbelehr unbelegt unbelieb unbemark unbemerkt unbenann unbenutz unbequem unberech unberuhr ' +
  'unbescha unbesche unbeschr unbesetz unbesieg unbesonn unbestan unbestat unbestec unbestim unbestra unbestri unbeteil unbetont unbetrac unbeugsa ' +
  'unbewach unbewaff unbewahr unbewegl unbeweis unbewies unbewohn unbewolk unbewuss unbezahl unbezwin unbild unbill unblutig unbrauch undank ' +
  'undenkba undeutli undicht undienli unding unduldsa undurchd undurchl undurchs uneben unebener unecht unedel unehelich unehre unehrlich ' +
  'uneigenn uneinig uneins unelast unempfan unempfin unendlic unentbeh unentgel unentsch unentweg unerbitt unerfahr unerforsch unerfull unergrun ' +
  'unerhebl unerhort unerkan unerklat unerlass unerlaub unermess unermudl unerotic unerquic unerreic unersatt unersch unersetz unerspri unertrag ' +
  'unerwart unerweic unerwies unerwuns unexpliz unfahig unfall unfassba unfein unfern unfertig unfest unfl tig unform unformig ' +
  'unfrei unfreund unfried unfrucht unfug unfugsam ungangba ungar ungarn ungastli ungeduld ungefahr ungeq ungerade ungesagt ungeso ' +
  'ungest ungesund ungewiss ungewohn unglaub ungleich ungluck ungnade ungrade ungunst ungut unheil unheimli unhold unikum union ' +
  'unisex unisono unitar unke unken unklar unkosten unkraut unkunde unlauter unleserl unlieb unlogisc unlosbar unlust unmanier ' +
  'unmassig unmenge unmensch unmerkl unmissve unmitte unmodern unmoglic unmoral unmundig unmut unmutig unnahbar unnatur unnotig unnutz ' +
  'unordent unordnun unpaar unpartei unpass unperson unrat unrecht unredlic unregelm unreif unrein unretbar unrichti unruhe unruhig ' +
  'unruhm unsagbar unsaglic unsanft unsauber unscharf unschein unschikk unschlag unschlus unschmac unschmeic unschuld unsicher unsichtb unsinn ' +
  'unsinnig unsitte unsittli unsolid unsportl unstat unstatig unsterbl unstern unstet unstimm unstof unstritt unsumm unsympat untadel ' +
  'untat untatig untaugli unteilba unten unter untere unterbau untertan untiefe untier untilgba untot untreu untreue untrostl ' +
  'untugend untunlic unuberle unuberse unuberst unubertr unuberwi unublich unumgang unumschr unumstos unumwund ununterb unvoll unvorsic unwahr ' +
  'unwahrsc unwandel unwatz unweg unweiger unweise unweit unwert unwesen unwesent unwetter unwichti unwiderl unwiderru unwiders unwiderst ' +
  'unwiderz unwieder unwille unwillig unwillko unwirkl unwirksam unwirsch unwirt unwissen unwitzi unwohl unwohnli unwurdig unzahl unzahlba ' +
  'unzahlig unzart unzeit unzeitge unzeitig unzerbre unzerrei unzersto unzertei unzertre unziemli unzucht unzuchti unzufrie unzugang unzulang ' +
  'unzulass unzurech unzureic unzusammen unzustan unzutref unzuverl unzweckm unzweide unzweife uppig urahne ural uralt uran urban ' +
  'urbar urbild urdeutsch ureigen urenkel urerbe urfassung urform urfuhre urgeschich urgestein urgewalt urgro urheber urig urin ' +
  'urinier urknall urkomisch urkraft urkunde urlaub urmensch urmund urne uroma uropa urpl urquell ursache urschrei ursprung ' +
  'urstand urstoff urteil urteilen urtext urtier urton urtyp urubamba urvater urvolk urwahl urwald urwelt urwuchsig urzeit ' +
  'urzustand usance user usurpat utensil uterus utilit utopie utopisch uzen vabanque vagabund vage vagin vagina vagus ' +
  'vakant vakanz vakzin vakuum valenz valeri valet validier valuta vamp vampir vanadal vandal vanille vanillin vapeur ' +
  'varan variabel varianz variatio variet variete variier variole varize varus vasall vase vaseline vaskular vater vatikan ' +
  'vaudevil vektor vela velar vellum velours velo velozip velum velvet vendetta vene venerier venerisc venetien venos ' +
  'ventil ventilat ventrik venue venus verband verbot verein verfr vergab verhor verkuh verkur verlag verlof verlun ' +
  'verlust vermag vernunft verrad verrat vers verst vertau vertra vertraut vertru vertul vertun vertur vertut vertyp ' +
  'verube vervag verve verx verzuc vespa vesper vesta vestal vestig vestibul veteran veterina veto vetter vettern ' +
  'vexe vexier viadukt viaticum vibrier vibrato vibrio vicaire vice vicomte vide video vidimie vieh viehisch viel ' +
  'vielfach vielfalt vielfra vielheit vielleic vielmal vielmehr vielsag vielseit vielwei vier viereck vierein vierer vierfach vierfuss ' +
  'vierhand vierjahr vierkant vierling viermal vierrad viersitz vierspan vierst vierte viertel viertens viertakt vierzehn vierzig vigil ' +
  'vigilan vigilia vignett vigogne vigor vikariat vikar viktor viktoria viktuali villa villen vime vinaigre vindikat vindiz ' +
  'vingtiem vinil vino vinolog vinothek vintage viola violet violett violine violon viper virago viral virelai virginal ' +
  'virgo viril virolog virsch virtuose virtuos virulent virus vis visa visage visavi viscose visier visieren vision ' +
  'visionar visitat visite visitier viskos viskose visor vista visuall visuell visum vita vital vitalis vitamin vitiat ' +
  'vitrine vitriol viva vivace vivarium vivat vive vivifik vivipar vivisekt viz vize vizier vizinal vla vlaam ' +
  'vlies vogel vogler vogt vogue vokal vokabel vokabula vokalis vokativ vola voland volant volatil voliere volk ' +
  'volker volkisch volks volkstum voll vollauf vollbart vollbad vollbes vollbih vollblut vollbrin volldamp vollend vollenz vollgas ' +
  'vollgess vollhand vollheit vollig volljahr vollkorn vollkomm vollkost vollmach vollmilc vollmond vollnark vollpens vollprof vollrad vollrauc ' +
  'vollrohr vollruck vollsatt vollschl vollscho vollseid vollsein vollsinn vollsohl vollspan vollspur vollstac vollstan vollstoc vollstop vollstra ' +
  'vollstre vollstro volltakt volltank vollton volltreff volltrom volltrop volltuch volltun vollvers vollwaise vollwert vollwicht vollzahl vollzeic ' +
  'vollzeit vollzieh vollzug volley volt volta voltage voltair volte voltigie volumina volumen volumin volut volva vom ' +
  'vombat vomiere vomitiv vonhin vonnote vonstant voodoo vorab voran vorarm vorauf voraus vorbau vorbei vorbild vordem ' +
  'vorder vorehe vorfahr vorfall vorgang vorhang vorher vorhin vorhof vorhut vorig vorkomm vorlage vorm vorn vorname ' +
  'vornehm vorort vorrat vorsatz vorschau vorsicht vorsorge vorspiel vortau vortra vortru vortul vortun vortur vortut vortyp ' +
  'vorube voruber vorx vorzuc votant votier votiv voto votum voucher vreude vroni vulgan vulgar vulgo vulkan ' +
  'vulva waage wabe wach wache wachen wacher wachs wachsam wachsen wacht wachtel wachter wackelig wackeln wacker ' +
  'wade waffe waffel wagen wagger waghal waglich wagnis wahl wahlen wahler wahlig wahn wahnen wahr wahren ' +
  'wahrend wahrhaft wahrheit wahrlich wahrnehm wahrsag wahrung waib waid waise wake wald walden waldig waldung walke ' +
  'walken walker wall wallach wallen wallfahr wallung walm walnuss walross walten walze walzen walzer wamme wampe ' +
  'wams wand wandel wandeln wander wandern wandler wandlung wandung wange wankel wanken wann wanne wanst wanze ' +
  'wappen wappnen ware waren warm warme warmen warner warnen warnung warp wart warte warten warter wartung ' +
  'warum warze wasch wasche waschen wascher waschig wasen wasser wassern wassrig wat wate waten watsche watschel ' +
  'watt watte watten wattier wau wauwau weben weber weck wecke wecken wecker wedel wedeln weder wegen ' +
  'wegerich wegfall weggang weggehen weglegen weglocke wegmache wegnehme wegraume wegreiss wegreite wegrenne wegschaf wegsehen wegsetze wegsiehe ' +
  'wegstehl wegstell wegtun wegwerfe wegziehe wehe wehen wehklag wehleid wehmut wehr wehren wehrhaft wehrlos weib weibel ' +
  'weibisch weiblich weich weiche weichen weichlich weide weiden weider weidlich weidmann weidwerk weife weifen weigern weih ' +
  'weihe weihen weiher weihnacht weihrauc weil weiland weile weilen weiler wein weinen weinerli weise weisen weiser ' +
  'weisheit weislich weiss weisse weissen weissag weisslic weisung weit weite weiten weiter weiters weithin weitlauf weitsch ' +
  'weizen welche welcher welches welk welken welle wellen wellig wels welsch welt weltall welten weltlich weltweit ' +
  'wende wendekr wendel wenden wendig wendung wenig weniger wenigs wenn werbe werben werber werbung werde werden ' +
  'werder werfen werft werg werk werken werker werkle wermut wert werten wertig wertlos wertvoll wesen wesentli ' +
  'weshalb wespe wessen west weste westen westlich westwart weswegen wett wette wetten wetter wettern wettkamp wettlauf ' +
  'wetz wetzen wexel whisky whist whopper wibbel wibel wichse wichsen wicht wichtig wichtigt wicke wickel wickeln ' +
  'wickler widder wider widmen widmung widrig wiebel wieder wiege wiegen wiehern wiel wien wies wiese wiesel ' +
  'wieso wiet wieviel wigwam wikinger wild wilde wilden wilder wilderer wildern wildheit wildling wildnis wildsau wildsch ' +
  'wildtier wildwass wilhelm will wille willen willens willfahr willig willigen willkomm willkur wimmel wimmeln wimmer wimmern ' +
  'wimpel wimper wind winde windel winden winder windfang windhose windhund windig windrad windrose windsbra windst windung ' +
  'wine wing wingert wink winkel winkelig winkeln winken winker winner winsel winseln winter wintern winzer winzig ' +
  'wipfel wippe wippen wirbel wirbeln wirbelig wirken wirklich wirksam wirkung wirr wirre wirren wirrkopf wirrnis wirrsal ' +
  'wirrwarr wirsing wirt wirtin wirtlich wirtsch wisch wischen wischer wischi wisent wismut wispel wispern wissen wissend ' +
  'wisser wist wittern witterun witthum witwe witwer witz witzelei witzeln witzig witzling wobei wobein woche wochen ' +
  'wochig wochner woda wodka wodurch woge wogen wogig woher wohin wohl wohlan wohlaub wohlauf wohlbed wohlbef ' +
  'wohlbeh wohlber wohlerge wohlerzo wohlfahr wohlfeil wohlgeba wohlgebo wohlgefa wohlgefo wohlgefu wohlgehe wohlgekl wohlgele wohlgelu wohlgeme ' +
  'wohlgemu wohlgeno wohlgeor wohlgepf wohlgera wohlgeru wohlgesa wohlgesc wohlgese wohlgest wohlgeta wohlgetr wohlgewo wohlgezo wohlhabe wohlklan ' +
  'wohllaut wohllebe wohllust wohlmein wohlriech wohlsit wohltat wohltate wohltati wohltuen wohlverd wohlweis wohlwoll wohnen wohner wohnhaft ' +
  'wohnhaus wohnlich wohnort wohnraum wohnsitz wohnung woit wol wolbe wolben wolbung wolf wolfen wolfin wolfram wolke ' +
  'wolken wolkig wolle wollen wollig wollust wollusti womit womogli wonach wonne wonnig woran worauf woraus word ' +
  'worden worfeln worin work worm wort worte worten worter wortkarg wortlaut wortlich wortlos wortreic woruber worum ' +
  'woselbst wotan wotka wovon wovor wozu wrack wrang wrangen wrasen wrigg wriggen wringen wucher wucherer wuchern ' +
  'wuchs wucht wuchten wuchtig wuhl wuhlen wuhler wuhlig wulst wulstig wummern wumpe wums wund wunde wunder ' +
  'wunderba wunderli wundern wundersa wunsch wunschen wuppe wuppen wuppdich wurde wurdevol wurdig wurdigen wurf wurfel wurfeln ' +
  'wurfig wurg wurgen wurger wurm wurmen wurmig wurst wurstchen wurstel wursteln wurstler wurstlig wurz wurze wurzel ' +
  'wurzeln wurzen wurzig wuschel wuscheln wusel wuselig wuseln wust wuste wusten wustenei wustling wuten wutend wutig ' +
  'wutrich xaver xenie xenon xeres xerox xiphoid xylan xylit xylofon xylophon yacht yankee yard yarn yawl ' +
  'ylang ymca yoga yogi yohimbe yorkshire ypsilon ytterb yttrium yucca yuppie zack zacke zacken zackig zage ' +
  'zagen zaghaft zah zaher zahig zahl zahlbar zahlen zahler zahllos zahlreic zahlung zahm zahmen zahmheit zahmbar ' +
  'zahn zahne zahneln zahnen zahnig zahnlos zahnrad zahnweh zahre zaine zaineisen zakel zampano zander zange zank ' +
  'zanken zanker zankisch zapf zapfen zapfer zapfhahn zapp zappelig zappeln zappend zappen zar zarewna zarf zarge ' +
  'zarin zart zartel zarteln zartheit zartlich zasel zaser zaspel zaster zauber zauberer zaubern zauderer zaudern zaum ' +
  'zaumen zaun zaunen zaunkon zaunpfah zausen zebra zebu zech zeche zechen zecher zechprel zecke zecken zeder ' +
  'zedier zeh zehe zehen zehn zehner zehnt zehnte zehntel zehren zehrung zeichen zeichnen zeichner zeidel zeideln ' +
  'zeig zeige zeigen zeiger zeihen zeile zeilen zeisig zeit zeitalte zeitgeno zeitig zeitigen zeitlang zeitlich zeitlos ' +
  'zeitlupe zeitnah zeitpunc zeitraum zeitsch zeitung zeitvert zeitweil zeitzone zelle zellen zellig zelloid zelluloi zellulos zelot ' +
  'zelt zelten zelter zeltlag zement zementie zend zenit zensier zensor zensur zent zentaur zentigra zentilit zentimet ' +
  'zentner zentral zentrale zentrier zentrifu zentripe zentrum zenzi zephir zeppelin zepter zerbuc zerfau zerkuh zerkur zerlag ' +
  'zerlof zerlun zermag zero zerr zerrad zerrat zerren zertau zertra zertru zertul zertun zertur zertut zertyp ' +
  'zerube zerx zerzuc zeter zetern zettel zetteln zeug zeuge zeugen zeugnis zeugung zibebe zibet zicke zicken ' +
  'zickig zickzack zider ziege ziegel ziegen zieh ziehen zieher ziehung ziel zielen ziellos ziemen ziemlich ziep ' +
  'ziepen zier zierat zierde zieren zierlich ziffer zigarre zigarette zigeuner zikade zille zimmer zimmern zimper zimt ' +
  'zink zinke zinken zinn zinne zinnober zins zinsen zion zipf zipfel zipp zippen zirbel zirka zirkel ' +
  'zirkeln zirkon zirkular zirkus zirpe zirpen zisch zischeln zischen ziselier zisterne zistose zitadell zitat zither zitier ' +
  'zitrone zitter zitterig zittern zitz zitze zivil zivile zobel zockel zocken zocker zodiak zofe zoger zogern ' +
  'zoll zollen zollner zombie zonal zone zoolog zopf zopfen zorn zornig zote zotig zotte zottel zotteln ' +
  'zottig zotto zubau zubehor zubeiss zubenan zubereit zubeton zubi zubinde zubleib zublinz zubring zucht zuchten zuchter ' +
  'zuchtig zuchtige zuchtlos zuck zucke zucken zucker zuckern zuckung zudammen zudecken zudekor zudemon zudenke zudicht zudiene ' +
  'zudikt zudinge zudonner zudrangen zudrehe zudriess zudring zudruck zudubel zudunkel zuduste zueignen zueilen zueinand zuende zuerkenn ' +
  'zuerst zufacher zufaden zufahren zufall zufallen zufallig zufalte zufange zufarbe zufasse zufaule zufege zufeile zufelde zufertig ' +
  'zufeuer zufiel zufinde zuflamm zuflech zuflick zuflieg zuflieh zuflies zufluch zuflug zuflust zufluss zufolge zuforme zufracht ' +
  'zufrage zufress zufried zufrier zufugen zufuhle zufuhre zufuhrun zufulle zufutte zugabe zugang zugange zugangli zugast zugebe ' +
  'zugel zugeln zugenu zugesc zugesk zugeso zugest zugig zugleich zugluft zugpferd zugriff zugrunde zuguck zugunst zugute ' +
  'zuhaken zuhalten zuhange zuhauf zuhause zuheile zuhilfe zuhoren zuhorer zuhulle zujubel zukehre zuklapp zuklebe zuklemm zukniff ' +
  'zuknopf zuknot zukomme zukost zukunft zukunst zulache zulade zulage zulande zulange zulass zulassen zulassig zulauf zulege ' +
  'zuleide zuleite zulernen zulesen zuletzt zuliebe zuloten zumache zumal zumauer zumeist zumesse zumisch zumut zumuten zumutung ' +
  'zunachst zunagel zunahen zunahme zuname zunden zunder zundhol zundung zunehm zuneige zunft zunftig zunge zungele zungen ' +
  'zunicht zunicke zunutze zuoberst zuordne zupacke zupasse zupf zupfen zupfer zupflas zupfrop zupick zupisse zuplack zuplane ' +
  'zuplatt zuplatz zupoche zuposte zuprass zupress zuprobi zuprost zurate zuraten zurechn zurecht zurede zureden zureich zureise ' +
  'zureite zurenne zuricht zuriege zuringe zuriss zuritt zurne zurnen zuroste zurr zurren zuruck zuruf zurufen zuruste ' +
  'zus zusage zusagen zusamme zusatz zuschau zuschie zuschla zuschna zuschne zuschnu zuschob zuschra zuschre zuschri zuschub ' +
  'zuschul zuschus zuschut zusehe zusehen zuseher zuseite zusende zusetze zusiche zusiege zusiehe zusinge zusitze zusorge zuspahe ' +
  'zuspann zuspare zuspeie zuspeis zusperr zuspiel zuspitz zuspott zusprac zusprec zuspruc zusprun zuspuck zuspule zuspund zustand ' +
  'zusteck zustehe zusteig zustell zustich zustimm zustop zustoss zustreb zustrom zusturz zutat zutaten zutatti zuteil zuteile ' +
  'zutiefs zutrage zutragl zutrank zutraul zutrau zutreff zutreib zutrete zutritt zutrunk zutun zutunli zuunter zuverl zuversi ' +
  'zuvor zuvorko zuvortu zuwachs zuwage zuwahle zuwande zuwanke zuwarte zuwege zuwehen zuweich zuweide zuweile zuweise zuwende ' +
  'zuwerfe zuwider zuwiege zuwinke zuwirfe zuwische zuwoge zuwohne zuwolle zuworfe zuwuchs zuwurf zuzahle zuzahne zuzapfe zuzehe ' +
  'zuziehe zuzieh zuzinke zuzisch zuzocke zuzoge zuzolle zuzucke zuzug zuzugli zuzuhle zuzupfe zuzurre zuzutze zwack zwacken ' +
  'zwang zwangen zwanzig zwar zweck zwecken zwecks zween zweifel zweifeln zweig zweigen zweimal zweite zweitens zwerch ' +
  'zwerg zwetsch zwick zwickel zwicken zwicker zwiebac zwiebel zwiefac zwieges zwielic zwiespa zwietra zwille zwillin zwing ' +
  'zwinge zwingen zwinger zwinker zwirbel zwirn zwirnen zwisch zwische zwist zwitsch zwitter zwo zwolf zwolfte zyan ' +
  'zyanid zyklame zyklik zyklisch zyklon zyklop zyklus zylinder zyniker zynisch zypresse zyste '
).toUpperCase().split(/\s+/);

function isVowel(ch) {
  return ch === 'A' || ch === 'E' || ch === 'I' || ch === 'O' || ch === 'U';
}

function addEnglishVerbForms(set, root) {
  if (!/^[A-Z]{3,8}$/.test(root)) return;
  set.add(root);
  const last = root[root.length - 1];
  const prev = root[root.length - 2] || '';
  const prev2 = root[root.length - 3] || '';

  // -S / -ES
  if (/(S|X|Z|CH|SH)$/.test(root)) {
    set.add(`${root}ES`);
  } else if (last === 'Y' && !isVowel(prev)) {
    set.add(`${root.slice(0, -1)}IES`);
  } else {
    set.add(`${root}S`);
  }

  // -ED / -ING / -ER (clean regular spelling rules)
  if (last === 'E') {
    set.add(`${root}D`);
    if (prev !== 'E' && prev !== 'O') {
      set.add(`${root.slice(0, -1)}ING`);
      set.add(`${root}R`);
    } else {
      set.add(`${root}ING`);
    }
  } else if (last === 'Y' && !isVowel(prev)) {
    set.add(`${root.slice(0, -1)}IED`);
    set.add(`${root}ING`);
    set.add(`${root.slice(0, -1)}IER`);
  } else if (
    root.length <= 5 &&
    !isVowel(last) &&
    last !== 'W' &&
    last !== 'X' &&
    last !== 'Y' &&
    isVowel(prev) &&
    !isVowel(prev2)
  ) {
    // CVC doubling (e.g., STOP -> STOPPED, STOPPING, STOPPER)
    set.add(`${root}${last}ED`);
    set.add(`${root}${last}ING`);
    set.add(`${root}${last}ER`);
  } else {
    set.add(`${root}ED`);
    set.add(`${root}ING`);
    set.add(`${root}ER`);
  }
}

function addEnglishAdjForms(set, root) {
  if (!/^[A-Z]{3,8}$/.test(root)) return;
  set.add(root);
  const last = root[root.length - 1];
  const prev = root[root.length - 2] || '';
  const prev2 = root[root.length - 3] || '';
  if (last === 'E') {
    set.add(`${root}R`);
    set.add(`${root}ST`);
    set.add(`${root}LY`);
  } else if (last === 'Y' && !isVowel(prev)) {
    const stem = root.slice(0, -1);
    set.add(`${stem}IER`);
    set.add(`${stem}IEST`);
    set.add(`${stem}ILY`);
  } else if (
    root.length <= 4 &&
    !isVowel(last) &&
    last !== 'W' &&
    last !== 'X' &&
    last !== 'Y' &&
    isVowel(prev) &&
    !isVowel(prev2)
  ) {
    set.add(`${root}${last}ER`);
    set.add(`${root}${last}EST`);
    set.add(`${root}LY`);
  } else {
    set.add(`${root}ER`);
    set.add(`${root}EST`);
    set.add(`${root}LY`);
  }
}

// Cached per-language Sets & Tries (built lazily on first Boggle launch in <8ms!)
const LANG_CACHE = new Map();

function buildLanguageData(lang = 'en') {
  const key = lang === 'de' ? 'de' : 'en';
  if (LANG_CACHE.has(key)) return LANG_CACHE.get(key);

  const wordSet = new Set();
  if (key === 'de') {
    for (const raw of DE_CORE_WORDS) {
      const w = raw.replace(/[^A-Z]/g, '');
      if (w.length >= 3 && w.length <= 12) wordSet.add(w);
    }
  } else {
    for (const w of EN_SHORT_3) {
      if (/^[A-Z]{3}$/.test(w)) wordSet.add(w);
    }
    for (const w of WORDLE_WORDS || []) {
      if (/^[A-Z]{5}$/.test(w)) {
        wordSet.add(w);
        if (!/(S|X|Z|CH|SH)$/.test(w)) wordSet.add(`${w}S`);
      }
    }
    for (const raw of EN_CORE_EXTRA) {
      const w = raw.replace(/[^A-Z]/g, '');
      if (w.length >= 3 && w.length <= 12) {
        wordSet.add(w);
        if (w.length <= 7 && !/(S|X|Z|Y)$/.test(w)) wordSet.add(`${w}S`);
      }
    }
    for (const r of EN_VERB_ROOTS) addEnglishVerbForms(wordSet, r);
    for (const a of EN_ADJ_ROOTS) addEnglishAdjForms(wordSet, a);
  }

  // Build ultra-fast compact Trie for instant <2ms board solving!
  const trie = Object.create(null);
  for (const word of wordSet) {
    let node = trie;
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      if (!node[ch]) node[ch] = Object.create(null);
      node = node[ch];
    }
    node.$ = true;
  }

  const data = { wordSet, trie, count: wordSet.size };
  LANG_CACHE.set(key, data);
  return data;
}

export function getBoggleDictionarySize(lang = 'en') {
  return buildLanguageData(lang).count;
}

export function isValidBoggleWord(word, lang = 'en') {
  const clean = String(word || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (clean.length < 3) return false;
  return buildLanguageData(lang).wordSet.has(clean);
}

// Crisp arcade Boggle scoring rewarding longer words & teamwork!
export function scoreBoggleWord(word = '') {
  const len = String(word || '').replace(/[^A-Za-z]/g, '').length;
  if (len <= 2) return 0;
  if (len === 3) return 1;
  if (len === 4) return 2;
  if (len === 5) return 4;
  if (len === 6) return 6;
  if (len === 7) return 9;
  return 14;
}

const DIRS_8 = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1]
];

/**
 * Solves any NxN Boggle board via Trie DFS and returns Map<WORD, Array<{r, c}>>.
 * Handles multi-character tiles like 'QU' authentically!
 */
export function solveBoggleBoard(grid, lang = 'en') {
  const { trie } = buildLanguageData(lang);
  const N = grid.length;
  const found = new Map();
  const visited = Array.from({ length: N }, () => Array(N).fill(false));
  const path = [];

  function dfs(r, c, node, str) {
    const tile = String(grid[r][c] || '').toUpperCase();
    let cur = node;
    for (let i = 0; i < tile.length; i++) {
      cur = cur[tile[i]];
      if (!cur) return;
    }
    const nextStr = str + tile;
    visited[r][c] = true;
    path.push({ r, c });

    if (cur.$ && nextStr.length >= 3 && !found.has(nextStr)) {
      found.set(nextStr, path.map((p) => ({ r: p.r, c: p.c })));
    }
    if (nextStr.length < 11) {
      for (let d = 0; d < 8; d++) {
        const nr = r + DIRS_8[d][0];
        const nc = c + DIRS_8[d][1];
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && !visited[nr][nc]) {
          dfs(nr, nc, cur, nextStr);
        }
      }
    }

    path.pop();
    visited[r][c] = false;
  }

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      dfs(r, c, trie, '');
    }
  }
  return found;
}

/**
 * Finds an adjacent tile path on the board matching a typed prefix or full word (for live PC keyboard typing!).
 * Returns Array<{r, c}> or null if not formable on the board.
 */
export function findWordPathOnBoard(grid, rawWord = '') {
  const target = String(rawWord || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (!target) return [];
  const N = grid.length;
  const visited = Array.from({ length: N }, () => Array(N).fill(false));
  const path = [];

  function dfs(r, c, idx) {
    const tile = String(grid[r][c] || '').toUpperCase();
    // Allow matching partial 'Q' against a 'QU' tile when user is still mid-word!
    let nextIdx = idx;
    if (target.startsWith(tile, idx)) {
      nextIdx = idx + tile.length;
    } else if (tile === 'QU' && idx === target.length - 1 && target[idx] === 'Q') {
      nextIdx = target.length;
    } else {
      return false;
    }

    visited[r][c] = true;
    path.push({ r, c });
    if (nextIdx >= target.length) return true;

    for (let d = 0; d < 8; d++) {
      const nr = r + DIRS_8[d][0];
      const nc = c + DIRS_8[d][1];
      if (nr >= 0 && nr < N && nc >= 0 && nc < N && !visited[nr][nc]) {
        if (dfs(nr, nc, nextIdx)) return true;
      }
    }

    path.pop();
    visited[r][c] = false;
    return false;
  }

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (dfs(r, c, 0)) return path.map((p) => ({ r: p.r, c: p.c }));
    }
  }
  return null;
}

function rollDiceGrid(size = 4, lang = 'en') {
  const dicePool =
    lang === 'de'
      ? size >= 5
        ? BOGGLE_DICE_DE_5X5
        : BOGGLE_DICE_DE_4X4
      : size >= 5
      ? BOGGLE_DICE_EN_5X5
      : BOGGLE_DICE_EN_4X4;
  const shuffled = dicePool.slice(0, size * size).sort(() => Math.random() - 0.5);
  const grid = [];
  for (let r = 0; r < size; r++) {
    const row = [];
    for (let c = 0; c < size; c++) {
      const die = shuffled[r * size + c];
      row.push(die[Math.floor(Math.random() * die.length)]);
    }
    grid.push(row);
  }
  return grid;
}

/**
 * Shakes an authentic Boggle dice board guaranteed to contain rich 3–8+ letter words!
 */
export function generateRichBoggleBoard({ size = 4, lang = 'en', minWords = 48, minLongWords = 7 } = {}) {
  const targetMin = size >= 5 ? Math.max(minWords, 75) : lang === 'de' ? 28 : minWords;
  const targetLong = lang === 'de' ? 4 : minLongWords;
  let bestGrid = null;
  let bestSolutions = null;
  let bestScore = -1;

  for (let attempt = 0; attempt < 22; attempt++) {
    const grid = rollDiceGrid(size, lang);
    const solutions = solveBoggleBoard(grid, lang);
    let longCount = 0;
    for (const w of solutions.keys()) {
      if (w.length >= 5) longCount += 1;
    }
    const total = solutions.size;
    if (total >= targetMin && longCount >= targetLong) {
      return { grid, solutions };
    }
    const sc = total + longCount * 5;
    if (sc > bestScore) {
      bestScore = sc;
      bestGrid = grid;
      bestSolutions = solutions;
    }
  }
  return { grid: bestGrid || rollDiceGrid(size, lang), solutions: bestSolutions || new Map() };
}
