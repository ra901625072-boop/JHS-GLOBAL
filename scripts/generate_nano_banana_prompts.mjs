import fs from 'fs';
import path from 'path';
import { Product, sequelize } from '../server/src/models/index.js';

const NEGATIVE_CONSTRAINTS =
  'Strictly no text, no typography, no numbers, no measurement markings, no watermarks, no packaging bags, no jars with labels, no logos, no fruit stickers, no hands, no forks, no dinner plates, no pure white #FFFFFF cutout background, no neon or blue background, no artificial CGI shine.';

const CAMERA_LIGHTING =
  'Shot on 85mm-100mm macro commercial lens, f/4.5, tack-sharp front product texture with creamy natural shallow depth-of-field background falloff. Soft diffused 45-degree natural window daylight from camera-left, subtle warm key highlights, gentle natural contact shadows, neutral-warm editorial color grading. 4:3 horizontal framing with hero subject occupying 60% of frame and clean breathing room for card cropping.';

const CATEGORY_STAGE = {
  seeds_grains_pulses:
    'Presented in a minimalist handcrafted matte off-white ceramic bowl or shallow stoneware dish with a small natural wooden tasting scoop, a natural scattering of whole grains/seeds on a warm honed travertine stone slab beside the dish, resting on soft oatmeal and deep forest-green (#0D2818-toned) folded natural linen.',
  powders_dehydrated:
    'Presented in a minimalist matte off-white handcrafted ceramic stoneware dish filled with an artisanal mound showing fine texture, paired with a neat raw/dried botanical sample beside it on a warm honed travertine stone slab with folded oatmeal and deep forest-green (#0D2818-toned) natural linen in soft background focus.',
  nutraceutical_extract:
    'Presented in a shallow matte off-white ceramic dish filled with fine standardized extract powder paired beside clean raw botanical pieces on a warm honed travertine stone slab with folded deep forest-green (#0D2818-toned) and oatmeal natural linen in soft focus.',
  personal_care_lab:
    'Presented in clear completely unlabelled borosilicate laboratory glassware (beaker, Erlenmeyer flask, watch glass, or plain amber apothecary dropper bottle with zero labels or graduation numbers) resting on honed white Carrara marble and warm travertine alongside folded deep forest-green (#0D2818-toned) natural linen in soft focus.',
  fresh_produce:
    'Export-grade sorted whole specimens paired with one clean halved cross-section showing crisp fresh interior, arranged neatly on a warm honed travertine stone slab with folded oatmeal and deep forest-green (#0D2818-toned) natural linen and subtle natural dewy freshness.',
  animal_feed:
    'Presented in a textured rustic stoneware bowl with a natural wooden scoop and raw woven jute accent on warm travertine stone and aged natural teak wood with folded oatmeal and deep forest-green (#0D2818-toned) natural linen in soft focus, clearly showing uniform feed grain, meal, or pellet texture.',
};

export const REPLACE_SPECS = {
  'ashwagandha-extract': {
    stage: 'nutraceutical_extract',
    reason: 'Printed label text ("ASHWAGANDHA EXTRACT - WITHANOLIDES 5%") on background glass jar.',
    subject:
      'Fine golden-tan standardized Ashwagandha root extract powder (Withania somnifera) mounded in a shallow matte off-white ceramic dish, paired beside clean dried whole beige ashwagandha root pieces and a small natural wooden tasting spoon',
  },
  'soybean-meal': {
    stage: 'animal_feed',
    reason: 'Printed burlap sacks ("SOYBEAN MEAL DOC - EXPORT QUALITY") in background; violates zero-text/no-packaging rule.',
    subject:
      'Coarse golden-tan de-oiled soybean meal (DOC) alongside uniform cylindrical soybean meal feed pellets in a textured rustic stoneware bowl with a natural wooden scoop, with a small scattering of clean whole yellow soybeans on the stone beside the bowl',
  },
  'cottonseed-meal': {
    stage: 'animal_feed',
    reason: 'Stock sack photo of whole fuzzy cottonseeds with cool lighting; does not show decorticated DOC meal/flakes.',
    subject:
      'Coarse brownish-gold decorticated cottonseed de-oiled meal (DOC) and compressed golden-brown cottonseed oilcake flakes in a textured rustic stoneware bowl with a natural wooden scoop',
  },
  'moringa-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia tight crop in patterned household bowl on pinkish floral marble.',
    subject:
      'Vibrant deep-green finely milled organic Moringa oleifera leaf powder mounded in a matte off-white stoneware dish, paired beside fresh green moringa leaflets and dried moringa leaf flakes',
  },
  'amla-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia outdoor tree photo with Hindi wall signage; does not depict amla powder.',
    subject:
      'Fine greenish-tan Amla powder (Emblica officinalis / Indian gooseberry powder) mounded in a matte off-white stoneware dish, paired beside two fresh whole green Indian gooseberries and dried amla fruit segments',
  },
  'aloe-vera-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia photo of fresh cut aloe leaf on grey tile; wrong physical form (not powder).',
    subject:
      'Fine pale cream-green spray-dried Aloe Vera gel powder mounded in a matte off-white stoneware dish, paired beside a clean cross-sectioned fresh green aloe vera leaf segment showing translucent inner gel',
  },
  'alfalfa-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia photo of live purple alfalfa flowers in field; wrong physical form.',
    subject:
      'Fine sage-green dried Alfalfa leaf powder mounded in a matte off-white stoneware dish, paired beside a neat small bundle of dried green alfalfa herb leaves and stems',
  },
  'tulsi-holy-basil-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia photo of fresh basil foliage on white tile; wrong physical form.',
    subject:
      'Fine earthy olive-green Tulsi (Holy Basil) leaf powder mounded in a matte off-white stoneware dish, paired beside fresh aromatic green tulsi leaves and dried cut-sifted tulsi leaves',
  },
  'neem-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia outdoor neem tree branch; wrong physical form (not powder).',
    subject:
      'Fine earthy green Neem leaf powder (Azadirachta indica) mounded in a matte off-white stoneware dish, paired beside a small sprig of fresh serrated green neem leaves and dried neem leaf pieces',
  },
  'rose-petal-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia scattered whole dried rosebuds on burlap; wrong physical form.',
    subject:
      'Fine dusty rose-pink milled Damascus rose petal powder mounded in a matte off-white stoneware dish, paired beside whole dried pink rose petals and dried rosebuds scattered neatly on the travertine',
  },
  'indigo-henna-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia pile of powder on pure #FFFFFF white cutout background.',
    subject:
      'Fine rich olive-green natural Henna and Indigo botanical hair powder mounded in a matte off-white stoneware dish with a small natural wooden tasting scoop, paired beside whole dried green henna leaves',
  },
  'hibiscus-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia whole dried hibiscus calyces on white background; wrong physical form.',
    subject:
      'Fine deep crimson-burgundy hibiscus flower powder mounded in a matte off-white stoneware dish, paired beside whole dried dark-red hibiscus petals and calyces',
  },
  'chamomile-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia specimen photo of two dried flowers with metal scale bar on grey paper.',
    subject:
      'Fine warm golden-ochre chamomile flower powder mounded in a matte off-white stoneware dish, paired beside whole dried white-and-yellow chamomile flower heads',
  },
  clove: {
    stage: 'seeds_grains_pulses',
    reason: 'Cluttered overhead kitchen table with 16 white cups of assorted spices and vegetables.',
    subject:
      'Whole sun-dried dark reddish-brown aromatic cloves (Syzygium aromaticum) with intact round flower buds filling a matte off-white ceramic bowl with a small wooden scoop, with whole cloves scattered naturally beside the bowl',
  },
  'green-cardamom': {
    stage: 'seeds_grains_pulses',
    reason: 'Outdoor photo of cardamom plant stems growing in soil; does not show harvested pods.',
    subject:
      'Bold plump export-grade whole dried green cardamom pods (Elettaria cardamomum) filling a matte off-white ceramic bowl with a small wooden scoop, paired beside a few split green pods revealing dark aromatic seeds',
  },
  oregano: {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia sparse oregano flakes on flat dull grey-white paper.',
    subject:
      'Crushed aromatic dried green Mediterranean oregano leaves and flakes in a matte off-white stoneware dish with a small wooden spoon, paired beside a neat sprig of dried oregano',
  },
  'chilli-flakes': {
    stage: 'powders_dehydrated',
    reason: 'Floral household porcelain bowl on bright saturated red cloth; off-brand styling.',
    subject:
      'Vibrant crimson crushed red chilli flakes with golden chilli seeds mounded in a matte off-white stoneware dish with a small wooden tasting spoon, paired beside two whole glossy dried red chillies',
  },
  'coriander-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Cluttered overhead dining table with 10 metal bowls, garlic, limes, and mortar & pestle.',
    subject:
      'Clean whole golden-tan round coriander seeds (Coriandrum sativum) filling a matte off-white ceramic bowl with a small wooden tasting scoop, with whole coriander seeds scattered naturally on the stone beside it',
  },
  'mustard-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Outdoor photo of yellow mustard flowers in a field; does not show mustard seeds.',
    subject:
      'Clean glossy dark brown-black Indian mustard seeds filling a matte off-white ceramic bowl with a small wooden tasting scoop, with scattered dark brown and golden yellow mustard seeds beside the bowl',
  },
  'ajwain-carom-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia small pile of seeds on flat blue-grey paper.',
    subject:
      'Small oval greenish-brown ridged Ajwain (carom) seeds mounded in a matte off-white ceramic bowl with a small natural wooden scoop, with scattered carom seeds beside the dish',
  },
  'sesame-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia extreme macro on pitch-black background.',
    subject:
      'Clean hulled pearly-white sesame seeds filling a matte off-white ceramic bowl with a small natural wooden tasting spoon, with delicate white sesame seeds scattered neatly beside the bowl',
  },
  'cinnamon-cassia': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia cinnamon sticks and powder on pure #FFFFFF white cutout.',
    subject:
      'Rolled reddish-brown Ceylon cinnamon quills and cassia bark curls arranged neatly beside a matte off-white stoneware dish filled with finely ground warm brown cinnamon powder',
  },
  'curry-powder': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia pile of powder on flat blue-grey paper.',
    subject:
      'Rich golden-amber aromatic Indian curry powder blend mounded in a matte off-white stoneware dish with a small wooden tasting spoon, subtly paired beside a few whole dried spices (two green cardamom pods, one star anise, and dried curry leaves)',
  },
  'fenugreek-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia flat full-frame macro lacking bowl, surface, or lighting depth.',
    subject:
      'Golden-amber angular fenugreek seeds (methi) filling a matte off-white ceramic bowl with a small wooden scoop, with scattered fenugreek seeds beside the bowl',
  },
  'himalayan-pink-salt': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia salt chunks on dark grey slate with harsh contrast.',
    subject:
      'Translucent rose-pink coarse Himalayan rock salt crystals and fine pink salt granules in a matte off-white stoneware bowl with a small wooden scoop, paired beside two rough faceted pink salt crystal chunks',
  },
  'star-anise': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia star anise pods on pure #FFFFFF white cutout.',
    subject:
      'Whole intact eight-pointed reddish-brown star anise pods with glossy seeds filling a matte off-white ceramic dish, with several whole star anise pods scattered naturally beside it',
  },
  'bay-leaf': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia bay leaves arranged in a circle on flat grey paper.',
    subject:
      'Whole intact sun-dried olive-green bay leaves (Tejpatta / Laurus nobilis) neatly layered inside and beside a shallow matte off-white ceramic dish',
  },
  'celery-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia seeds next to printed millimeter ruler ("mm" text) on white paper.',
    subject:
      'Tiny earthy-brown ridged celery seeds mounded in a matte off-white stoneware bowl with a small natural wooden tasting scoop, with scattered celery seeds beside the bowl',
  },
  'flax-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia flat full-frame macro lacking bowl, surface, or lighting depth.',
    subject:
      'Glossy warm chestnut-brown whole flaxseeds (linseeds) filling a matte off-white ceramic bowl with a small wooden scoop, with scattered glossy brown flaxseeds beside the bowl',
  },
  'chia-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia microscope macro of a few seeds; lacks studio vessel and scale.',
    subject:
      'Clean black-and-white speckled chia seeds filling a matte off-white ceramic bowl with a small wooden tasting scoop, with scattered chia seeds beside the dish',
  },
  'watermelon-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia flat full-frame close-up of roasted seeds.',
    subject:
      'Clean hulled creamy-ivory watermelon seed kernels (magaz) filling a matte off-white ceramic bowl with a small wooden scoop, paired beside a small scattering of raw hulled kernels and whole dark striped watermelon seeds',
  },
  'makhana-fox-nuts': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia overhead household bowl of masala-roasted makhana on plain white surface.',
    subject:
      'Pure unseasoned crisp ivory-white popped Makhana (fox nuts / lotus seeds) filling a matte off-white ceramic bowl, with several clean round puffed white fox nuts resting naturally beside the bowl',
  },
  'dill-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia macro on glossy blue-tinted white surface.',
    subject:
      'Flat oval striped tan-brown dill seeds mounded in a matte off-white ceramic bowl with a small wooden tasting scoop, with scattered dill seeds beside the bowl',
  },
  quinoa: {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia flat full-frame macro lacking bowl, surface, or lighting depth.',
    subject:
      'Clean creamy-ivory whole pearl quinoa grains filling a matte off-white ceramic bowl with a small natural wooden scoop, with scattered quinoa grains beside the bowl',
  },
  'black-seed-nigella': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia flat full-frame macro lacking bowl, surface, or lighting depth.',
    subject:
      'Matte jet-black angular Nigella sativa (kalonji / black cumin) seeds filling a matte off-white ceramic bowl with a small wooden tasting scoop, with scattered black seeds beside the bowl',
  },
  'basil-seeds': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia scattered black seeds on flat dull grey paper.',
    subject:
      'Clean tear-drop shaped matte black sweet basil seeds (sabja / tukmaria) filling a matte off-white ceramic bowl with a small natural wooden scoop, with scattered basil seeds beside the dish',
  },
  'vegetable-oils-cosmetic': {
    stage: 'personal_care_lab',
    reason: 'Wikimedia abstract sun-caustic refraction; oil vessel and product unclear.',
    subject:
      'A clear completely unlabelled borosilicate glass beaker and a smooth unlabelled clear glass apothecary bottle with glass stopper filled with pure pale-golden refined cosmetic-grade vegetable carrier oil, with a few whole almonds/sunflower seeds subtly beside it',
  },
  'chemical-raw-materials-cosmetic': {
    stage: 'personal_care_lab',
    reason: 'Wikimedia reagent bottle with printed numbers against saturated cyan-blue background.',
    subject:
      'A clear completely unlabelled borosilicate glass beaker of crystal-clear cosmetic emollient liquid alongside a clear glass watch glass holding pure pharmaceutical-grade white crystalline wax flakes and beads',
  },
  'isopropyl-alcohol': {
    stage: 'personal_care_lab',
    reason: 'Garbled beaker graduation text artifact ("250ml"/"moule") and cold sterile lab look.',
    subject:
      'A smooth completely unlabelled clear borosilicate glass Erlenmeyer flask with ground glass stopper and a smooth completely unlabelled clear borosilicate glass beaker filled with crystal-clear water-white Isopropyl Alcohol (IPA) liquid, with zero graduation markings or numbers on the glass',
  },
  'guar-gum': {
    stage: 'personal_care_lab',
    reason: 'Wikimedia outdoor green guar plant in a field; wrong physical form (not guar gum powder).',
    subject:
      'Fine creamy off-white Guar Gum hydrocolloid powder mounded in a matte off-white ceramic dish paired beside a small clear unlabelled borosilicate glass beaker of thick translucent hydrated guar gel',
  },
  'peanuts-groundnuts': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia peanuts on saturated blue-teal studio backdrop.',
    subject:
      'Raw blanched creamy peanuts and red-skinned peanut kernels filling a matte off-white ceramic bowl, paired beside several clean raw peanuts in intact golden-tan shells on the stone',
  },
  'coconut-husked-desiccated': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia cutout on pure #FFFFFF reflective floor; omits desiccated coconut form.',
    subject:
      'Snow-white fine desiccated coconut flakes mounded in a matte off-white ceramic bowl with a small wooden scoop, paired beside one clean brown husked coconut neatly halved revealing crisp white coconut meat',
  },
  'wheat-flour-atta': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia glossy household bowl in harsh direct sunlight on wood.',
    subject:
      'Warm creamy-beige stone-milled whole wheat flour (Chakki Atta) with subtle natural bran speckles mounded in a matte off-white stoneware bowl with a small wooden scoop, paired beside a few golden whole wheat grains',
  },
  'gram-flour-besan': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia green-rimmed household dinner plate on wood.',
    subject:
      'Fine pale-golden chickpea gram flour (Besan) mounded in a matte off-white stoneware bowl with a small wooden scoop, paired beside a small scattering of golden split chana dal chickpeas',
  },
  'mung-bean': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia mung beans scattered on pure #FFFFFF white cutout.',
    subject:
      'Glossy olive-green whole mung beans (green gram) filling a matte off-white ceramic bowl with a small natural wooden scoop, with whole green mung beans scattered naturally beside the bowl',
  },
  jaggery: {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia close-up of single jaggery block on flat grey background.',
    subject:
      'Artisanal golden-amber raw sugarcane jaggery blocks (gur) arranged neatly beside a matte off-white stoneware dish filled with crumbly golden-brown natural jaggery powder',
  },
  'red-lentils': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia pile of lentils on pure #FFFFFF white cutout.',
    subject:
      'Vibrant coral-orange split red lentils (Masoor Dal) filling a matte off-white ceramic bowl with a small natural wooden scoop, with scattered coral lentils beside the bowl',
  },
  'millets-sorghum-ragi-pearl': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia flat macro showing only ragi; lacks sorghum/pearl millet and studio vessel.',
    subject:
      'Trio of clean raw Indian millets—warm ivory sorghum (jowar), earthy reddish-brown finger millet (ragi), and greyish-tan pearl millet (bajra)—arranged neatly in three small matching matte off-white stoneware dishes with a small wooden tasting spoon',
  },
  'pigeon-pea-toor-dal': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia tipped metal bowl pouring yellow dal on dull grey surface.',
    subject:
      'Clean matte-yellow split pigeon peas (Toor Dal) filling a matte off-white ceramic bowl with a small natural wooden scoop, with scattered yellow split peas beside the bowl',
  },
  'black-lentils-urad': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia flat full-frame macro lacking bowl, surface, or lighting depth.',
    subject:
      'Clean charcoal-black whole urad beans filling a matte off-white ceramic bowl with a small natural wooden scoop, paired beside a small scattering of whole black urad and creamy-white split urad dal',
  },
  '1509-basmati-rice': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia tight top-down crop in bright orange/yellow plastic household bowl.',
    subject:
      'Extra-long slender pearly-white 1509 Basmati rice grains filling a matte off-white ceramic bowl with a small natural wooden scoop, with slender white rice grains scattered naturally beside the bowl',
  },
  'pusa-basmati-rice': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia extreme microscope macro of a single rice grain.',
    subject:
      'Slender aromatic ivory-white Pusa Basmati rice grains filling a matte off-white ceramic bowl with a small natural wooden scoop, with long slender grains scattered beside the bowl',
  },
  'non-basmati-rice': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia flat full-frame macro lacking bowl, surface, or lighting depth.',
    subject:
      'Clean uniform medium-grain polished white non-basmati rice filling a matte off-white ceramic bowl with a small natural wooden scoop, with scattered white rice grains beside the bowl',
  },
  'ir64-non-basmati-rice': {
    stage: 'seeds_grains_pulses',
    reason: 'Wikimedia dull grey low-contrast close-up of raw rice grains.',
    subject:
      'Clean export-grade IR64 parboiled and raw white long-grain rice filling a matte off-white ceramic bowl with a small natural wooden scoop, with scattered rice grains beside the bowl',
  },
  'refined-wheat-flour-maida': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia flour pile on bright green banana leaf in harsh flash light.',
    subject:
      'Ultra-fine snowy-white refined wheat flour (Maida) sifted into a soft artisanal peak inside a matte off-white stoneware bowl with a small natural wooden scoop',
  },
  'onion-fresh': {
    stage: 'fresh_produce',
    reason: 'Wikimedia single onion on pure #FFFFFF white cutout.',
    subject:
      'Three export-grade firm Indian red onions with glossy deep purplish-red papery skins alongside one cleanly halved red onion showing crisp purple-and-white concentric rings',
  },
  'ginger-fresh': {
    stage: 'fresh_produce',
    reason: 'Wikimedia flat unwashed ginger pile filling the frame.',
    subject:
      'Clean washed plump fresh golden-tan ginger rhizomes with smooth taut skin and one freshly sliced cross-section revealing pale fibrous interior',
  },
  'mango-fresh': {
    stage: 'fresh_produce',
    reason: 'Wikimedia mango on sterile cool grey reflective surface lacking warm brand styling.',
    subject:
      'Two ripe export-grade golden-saffron Indian Alphonso/Kesar mangoes—one whole with subtle natural blush and one cleanly halved revealing vibrant juicy orange-gold flesh',
  },
  'pomegranate-fresh': {
    stage: 'fresh_produce',
    reason: 'Wikimedia pomegranate on cold slate-blue studio backdrop.',
    subject:
      'Two export-grade deep ruby-red whole pomegranates alongside one cleanly halved pomegranate revealing glistening jewel-like ruby arils and a few scattered loose arils',
  },
  'drumstick-fresh': {
    stage: 'fresh_produce',
    reason: 'Wikimedia drumsticks spread on a dirty cloth/sack outdoors on concrete/sand.',
    subject:
      'Clean sorted bundle of fresh vibrant-green Moringa drumsticks (moringa pods) alongside two cleanly cut cross-section pieces showing tender inner pulp',
  },
  'green-chilli-fresh': {
    stage: 'fresh_produce',
    reason: 'Wikimedia single green chilli on dull flat grey background.',
    subject:
      'Sorted export-grade glossy dark-green fresh Indian green chillies (G4 variety) with intact green stems and natural dewy freshness arranged neatly on and beside a shallow matte off-white stoneware tray',
  },
  'corn-grits-feed': {
    stage: 'animal_feed',
    reason: 'Wikimedia household white bowl of polenta/corn grits in harsh yellow light.',
    subject:
      'Coarse uniform golden-yellow cracked corn grits (maize feed grits) in a textured rustic stoneware bowl with a natural wooden scoop, with a small scattering of whole yellow feed corn kernels beside the bowl',
  },
  'green-millet-feed': {
    stage: 'animal_feed',
    reason: 'Wikimedia three dried millet stalks on pure #FFFFFF herbarium cutout; wrong form.',
    subject:
      'Clean sorted greyish-green whole feed-grade pearl millet (Bajra) grains filling a textured rustic stoneware bowl with a natural wooden scoop, with scattered millet grains beside the bowl',
  },
  'animal-feed-millet': {
    stage: 'animal_feed',
    reason: 'Wikimedia seeds next to green plastic ruler ("mm" markings) on white paper.',
    subject:
      'Clean golden-tan whole feed-grade proso/yellow millet grains filling a textured rustic stoneware bowl with a natural wooden scoop, with scattered golden millet grains beside the bowl',
  },
  'soya-feed-grain': {
    stage: 'animal_feed',
    reason: 'Wikimedia outdoor photo of green soybean pod on stem; wrong form (not feed grain/meal).',
    subject:
      'Clean sorted whole cream-yellow feed-grade soybeans in a textured rustic stoneware bowl with a natural wooden scoop alongside a small dish of coarse golden-tan soybean feed meal',
  },
  'safflower-feed': {
    stage: 'animal_feed',
    reason: 'Wikimedia pressed dried flower heads on pure #FFFFFF herbarium scan.',
    subject:
      'Smooth ivory-white whole safflower seeds (Kardi) filling a textured rustic stoneware bowl with a natural wooden scoop, paired beside a small scattering of brownish-tan safflower oilcake meal flakes',
  },
  'dehydrated-ginger': {
    stage: 'powders_dehydrated',
    reason: 'Harsh overhead lighting on dark charcoal/black surface; inconsistent with studio aesthetic.',
    subject:
      'Crispy pale-tan dehydrated ginger slices and dried ginger flakes in a matte off-white stoneware dish with a small wooden tasting spoon, paired beside a small mound of fine pale-tan dry ginger powder',
  },
  'dehydrated-potato': {
    stage: 'powders_dehydrated',
    reason: 'Black-and-white WWII archival photo with "VICTORY POTATOES" printed text.',
    subject:
      'Crisp pale-cream dehydrated potato flakes and uniform dried diced potato cubes mounded in a matte off-white stoneware dish with a small natural wooden tasting spoon',
  },
  'dehydrated-carrot': {
    stage: 'powders_dehydrated',
    reason: 'Fresh raw carrot slices on floral dinner plate with fork on bright blue tablecloth.',
    subject:
      'Vibrant orange dried dehydrated carrot dices and shriveled dehydrated carrot flakes mounded in a matte off-white stoneware dish with a small wooden tasting spoon',
  },
  'dehydrated-beetroot': {
    stage: 'powders_dehydrated',
    reason: 'Plastic takeaway tub with pine nuts on white cloth; misleading and unprofessional.',
    subject:
      'Deep ruby-magenta dried dehydrated beetroot flakes and fine ruby beetroot powder mounded in a matte off-white stoneware dish with a small natural wooden tasting spoon',
  },
  'fried-crispy-onion': {
    stage: 'powders_dehydrated',
    reason: 'Cheap clear plastic food storage container on pale green table.',
    subject:
      'Golden-brown crisp fried crispy onion flakes (birista) mounded in a matte off-white stoneware dish with a small natural wooden tasting spoon, with a few crispy golden flakes scattered beside it',
  },
  'dehydrated-tomato': {
    stage: 'powders_dehydrated',
    reason: 'Sun-dried tomatoes scattered on white paper towel.',
    subject:
      'Rich brick-red dehydrated sun-dried tomato flakes and granules mounded in a matte off-white stoneware dish with a small natural wooden tasting spoon, paired beside two curled dried tomato halves',
  },
  'dehydrated-spinach': {
    stage: 'powders_dehydrated',
    reason: 'Fresh raw spinach leaves in a stainless steel colander; wrong physical form.',
    subject:
      'Crispy dark-green dehydrated spinach flakes and fine green dehydrated spinach powder mounded in a matte off-white stoneware dish with a small natural wooden tasting spoon',
  },
  'dehydrated-mango': {
    stage: 'powders_dehydrated',
    reason: 'Outdoor heap on dirt ground with blue sack in background.',
    subject:
      'Soft-matte golden-amber dehydrated mango slices and diced dried mango pieces arranged neatly in a matte off-white stoneware dish, with two dried golden mango slices resting beside the dish',
  },
  'dehydrated-strawberry': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia flat full-frame macro lacking bowl, surface, or lighting depth.',
    subject:
      'Crisp matte ruby-red freeze-dried strawberry slices and kibbled pieces mounded in a matte off-white stoneware dish with a small wooden tasting spoon, with a few freeze-dried slices beside it',
  },
  'dehydrated-pineapple': {
    stage: 'powders_dehydrated',
    reason: 'Restaurant stone pot with metal spoon on dining table.',
    subject:
      'Golden-yellow dehydrated pineapple rings and dried diced pineapple pieces arranged neatly in a matte off-white stoneware dish, with one dried pineapple ring resting beside the dish',
  },
  'dehydrated-lemon': {
    stage: 'powders_dehydrated',
    reason: 'Wikimedia flat full-frame macro lacking bowl, surface, or lighting depth.',
    subject:
      'Translucent pale-golden dehydrated lemon wheel slices and dried lemon peel granules arranged neatly in a matte off-white stoneware dish, with two dried lemon wheels resting beside the dish',
  },
  'aseptic-fruit-pulp': {
    stage: 'powders_dehydrated',
    reason: 'Tall drinking glass of juice on plaid tablecloth with fairy lights.',
    subject:
      'Thick velvety golden-saffron aseptic Alphonso mango fruit pulp puree in a smooth clear unlabelled borosilicate glass bowl with a subtle natural swirl, paired beside a clean halved ripe mango on warm honed travertine with folded oatmeal and deep forest-green (#0D2818-toned) natural linen in soft focus',
  },
};

export function buildArtDirectedPrompt(slug, product) {
  const spec = REPLACE_SPECS[slug];
  if (!spec) return null;

  const stageText =
    slug === 'aseptic-fruit-pulp'
      ? ''
      : ` ${CATEGORY_STAGE[spec.stage]}`;

  return {
    slug,
    name: product?.name || slug,
    category: product?.category?.name || 'Export Commodity',
    forms: product?.forms || [],
    status: 'REPLACE',
    reason: spec.reason,
    stage: spec.stage,
    aspectRatio: '4:3',
    imageName: slug,
    prompt: `A luxury commercial B2B studio product photograph of export-grade ${product?.name || slug}. ${spec.subject}.${stageText} ${CAMERA_LIGHTING} ${NEGATIVE_CONSTRAINTS}`.replace(/\s+/g, ' ').trim(),
  };
}

async function generateManifest() {
  await sequelize.authenticate();
  const products = await Product.findAll({
    where: { isActive: true },
    include: ['category', 'subCategory'],
    order: [['id', 'ASC']],
  });

  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const manifest = [];

  for (const slug of Object.keys(REPLACE_SPECS)) {
    const product = bySlug.get(slug);
    if (!product) {
      console.warn(`Warning: slug '${slug}' not found in active DB products.`);
    }
    manifest.push(buildArtDirectedPrompt(slug, product));
  }

  const outPath = path.resolve('scripts', 'nano_banana_product_prompts.json');
  fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`Saved ${manifest.length} bespoke art-directed prompts to: ${outPath}`);

  await sequelize.close();
}

generateManifest().catch((err) => {
  console.error(err);
  process.exit(1);
});
