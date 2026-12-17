export const MODELS = [
  {
    id: "nano-banana-pro",
    label: "NanoBanana Pro",
    logo: "/model_logo/nanobanana-color.png",
  },
  {
    id: "wan-2.7-image-pro",
    label: "Wan 2.7 Image Pro",
    logo: "/model_logo/wan-preview.png",
  },
  {
    id: "gpt-image-2",
    label: "GPT Image 2",
    logo: "/model_logo/gpt.png",
  },
  {
    id: "seedream-4.5-pro",
    label: "Seedream 4.5 Pro",
    logo: "/model_logo/seedream.png",
  },
  {
    id: "qwen-image-plus",
    label: "Qwen Image Plus",
    logo: "/model_logo/Qwen_logo.png",
  },
];

const portraits = [
  {
    id: "soft-luxury-cafe",
    name: "Café in Paris",
    prompt: "Ultra realistic candid outdoor café portrait of a stylish young woman with warm olive skin tone and naturally soft facial features, standing near a luxury café during bright afternoon sunlight. She has messy tied dark brown hair with loose strands falling naturally around her face, wearing vintage round gold sunglasses, a beige oversized trench coat layered over a blue-and-white striped button-up shirt with visible cuffs and collar details. Subtle neutral-toned makeup, natural eyebrows, soft pink lips, minimal jewelry with delicate silver necklace. Relaxed confident pose adjusting sunglasses with one hand while looking slightly downward. Background filled with blurred outdoor café seating, plants, and soft urban luxury environment. Warm sunlight creating realistic highlights on skin and clothing textures. Rich Pinterest old-money aesthetic, effortless rich-girl fashion energy, soft earthy tones, luxury lifestyle photography. Shot on DSLR with shallow depth of field, realistic skin pores, detailed fabric texture, cinematic sunlight reflections, authentic candid composition, soft shadows, premium Instagram editorial quality, balanced exposure, highly detailed realistic photography.",
    thumb: "/sofia/image.webp",
    tags: ["Portrait", "Fashion"],
  },
  {
    id: "late-night-passenger",
    name: "Late Night Passenger",
    prompt: "Ultra realistic direct flash iPhone night photo of a beautiful young woman sitting casually inside a luxury SUV passenger seat during nighttime. She has long messy dark brown hair, warm tan skin, soft glossy makeup, natural eyelashes, glossy pink lips, subtle cheek highlights. Wearing a fitted white ribbed crop tank top and loose light-wash denim jeans. One knee raised casually toward the seat, relaxed confident posture. Strong direct flash illuminating face and upper body while background remains darker with cinematic low-light atmosphere. Car interior features cream leather seats, luxury black handbag beside her, realistic reflections on windows and dashboard. Urban nightlife aesthetic with subtle city lights outside the vehicle. Authentic Gen Z influencer vibe, realistic candid composition, slight iPhone grain texture, realistic skin texture and pores, moody warm tones, flash reflections on hair and skin, shallow depth of field, luxury nightlife Instagram aesthetic, highly detailed modern lifestyle photography.",
    thumb: "/sofia/s.webp",
    tags: ["Portrait", "Cinematic"],
  },
  {
    id: "warm-glow-muse",
    name: "Warm Glow Muse",
    prompt: "Soft indoor golden-hour portrait of a gorgeous young woman with long dark wavy hair sitting indoors near warm ambient lighting. She has glowing tan skin, soft feminine facial structure, neutral-toned lips, subtle eyeliner, natural brows, radiant cheek highlights, delicate gold necklace. Wearing a fitted olive-green spaghetti strap tank top with elegant minimal styling. Relaxed seated pose with shoulders slightly angled toward camera, calm confident expression, eyes softly focused toward viewer. Warm ambient lighting mixed with subtle flash creates glowing skin highlights and soft realistic shadows. Cozy luxury home environment with blurred doors and interior background elements. Natural beauty influencer aesthetic, warm, relaxed mood, realistic skin pores, smooth but natural texture, ultra realistic DSLR photography, shallow depth of field, balanced warm exposure, soft cinematic tones without over-editing, premium Instagram editorial portrait style, highly detailed fashion lifestyle composition.",
    thumb: "/sofia/sofia.webp",
    tags: ["Portrait"],
  },
  {
    id: "midnight-bedroom-glow",
    name: "Midnight Bedroom Glow",
    prompt: "Ultra realistic cozy bedroom portrait of a glamorous young woman sitting casually on a bed late at night. She has slightly messy blonde hair with soft waves, glowing tan skin, glossy lips, subtle sparkly eye makeup, flushed cheeks, playful sleepy expression. Wearing a silver satin fitted tank top with soft reflective fabric texture and pink over-ear headphones. Holding a potato chip near her lips while casually snacking, creating relaxed candid influencer energy. Warm bedside lighting mixed with subtle direct flash creates glossy highlights on skin and satin fabric. Background includes soft hotel-room bedding, warm ambient shadows, quiet evening atmosphere. Soft Pinterest bedroom aesthetic, late-night influencer vibe, realistic skin pores and texture, cinematic warm tones, authentic candid composition, shallow depth of field, premium lifestyle photography, cozy feminine mood, ultra detailed DSLR realism.",
    thumb: "/sofia/soff.webp",
    tags: ["Portrait", "Fashion"],
  },
  {
    id: "streetlight-elegance",
    name: "Streetlight Elegance",
    prompt: "Luxury outdoor café fashion portrait of a naturally beautiful young woman sitting at an elegant city café during daytime. She has long dark natural hair with slightly messy soft texture, warm glowing skin tone, minimal makeup with glossy lips and subtle blush. Wearing an oversized blue striped button-up shirt layered casually over a black fitted inner top. Relaxed elegant pose with one hand gently touching her neck while looking calmly toward camera. Bright natural sunlight creates realistic highlights on face and hair. Urban café environment in background with blurred people, tables, plants, and luxury city atmosphere. Modern Pinterest fashion aesthetic, effortless rich-girl energy, natural influencer beauty style, realistic candid expression, premium Instagram editorial look, shallow depth of field, soft warm daylight tones, realistic fabric texture, ultra realistic DSLR photography with balanced exposure and highly detailed skin texture.",
    thumb: "/sofia/sofiaaa.webp",
    tags: ["Portrait", "Fashion"],
  },
  {
    id: "soft-flash-selfie",
    name: "Soft Flash Selfie",
    prompt: "Ultra realistic close-up indoor flash selfie portrait of a beautiful young woman with long dark slightly messy hair cascading naturally over shoulders. Warm tan skin with realistic pores and soft glow, neutral-toned lips, natural makeup, subtle eyeliner, softly defined eyebrows, feminine delicate facial features. Wearing a white halter-style top and minimal gold necklace. Casual selfie angle with soft confident expression and slightly tilted head. Warm indoor ambient lighting combined with subtle direct flash creates glossy skin highlights and smooth shadows. Background softly blurred with cozy neutral indoor environment. Luxury beauty influencer aesthetic, authentic Instagram selfie style, ultra realistic DSLR-quality detail, cinematic shallow depth of field, natural skin texture, balanced warm tones, premium feminine portrait composition, clean minimal beauty photography.",
    thumb: "/sofia/sofiiiia.webp",
    tags: ["Portrait", "Fashion"],
  },
];

export const TEMPLATES = [
  portraits[0],
  {
    id: "desert",
    name: "Desert Drift",
    thumb: "/home/video.webp",
    tags: ["Cinematic"],
    prompt: "Wide tracking shot of a vintage red coupe racing across orange desert dunes at sunset. A long trail of dust catches the sunlight, distant mountains in silhouette, warm film grain.",
  },
  {
    id: "dive",
    name: "Into the Blue",
    thumb: "/image6.webp",
    tags: ["Cinematic", "Nature"],
    prompt: "A scuba diver suspended above a deep blue reef. Shafts of sunlight break through the water and illuminate the rising bubbles. Underwater wildlife photography, wide lens.",
  },
  {
    id: "editorial",
    name: "Retro Pop",
    thumb: "/home/influencer.webp",
    tags: ["Portrait", "Fashion"],
    prompt: "A playful fashion portrait of a woman in a bright red knit sweater and white oval sunglasses against a cloudless blue sky. Low angle, saturated colors, crisp midday light.",
  },
  {
    id: "phoenix",
    name: "Paper Phoenix",
    thumb: "/featured/featuredc.webp",
    tags: ["Digital art"],
    prompt: "A phoenix in flight made from fine strokes of burnt orange and gold ink on ivory paper, delicate feathers dissolving into scattered specks of paint, minimal composition.",
  },
  portraits[1],
  {
    id: "flamingo",
    name: "Flamingo Garden",
    thumb: "/image4.webp",
    tags: ["Nature", "Digital art"],
    prompt: "A coral pink flamingo bending its neck among spring wildflowers, soft mint backdrop, delicate painted botanical details and bright natural light.",
  },
  {
    id: "music",
    name: "Midnight Prelude",
    thumb: "/image3.webp",
    tags: ["Cinematic", "Digital art"],
    prompt: "A pianist in profile playing among thousands of luminous blue flowers in a dark hall, cinematic rim lighting, surreal photography with a deep cobalt palette.",
  },
  portraits[2],
  {
    id: "sand",
    name: "Windswept",
    thumb: "/featured/featuredf.webp",
    tags: ["Cinematic", "Digital art"],
    prompt: "A lone figure in a desert dissolving into thousands of grains of sand swept sideways by the wind. Backlit amber haze, golden dunes, surreal wide shot.",
  },
  ...portraits.slice(3),
  {
    id: "sunshine",
    name: "Sunburst",
    thumb: "/home/image.webp",
    tags: ["Portrait", "Fashion"],
    prompt: "Joyful editorial portrait of a woman in a bright yellow jacket, laughing as she turns over her shoulder. Flying braids frozen in motion against a marigold studio backdrop.",
  },
  {
    id: "jellyfish",
    name: "Bioluminescence",
    thumb: "/featured/featuredb.webp",
    tags: ["Nature", "Digital art"],
    prompt: "A translucent jellyfish glows electric blue in the deep sea, delicate filaments floating among tiny specks of light, intricate macro photography.",
  },
];

export const FILTERS = ["All", ...new Set(TEMPLATES.flatMap(t => t.tags))];

export const SIZES = {
  "1:1": { width: 1024, height: 1024 },
  "4:3": { width: 1024, height: 768 },
  "3:4": { width: 768, height: 1024 },
  "16:9": { width: 1024, height: 576 },
  "9:16": { width: 576, height: 1024 },
};
