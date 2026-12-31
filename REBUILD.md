# Rebuild prompt: animated 3D holiday postcard

Copy everything below into the AI coding assistant of your choice. It describes the result, the technique and the checks, so you can rebuild it and swap in your own city.

## Your task

Build one self-contained HTML file that turns a city landmark into an animated postcard and exports it as an endless GIF. No build step, no 3D library, no external requests. Everything on screen is drawn by code: WebGL2 for the scene, a 2D canvas for type and the back of the card.

Work in this order and show me a screenshot after each step: 1. block model, 2. light and materials, 3. build animation, 4. card front and back, 5. GIF export, 6. form.

## What the viewer sees (16 seconds, seamless loop)

| Seconds | What happens |
|---|---|
| 0 to 0.9 | Finished front: landmark in front of the giant city name |
| 0.9 to 1.7 | The building comes apart |
| 1.7 to 5.2 | It assembles itself stone by stone, the tree is built last |
| 5.2 to 6.3 | Windows, tree and market stalls light up at random |
| 6.3 to 8.2 | Slow camera sway, snow |
| 8.2 to 8.9 | The card flips in perspective |
| 8.9 to 15.8 | Back: the message is written, then the signature is drawn stroke by stroke |
| 15.8 to 16.5 | Flip back to the start |

Format: portrait 600 x 750, so it is readable in a chat without opening it.

## Scene

- One unit is about one metre. The model stands on a round base plate, 47 across, top surface at y = 0. The camera looks at it from the front, +z points to the viewer.
- Keep the landmark behind z = 8. In front of it: a decorated tree at (0, 11.9), height 14.6, and two market stalls at x = -9 and x = 9, z = 13.6.
- Keep the total height under 40 so the city name stays readable behind it.

### Block model

Build every landmark from instances, not from one mesh. One instance is 12 floats:

`position xyz, size xyz, yaw, roll, seed 0..1, material, order 0..1, taper`

- `order` controls when the part arrives during the build animation. Use `height / total height * 0.86 + random * 0.14`.
- `taper` shrinks the top of the part: 0 is a box or cylinder, 1 is a pyramid or cone.
- Unit meshes: box, 40-sided cylinder, 5-sided cone without caps (needles), low-poly sphere.

Write these helpers first, all landmarks are made from them:

1. `wall(from, to, y, height, openings)`: rows of stones, every second row offset. For each row cut out the openings, then split what is left into stones about 1.5 long. An opening has centre, width, sill, springing height and a round or pointed arch. Add wedge stones along the arch and one glowing pane behind it.
2. `line(from, to, y)`: cornice.
3. `bar(a, b, thickness)`: a strut between two points. yaw = atan2(-dz, dx), roll = asin(dy / length).
4. `block(x, z, w, d, h)`: tower block with a grid of randomly lit windows.

### Landmark recipes

| City | Recipe |
|---|---|
| Sydney | Christmas in summer, no snow: harbour water between grass and a beach. Opera House on a pink granite podium: shells as fans of ribs that start at one foot point and spread to the ridge, glass front inside. Harbour Bridge behind: two truss arches, hung deck, four granite pylons. Green and cream ferry, sailing boats, palms with light strings, parasols, surfboards, kangaroos |
| Brisbane | Same summer setting. City Hall: long row of columns, gabled portico, copper dome, sandstone clock tower with stepped top. Story Bridge behind with its two peaks, big wheel on the right |
| Tokyo | Lattice tower on four legs in seven alternating bands of orange and white, two decks, antenna. In front the red Kaminarimon Gate with a curved roof and one huge glowing lantern, to the right a five-storey pagoda, stone lanterns, three vending machines, a few dark towers with lit windows and vertical signs |
| Shanghai | River across the front with two boats, promenade with railing and lamps. Behind it the Oriental Pearl Tower (three columns, slanted struts, red glowing spheres), the twisted glass tower, the tower with an opening at the top, the stepped tower with a golden crown, low blocks between them. Window lights come from the shader |
| Beijing | Hall of Prayer for Good Harvests on three round marble terraces with balustrades, stairs in front, red columns with lattice windows, three round roofs of blue glazed tiles with patches of snow, golden finial, red lanterns, plenty of empty space around it |
| Wehlen on the Moselle | Three-quarter view of a river bend: it comes from the front, turns left behind the village. On the outer bank a smooth steep hill from a height function (no steps), with plots whose rows of vines each run uphill at a slightly different angle, dry stone walls, a small hut, conifers on top. White letters WEHLENER SONNENUHR along the slope, lit at night, above them the white sundial on a slate rock. Suspension bridge with two grey-green portals across the river, church of dark rubble stone with a square tower, four corner turrets and a slate spire, one half-timbered house, one stall, excursion boat. Keep the river bank and the slope free |
| Luxembourg | Valley across the front with a small stream and stalls. Adolphe Bridge spanning it: two parallel ribs with a gap, one large and two smaller round arches, small openings above, parapet, lamps and a tram that goes back and forth. Behind it a rocky plateau with lit openings of the casemates, on top the cathedral with three slim slate spires, stepped-gable houses and an obelisk with a golden figure |
| Moselle loop | River as a U that turns at the front, wooded hill at the back of the peninsula. On the peninsula rows of vines and a roofless abbey ruin with empty pointed windows, vineyards on the steep outer bank, village with a pointed church tower on the left, excursion boat following the bend |
| Saar loop | The same U with a forested ridge in the middle, a third of the trees with snow. On the outer bank a round timber lookout tower with a spiral ramp, a treetop path on stilts leading to it |
| OB truck | Long trailer, front wall removed, roof only over the back half so the camera can look in. Left: vision control with multiviewer, colour bars, waveform, vectorscope, RGB parade and a desk with nine camera control panels (buttons, joystick). Middle: gallery with programme, preview and a vision mixer. Right: equipment racks with blinking LEDs. All screens are drawn in the shader. Six people with headsets on swivel chairs. Outside: tractor unit, colour bar wall, three cameras on tripods, flight cases, cable drums, cables to the truck, dish and mast on the roof. Name and livery are invented |
| Football | Small invented stadium without clubs or crests: covered stand with nine rows, pitch with mown stripes and lines in the shader, two goals with nets, floodlight masts, scoreboard reading 20:27, tree next to the pitch. A move of six passes ends with a goal shortly before the card turns over: crowd wave, everybody jumps, confetti, team huddle. Everything is back in place at the end of the loop. Left block: fans in one colour with flares, soft red smoke (blended spheres), waving flags. Three television cameras follow the ball: on a platform in the stand, on a turntable at the halfway line with the operator in the seat, and a stabilised one walking the touchline. Sausage stand with a giant sausage on the roof and a grill |
| How a robot sees Christmas | Living room without a front: wooden floor, two walls, fireplace, tree, gifts, dog on a rug, family at a set table, a small mobile robot in the corner. Build effect: the scene first exists only as laser dots, near to far. Then thin corner frames with sober labels appear (tree 0.98, fireplace 0.97, dinner 0.96, dog 0.93, family 1.00), the dots grow together into the real, warmly lit room. Only the family frame stays |
| Winter wonderland | Faceted mountain range from a height field with ridges, snow by slope, log cabin with smoke, frozen lake with skaters, snowman, sleigh with two reindeer |
| New Year's Eve | The winter village at night with fireworks: rocket, sphere of sparks on a golden-angle spiral, sparks sink and fade. Big word dimmed so the sparks stand out. The same fireworks also work over any other place: raise them above the roofs, and vary shape (sphere, ring, weeping willow) and colour |
| Lunar New Year | Gate with three passages, red columns, curved green glazed roofs, pagoda, plum blossom, strings of lanterns, a goat for 2027 |
| Birthday and thank you | Three ideas, each for both occasions. Street party: the Hauptmarkt in summer with grass, leafy trees, tables under parasols and pennant lines between four poles. In Munich the same party in front of the Frauenkirche, everything red turns Bavarian blue: long tables with benches and mugs, and a maypole striped blue and white with a wreath and guild signs. One thing on an empty white plate: a two-tier cake whose seven candles light up with the lights, or a vase of flowers. The delivery robot, large and facing the viewer, with a balloon tied to a gift or with three big flowers. No snow, no guests on the plate, no sleigh bells in the music, a gift or a flower on the stamp |
| New baby | Empty white plate again, big word HELLO WORLD. A cradle under a slowly turning mobile with stars, a planet and a rocket. A washing line with tiny clothes that swing on their pegs. The delivery robot next to a small one with a bow that hops now and then. A pram on the stamp |
| No city | Small winter village: eight gabled houses in an arc, a chapel with a clock and a pointed roof in the middle. The big word behind it is free text, for example HAPPY HOLIDAYS |
| Munich | Frauenkirche: two brick towers 5.3 wide and 29 high in four storeys, round copper domes made of a sphere, a lantern and a gold ball, gabled front between them, long nave with a steep tiled roof |
| London | Elizabeth Tower: 7 wide, four storeys of narrow pointed windows, wider clock storey with a clock face on each side, belfry, two-stage slate roof. Low wing with buttresses and pinnacles to the right |
| Paris | Eiffel Tower: half-width at height h is 10.4 * (1 - h/36)^2.15 + 0.55. Four legs of four chords each, X bracing on every side, two platforms, arches between the legs |
| Beirut | Traditional house with a triple arch on each upper floor, balconies, red hipped roof. Pigeon Rocks behind it as a distance-field mesh. Use a cedar with flat layers as the tree |
| New York | Brooklyn Bridge tower with two pointed arches, deck and cables running into the distance, tower blocks on both sides |
| San Francisco | Golden Gate Bridge from the side: two stepped towers, parabolic main cables, hangers, truss deck |
| Trier | Porta Nigra: two towers with rounded fronts, three and four storeys, two gateways, rows of arched windows with half columns |
| Trier Christmas market, cathedral | West front of the cathedral: two square towers 6.6 wide, the left one 21 high with a broad pyramid roof, the right one one storey higher with a clock and a slim spire. Round stair turrets with cone roofs at the outer corners, a round apse between the towers. In front: six wooden stalls in an arc, a Christmas pyramid with three rotating tiers, strings of lights, a smaller tree moved to the side so the apse stays visible |
| Trier Christmas market, Hauptmarkt | Tower of St. Gangolf at the back left: cream plaster, ochre corner stones, four corner turrets, slim slate spire. A row of narrow gabled houses, two of them half-timbered. Steipe right of the middle: white, open pointed arcade, three storeys of paired windows, battlements with red caps, very steep hipped roof with dormers. Two houses with curved baroque gables next to it. In front: octagonal mulled wine pavilion with a lantern on the roof and light strings on every ridge, St. Peter's fountain, market cross, four stalls |

Guest for every motif: Santa in a sleigh with four reindeer on an elliptical path. Check the path against all building parts and widen or raise it until nothing collides.

For your own city: name three features that everyone recognises, build those, leave the rest out.

### Tree, animals, vehicles

- Fir: 25 to 30 whorls. Each needle bundle is one slim cone, tilted down, length and droop randomised, darker inside, every eighth with snow. Lights run up in a spiral.
- Organic shapes: write a signed distance function from capsules and ellipsoids joined with a smooth minimum, then turn it into a mesh with surface nets on a grid of about 0.09. Bake four or eight poses for movement.

## Rendering

Passes per frame:

1. Sun shadow map, 2048, orthographic, 12-tap rotated Poisson blur.
2. Sky shadow map from straight above, 1024, very wide blur. This gives soft ambient shadow in niches and under arches.
3. Mirrored scene at half size (flip y, drop everything below the ground) for reflections.
4. Main pass into a multisampled target with two outputs: colour and glow.
5. Glow: blur at one quarter and one tenth of the size, add with a screen blend.
6. Composite over the background picture that already contains the city name.

Light: blue hour. Cool key light about 0.8, blue ambient times the sky shadow, five warm point lights (tree, two stalls, two gates), warm window light that fades with height. Tone-map with an ACES curve, then gamma 2.2.

Materials are procedural with 3D value noise: stone with dark weathering and joints, snow on every upward surface, wet paving that mixes in the blurred mirror image by viewing angle, brick, copper, slate, painted steel, wood.

## Build effects

All of them run in the vertex shader from one number, progress 0..1. Per part: `k = clamp((progress * 1.4 - order) / 0.4)`, eased with `1 - (1 - k)^3`.

- Rain: parts fall from above with a tumble
- Vortex: parts spiral in
- Weave: rows slide in from left and right
- Burst: parts fly back from an explosion
- Scan: a wave from a point reveals the building as dots, then as a solid
- Blueprint: only edges, then solid from the bottom up
- Exploded view: storeys float apart and settle

## Card

- Front: thin white border, headline, giant condensed city name behind the landmark, caption with the name of the landmark in the lower border.
- Back: like a real postcard. Place and date at the top, message on the left with greeting, body, closing and signature, a vertical line, stamp at the top right with a postmark, four address lines below. The font size adapts to the length of the text.
- Signature: record pointer strokes as [x, y, time]. Draw with quadratic curves, faster strokes thinner. Never smooth away the character.
- Derive a seed from the names, so every card has its own camera angle, light and snow.

## GIF export

1. Render 12.5 frames per second at 600 x 750.
2. Palette from sample frames: the 48 most frequent colours plus median cut, 255 in total, one index for transparent.
3. Add a small ordered 8 x 8 dither before mapping. It hides banding and compresses better than noise.
4. Store only the changed rectangle. Pixels whose colour barely changed stay transparent.
5. LZW with a tolerance: if the exact colour does not continue a known sequence, try the nearest palette colours.

Target: under 10 MB. Export has to be cancellable and show progress.

## Form

City, language, build effect, guests, background colour, names, message, address, stamp, signature. Save entries only in the browser. Uploaded pictures never leave the device.

## Check before you call it done

- The loop has no visible jump.
- No figure or vehicle passes through a wall, the tree or a stall. Test it in code with rotated rectangles.
- Accents, umlauts and Arabic text are not cut off.
- Works at 360 pixels width without sideways scrolling, with touch and with the keyboard.
- Respects reduced motion.
- No external requests, no tracking.

## Rights

Use fonts under a free licence and ship the licence text. Only show landmarks as your own stylised models. Check the rules for the place you pick: some modern buildings, light installations and logos are protected.

### Sharing (one button, three formats)

One main button "Share" opens a dialog with three large choices: moving card (GIF), video (MP4), still picture (PNG). Then progress bar with cancel, then a preview with "Share" (Web Share API with files, on touch devices) and "Save".

MP4 without a library: draw each frame to a 1080 x 1350 canvas, 25 fps, encode with the browser's WebCodecs `VideoEncoder` (H.264, `avc: {format: 'avc'}`, a key frame every 50 frames, wait while `encodeQueueSize` is above 4). Keep the `description` of the first decoder config as `avcC`, then write the boxes yourself: ftyp, moov (mvhd, tkhd, mdhd, hdlr, vmhd, dref, stsd with avc1, stts, ctts if frames are reordered, stss, stsc, stsz, stco), mdat. Offer MP4 only if `VideoEncoder.isConfigSupported` says yes.

### Accessibility

Text at 17 to 18 px, controls at least 48 px high, visible focus, labels in plain words, icons always with text, state never by colour alone, reduced motion respected.

### Build effects

Five are enough: laser dots, stardust (a front rises from the ground, golden sparks at its edge), lights come on (the finished model stands in the dark and windows and lamps light up one after another), blueprint, floor by floor.

### Music

A short music box waltz of my own: 8 bars in 3/4, exactly as long as the card loop (16.5 s). Rendered with `OfflineAudioContext`: music box from four sine partials with their own decay, soft plucked chords, triangle bass, quiet filtered pad, sleigh bells from four short high sine tones (noise sounds like scratching on small speakers), reverb from decaying noise. Render the last two bars once before the loop and cut them off, so tails run into the beginning. Off by default while building. In the MP4: `AudioEncoder` with AAC (`mp4a.40.2`), second track with `mp4a` and `esds`. If the browser cannot encode AAC, save the video without sound and say so.

Set every gain node to 0 when you create it, before the first automation. Otherwise single samples pass at full volume, which you hear as clicks. For playback, turn the result into a WAV and use an `<audio loop>` element, not Web Audio: on phones the 3D picture keeps the device so busy that Web Audio crackles. Start the element right in the tap, with a silent file if the music is not ready.

### Drone show

As an alternative to fireworks: a sequence of up to six steps, each a text, an emoji, a globe or greetings in several languages. Every step becomes a list of lights with position and colour, then one function flies from list to list.

- Emoji: draw it with the system font on a small canvas, lay a grid over it, one light per grid point with the average colour, at most 440. Leave dark points out, so eyes and outlines appear.
- Text: rasterise every letter on its own, aligned to the grid, so equal letters look equal. Two lines if possible, short words larger.
- Globe: lights evenly on the visible half of a sphere, land green and sea blue from a 2 degree land map (Natural Earth). It turns to the place of the card, a pin drops and bounces, a rocket takes off from there.
- Change of picture: stagger the lights and let them leave the plane on the way. Dim the big word behind them.
- The editor shows the steps as a row of small fields. A tap opens a window for one step, and the card flies only this step while it is open. Offer ready-made sequences first.
- GIF and video: keep the front visible for about eight seconds so the sequence fits, and shorten the back.

### Drawings on the stamp

Every scene has its own small drawing in cream with one golden detail on the card colour, drawn with 2D canvas paths: gate, bridge, grapes, river loop, robot, football, camera, church towers, lantern, fireworks and so on. Offer the matching one first, then four others and the own photo.

### Photo on the stamp

After picking a photo, open a crop dialog: fixed frame in the stamp's ratio 88:106, drag to move, pinch or slider to zoom from 1 to 5, live preview of the finished stamp, buttons Cancel, Other photo, Use this crop. The photo never leaves the browser.

### Typesetting on the back

Handwriting needs air: line height about 1.0 em, paragraph gap half a line, text at 41 px and smaller only if the message is long, margins of 32 px on the left and 26 px before the divider. Choose line breaks per paragraph with dynamic programming: smallest sum of squared gaps on the right, no single word in the last line, no article, conjunction, preposition or number at the end of a line.

### Greetings in several languages

Optional: the small line above the big word takes turns. It starts with the user's own line, then shows greetings in other languages, spread evenly until the card turns over, with a short fade. The loop starts and ends with the own line. Use system fonts for scripts your own font does not cover, for example Arabic and Chinese.

### Shaders on phones

Do not use array constructors such as `vec2[12](...)` in GLSL. Some Mali drivers, for example in the Samsung Galaxy A51, reject them. Set the values one by one or pass them as uniforms.

### Card as a link

No server. Collect scene, build effect, guests, colour, language, texts, names, date and signature in one small object. Thin out the signature (drop points closer than 9 units unless the stroke bends by more than 18 degrees), store only differences. JSON, then deflate-raw through CompressionStream, then base64url, one leading character for the format. Put it behind the `#` of the link: browsers do not send that part to a server. When reading, accept only known scenes, effects and colours, and cut every text to its maximum length, because the link may come from a stranger. The photo on the stamp is left out, tell the sender so. Tell the sender that anyone with the link can read the card. Put an end time (now plus 24 hours) into the object and refuse expired links on opening. Say honestly that this is a check by the page, not encryption.

Chat apps cannot see what is behind the `#`, so point the link at a tiny page (`/p/`) with an envelope as preview picture. It forwards to the card at once.

### Envelope

The recipient sees "Mail for {name}" and a closed envelope with the stamp as a seal and "from {name}" in handwriting, or the drawn signature. Two choices: open with music, open without sound. The tap is also what phones need before they allow sound. Then: flap folds back (0.5 s), card rises out at half size, envelope drops away while the card grows to full size and the scene starts to build. The button "open" becomes "send a card back", a second button "turn over" grows next to it. Sending back restores the reader's own draft and swaps the names. Never overwrite a draft the reader already had.

### Hidden robot

A small delivery robot with a letter, in cards sent as a link only. One hiding place per scene, at most half visible from the front, always clear to see after turning. A handwritten P.S. asks people to turn the picture. On a tap near his position, draw the scene once with and once without him and compare the pixels: he counts as found only if he is really visible. Found: he turns to the viewer and hops, a pen circle is drawn around him, the P.S. changes.

### Handwritten notes

Instead of a mascot or a tour: one short handwritten note with a drawn arrow at the place it is about. Turn the picture, name missing on the back, ready to send. Show a note after about a second, never while typing, never two at once, each only once per device. It leaves when the person does what it says or taps it. Work out the position from the real elements, so it fits every screen size.

### Print

Write the PDF by hand: two A4 pages, each with one JPEG (1200 x 1500) in the centre at 120 x 150 mm, plus eight crop marks. Centred on both pages, so front and back line up when printed on both sides.
