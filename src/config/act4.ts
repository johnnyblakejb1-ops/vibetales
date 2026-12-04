// ============================================================
// ACT4 ONLINESHOP — product catalog (auto-drafted by vision scan
// of the boss's 110 photos, priced for the Cameroon market).
//
// EDIT THIS FILE to fix names/prices — the store picks it up.
// priceSource: "photo label" = price seen in the photo itself,
// otherwise a fair draft guess — review and adjust.
// ============================================================

export type Act4Category = "Electronics" | "Fashion" | "Home" | "Beauty" | "Kids" | "Other";

export type Act4Product = {
  id: string;
  name: string;
  category: Act4Category;
  price: number; // FCFA
  img: string; // /store/products/<file>
  desc: string;
  colors: string;
  priceSource: string;
  supplier: "ACT4" | "Phins"; // who owns the goods
  featured?: boolean; // trending-rotation picks
};

export const ACT4 = {
  name: "ACT4",
  fullName: "ACT 4 Onlineshop",
  tagline: "Cameroon's Premier Destination",
  welcome: "a place where quality is our priority and prices are designed for everyone",
  whatsapp: "237652991492", // Princely Alorge — order line
  payments: ["MTN MoMo", "Orange Money", "Cash on delivery"],
  regions: ["Adamawa", "Centre", "East", "Far North", "Littoral", "North", "Northwest", "West", "South", "Southwest"],
};

export const ACT4_PRODUCTS: Act4Product[] = [
  { id: "p001", name: "Melanin Graphic Print Navy Check Short Sleeve Shirt", category: "Fashion", price: 10000, img: "/store/products/59124737-4841-4ed2-af0f-86b153b00a7f.jpeg", desc: "Navy plaid button-up short sleeve shirt with yellow 'Melanin' ca", colors: "Navy blue, white, yellow", priceSource: "category default", supplier: "ACT4", featured: true },
  { id: "p002", name: "Ray-Ban polarized sunglasses", category: "Fashion", price: 4500, img: "/store/products/7cc287a0-7817-4e24-84ed-9f33088fd1cd.jpeg", desc: "Black-frame sunglasses with brown gradient polarized lenses on a", colors: "black frame, brown gradient lenses", priceSource: "category guess", supplier: "ACT4", featured: true },
  { id: "p003", name: "Bodycon spaghetti strap maxi dress", category: "Fashion", price: 13000, img: "/store/products/IMG-20260202-WA0008.jpg", desc: "Bodycon spaghetti strap maxi dress available in brown, pink, and", colors: "brown, pink, black", priceSource: "category guess", supplier: "ACT4", featured: true },
  { id: "p004", name: "Perfect 2XL 'Believe' graphic t-shirt", category: "Fashion", price: 10000, img: "/store/products/IMG-20260202-WA0038.jpg", desc: "Oversize short-sleeve tee with embossed 'B' logo print, tag atta", colors: "white and black", priceSource: "category default", supplier: "ACT4", featured: true },
  { id: "p005", name: "Lulaida men's chronograph watch with bead bracelet gift set", category: "Fashion", price: 15000, img: "/store/products/IMG-20260205-WA0006.jpg", desc: "Black stainless steel men's quartz watch bundled with a black be", colors: "black, silver, red accents", priceSource: "category guess", supplier: "ACT4" },
  { id: "p006", name: "Black zip-up polo top and track pants two-piece set", category: "Fashion", price: 13000, img: "/store/products/IMG-20260205-WA0016.jpg", desc: "Short-sleeve half-zip polo shirt and matching drawstring sweatpa", colors: "black with white piping", priceSource: "category guess", supplier: "ACT4" },
  { id: "p007", name: "Men's outfit set with navy check shirt, black trousers and tasse", category: "Fashion", price: 11000, img: "/store/products/IMG_2687.jpeg", desc: "Flat-lay of a smart casual men's outfit: plaid button-down shirt", colors: "Navy blue, black, red accents, silver", priceSource: "category guess", supplier: "ACT4" },
  { id: "p008", name: "Chrome Hearts x Comme des Garçons pink cross-patch beanie", category: "Fashion", price: 10000, img: "/store/products/IMG_5274.jpeg", desc: "Pink knit beanie with leather cross patches and Chrome Hearts x ", colors: "Pink with black and white cross patches", priceSource: "category default", supplier: "ACT4" },
  { id: "p009", name: "Men's Zip-Neck Knitted Polo Shirt", category: "Fashion", price: 10000, img: "/store/products/IMG_5333.jpeg", desc: "Short-sleeve knitted polo with zip collar and side stripe detail", colors: "brown/tan with navy and white vertical stripes", priceSource: "category default", supplier: "ACT4" },
  { id: "p010", name: "Red knit short-sleeve cardigan with silver YSL brooch", category: "Fashion", price: 10000, img: "/store/products/IMG_5352.jpeg", desc: "V-neck pointelle knit cardigan with decorative metal buttons, fl", colors: "red with silver/gold metallic buttons and brooch", priceSource: "category default", supplier: "ACT4" },
  { id: "p011", name: "Men's royal blue quarter-zip knit sweater", category: "Fashion", price: 4500, img: "/store/products/a2b9375a-d46f-4173-9f85-e048daba6885.jpeg", desc: "Ribbed knit pullover with quarter-zip collar, styled over shirt ", colors: "royal blue", priceSource: "category guess", supplier: "ACT4" },
  { id: "p012", name: "Nike Air Force 1 '07 sneakers (all black)", category: "Fashion", price: 11000, img: "/store/products/d06d4ac3-d0ec-4456-b458-6ac8e9d8759b.jpeg", desc: "Pair of all-black Nike Air Force 1 low-top leather sneakers on a", colors: "black", priceSource: "category guess", supplier: "ACT4" },
  { id: "p013", name: "Light Blue Quarter-Zip Knit Sweater with Tie Detail", category: "Fashion", price: 4500, img: "/store/products/photo-output.jpeg", desc: "Men's light blue half-zip pullover sweater styled with shirt and", colors: "light blue, navy, white", priceSource: "category guess", supplier: "ACT4" },
  { id: "p014", name: "Nike Dri-FIT Skull Cap/Beanie", category: "Fashion", price: 10000, img: "/store/products/photo-output_1.jpeg", desc: "Nike beanie/skull cap with swoosh logo, shown in white and black", colors: "White, Black", priceSource: "category default", supplier: "ACT4" },
  { id: "p015", name: "Polo Ralph Lauren Quarter-Zip Knit Sweater", category: "Fashion", price: 4500, img: "/store/products/photo-output_3.jpeg", desc: "Light blue Polo Ralph Lauren quarter-zip pullover sweater with e", colors: "light heather blue", priceSource: "category guess", supplier: "ACT4" },
  { id: "p016", name: "Satin patterned hair scarf / neckerchief (Act 4 brand)", category: "Fashion", price: 10000, img: "/store/products/photo-output_6.jpeg", desc: "Small square silk-touch scarf with monogram print, striped accen", colors: "beige, black, red, yellow", priceSource: "category default", supplier: "ACT4" },
  { id: "p017", name: "Green graphic short-sleeve button-up shirt", category: "Fashion", price: 10000, img: "/store/products/photo-output_7.png", desc: "Pastel green short-sleeve shirt with 'Live Laugh Lobotomy' cheru", colors: "mint green with black print", priceSource: "category default", supplier: "ACT4" },
  { id: "p018", name: "Casio gold watch with custom name", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_1b48e637.jpg", desc: "Gold Casio quartz watch personalized with blue dial, paired with", colors: "gold and blue with black necklace", priceSource: "category guess", supplier: "ACT4" },
  { id: "p019", name: "Palm Angels track suit (jacket and pants set)", category: "Fashion", price: 13000, img: "/store/products/prod_1782721680_287baeaa.jpg", desc: "White zip-up track jacket and matching sweatpants with black sid", colors: "white with black stripes", priceSource: "category guess", supplier: "ACT4" },
  { id: "p020", name: "D.Adrienne Gold Watch Gift Set (watch, bracelet & necklace)", category: "Fashion", price: 15000, img: "/store/products/prod_1782721680_33c97e77.jpg", desc: "Personalized gold-tone watch, ID bracelet and nameplate necklace", colors: "gold and black, orange box", priceSource: "category guess", supplier: "ACT4" },
  { id: "p021", name: "Plush Teddy Bear with Bow", category: "Kids", price: 5500, img: "/store/products/prod_1782721680_36bff6f0.jpg", desc: "Soft stuffed teddy bear with checkered bow ribbon, available in ", colors: "brown, orange, pink, purple, white", priceSource: "category default", supplier: "ACT4", featured: true },
  { id: "p022", name: "Curren Blanche gold women's wristwatch", category: "Fashion", price: 3000, img: "/store/products/prod_1782721680_40957a1b.jpg", desc: "Ladies' gold-tone analog wristwatch with white dial and jeweled ", colors: "gold and white", priceSource: "photo label", supplier: "ACT4" },
  { id: "p023", name: "Cameroon football jersey", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_44bb1bbb.jpg", desc: "Long-sleeve Cameroon soccer jersey with red collar, lion crest a", colors: "white, red, green, yellow", priceSource: "category guess", supplier: "ACT4" },
  { id: "p024", name: "ACT 4 Men's Gold Quartz Watch with Chain Gift Set", category: "Fashion", price: 15000, img: "/store/products/prod_1782721680_4cfe6c9c.jpg", desc: "ACT 4 'Time Redefined' gold quartz watch with black strap bundle", colors: "Gold, Black, Cream", priceSource: "category guess", supplier: "ACT4" },
  { id: "p025", name: "Ladies' gold rhinestone-studded quartz wristwatch set (4 pcs)", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_556041bf.jpg", desc: "Glamorous gold-tone women's watches with crystal/rhinestone brac", colors: "gold, black, white", priceSource: "category guess", supplier: "ACT4" },
  { id: "p026", name: "Cameroon retro soccer jersey/sweatshirt", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_5ac2c13f.jpg", desc: "Long-sleeve Cameroon football top with lion crest, 'CAMEROON' pr", colors: "green, red, yellow", priceSource: "category guess", supplier: "ACT4" },
  { id: "p027", name: "Yellow bomber jacket with floral '90' print", category: "Fashion", price: 13000, img: "/store/products/prod_1782721680_64c82061.jpg", desc: "Yellow bomber-style jacket with green collar and blue floral '90", colors: "Yellow, green, blue", priceSource: "category guess", supplier: "ACT4" },
  { id: "p028", name: "ZARA rhinestone distressed denim shorts", category: "Fashion", price: 10000, img: "/store/products/prod_1782721680_6f67d6a7.jpg", desc: "Black frayed denim shorts with rhinestone number-print embellish", colors: "black", priceSource: "category default", supplier: "ACT4" },
  { id: "p029", name: "Arabic numeral dial quartz wristwatch set", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_73edc24d.jpg", desc: "Four boxed wristwatches with Arabic numeral dials and link strap", colors: "black, pink, fuchsia, olive green", priceSource: "category guess", supplier: "ACT4" },
  { id: "p030", name: "POEDAGAR Men's Chronograph Watch", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_7697179e.jpg", desc: "Rose gold moon-phase chronograph wristwatch with black dial and ", colors: "rose gold, black, brown", priceSource: "category guess (USD sticker ignored)", supplier: "ACT4" },
  { id: "p031", name: "Brazil national football team jersey (#10)", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_7ea1d5f8.jpg", desc: "Nike Brasil home soccer jersey, number 10, displayed on a manneq", colors: "yellow with green collar and trim", priceSource: "category guess", supplier: "ACT4" },
  { id: "p032", name: "Brazil Nike soccer jersey #10", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_841b4e92.jpg", desc: "Yellow Brazil national team football jersey with green collar, C", colors: "yellow with green trim", priceSource: "category guess", supplier: "ACT4" },
  { id: "p033", name: "Brazil-style polo collar sweatshirt (style 6011#)", category: "Fashion", price: 10000, img: "/store/products/prod_1782721680_9849fc03.jpg", desc: "Oversized yellow sweatshirt with green polo collar, stripes, and", colors: "yellow with green accents", priceSource: "category default", supplier: "ACT4" },
  { id: "p034", name: "CURREN Men's Chronograph Wristwatch", category: "Fashion", price: 15000, img: "/store/products/prod_1782721680_9e65c70d.jpg", desc: "CURREN brand men's quartz chronograph watch with yellow leather ", colors: "black, gold/yellow, white packaging", priceSource: "category guess", supplier: "ACT4" },
  { id: "p035", name: "Hublot Chronograph Watch with Custom 'Brian' Gold Necklace", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_a4c3cfcb.jpg", desc: "Gold-cased Hublot chronograph watch with black dial and strap, p", colors: "Gold and Black", priceSource: "category guess", supplier: "ACT4" },
  { id: "p036", name: "ACT 4 Vintage Collection Quartz Watch", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_ab2ce4f5.jpg", desc: "Gold-tone stainless steel quartz wristwatch with black dial and ", colors: "Gold, black, beige", priceSource: "category guess", supplier: "ACT4" },
  { id: "p037", name: "Men's distressed denim shorts (style 5123, sizes 48-56)", category: "Fashion", price: 10000, img: "/store/products/prod_1782721680_ae6f9dd3.jpg", desc: "Ripped dark-wash denim shorts with paint splatter details shown ", colors: "Dark blue denim with white/red paint splatter", priceSource: "category default", supplier: "ACT4" },
  { id: "p038", name: "Cameroon retro soccer jersey", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_afdc94a5.jpg", desc: "Long-sleeve Cameroon national team jersey with lion emblem and c", colors: "yellow, green, red", priceSource: "category guess", supplier: "ACT4" },
  { id: "p039", name: "Men's distressed denim shorts (style 5125, sizes 32-40)", category: "Fashion", price: 10000, img: "/store/products/prod_1782721680_b94abc9d.jpg", desc: "Ripped knee-length denim shorts shown front and back on a manneq", colors: "Blue denim with white distressing", priceSource: "category default", supplier: "ACT4" },
  { id: "p040", name: "Needles-style butterfly logo tracksuit (zip-up jacket and sweatp", category: "Fashion", price: 13000, img: "/store/products/prod_1782721680_bb5dca84.jpg", desc: "Two-piece blue velour tracksuit with pink striped sleeves and pi", colors: "royal blue with pink stripes and white zipper", priceSource: "category guess", supplier: "ACT4" },
  { id: "p041", name: "Casio Precile Perla black quartz wristwatch with matching butter", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_c3283ac2.jpg", desc: "Black Casio quartz watch paired with a black butterfly pendant n", colors: "black with gold accents", priceSource: "category guess", supplier: "ACT4" },
  { id: "p042", name: "Butterfly striped track suit set (zip jacket + joggers)", category: "Fashion", price: 13000, img: "/store/products/prod_1782721680_cf6ef45c.jpg", desc: "Two-piece light blue track suit with green/yellow stripe trim an", colors: "light blue with green and yellow stripes", priceSource: "category guess", supplier: "ACT4" },
  { id: "p043", name: "Brazil #10 soccer jersey (black away style)", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_d952dfed.jpg", desc: "Short-sleeve zip-collar Brasil football jersey with Nike logo an", colors: "black, green, yellow", priceSource: "category guess", supplier: "ACT4" },
  { id: "p044", name: "Rolex Datejust-style gold wristwatch", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_e0ec858b.jpg", desc: "Yellow gold luxury watch with fluted bezel, blue diamond-set dia", colors: "gold, blue", priceSource: "category guess", supplier: "ACT4" },
  { id: "p045", name: "Men's denim shorts (model 5118, sizes 48-56)", category: "Fashion", price: 10000, img: "/store/products/prod_1782721680_e69f196c.jpg", desc: "Distressed stretch denim shorts shown front and back on mannequi", colors: "Blue wash denim with faded distressed pattern, red maple leaf pa", priceSource: "category default", supplier: "ACT4" },
  { id: "p046", name: "Hublot Geneve men's wristwatch (gold case, black dial)", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_f2b0ca4e.jpg", desc: "Luxury-style chronograph watch with gold case, black dial and bl", colors: "gold and black", priceSource: "category guess", supplier: "ACT4" },
  { id: "p047", name: "Graphic patch denim shorts", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_ff24454d.jpg", desc: "Distressed light-wash denim shorts with colorful cross and graph", colors: "Light blue denim with multicolor patches (green, blue, yellow, b", priceSource: "category guess", supplier: "ACT4" },
  { id: "p048", name: "Heating Neck and Shoulder Massager with Hands (Wearable Shiatsu ", category: "Electronics", price: 6500, img: "/store/products/prod_1782721681_5501b011.jpg", desc: "Portable heated neck massager with hand-like straps for shoulder", colors: "Dark green, silver accents, red bow", priceSource: "category guess", supplier: "ACT4", featured: true },
  { id: "p049", name: "Adjustable knee support brace with compression strap and green k", category: "Other", price: 6500, img: "/store/products/prod_1782721681_7cb10469.jpg", desc: "Knitted knee brace with cross straps plus green self-adhesive el", colors: "black, neon green, grey", priceSource: "category guess", supplier: "Phins", featured: true },
  { id: "p050", name: "Arm Sling Shoulder Immobilizer", category: "Other", price: 6500, img: "/store/products/prod_1782721681_bbe0882c.jpg", desc: "Black medical arm sling with adjustable shoulder strap for arm s", colors: "black", priceSource: "category guess", supplier: "Phins", featured: true },
  { id: "p051", name: "Acupressure Massage Slippers with Detachable Rotating Massage Bu", category: "Fashion", price: 11000, img: "/store/products/prod_1782721681_c213a206.jpg", desc: "Black slide sandals with rotating massage buttons that stimulate", colors: "black, red, white", priceSource: "category guess", supplier: "ACT4" },
  { id: "p052", name: "Baby Care Kit (My First Baby Care Set)", category: "Kids", price: 9000, img: "/store/products/1769411022461.jpg", desc: "10-piece baby grooming set with brush, comb, thermometer, nail c", colors: "pink, coral, white", priceSource: "category guess", supplier: "ACT4", featured: true },
  { id: "p053", name: "Professional Hair Clipper (K600)", category: "Beauty", price: 9000, img: "/store/products/IMG-20260126-WA0010.jpg", desc: "Cordless rechargeable hair trimmer with LCD display, guide combs", colors: "blue, black", priceSource: "category guess", supplier: "ACT4", featured: true },
  { id: "p054", name: "ULAIDA men's black quartz watch with bracelet set", category: "Fashion", price: 12000, img: "/store/products/IMG-20260205-WA0005.jpg", desc: "Black stainless steel chronograph-style men's watch bundled with", colors: "black, brown, red accents", priceSource: "category guess", supplier: "ACT4" },
  { id: "p055", name: "Nike chunky sneakers (Odell Beckham Jr. style trail runners)", category: "Fashion", price: 11000, img: "/store/products/IMG-20260205-WA0030.jpg", desc: "Black/grey Nike chunky trail sneakers with thick grey sole and s", colors: "black, grey, white with green smiley charm", priceSource: "category guess", supplier: "ACT4" },
  { id: "p056", name: "GYR Men's Boxers 3-Pack", category: "Fashion", price: 10000, img: "/store/products/IMG_5308.jpeg", desc: "3-pack of 100% cotton men's checkered boxer shorts, size XL", colors: "blue plaid, green plaid, dark plaid with red labels", priceSource: "category default", supplier: "ACT4" },
  { id: "p057", name: "CHACOKO Neon RGB+IC LED Strip Light", category: "Electronics", price: 4500, img: "/store/products/ec6baf7f-5dfb-4098-a1c4-e5bd5de14ee7.jpeg", desc: "App/remote-controlled RGB+IC neon LED strip light with color-cha", colors: "multicolor RGB (pink, green, blue, yellow)", priceSource: "category guess", supplier: "ACT4", featured: true },
  { id: "p058", name: "ACT 4 black button-up cardigan with palm tree embroidery", category: "Fashion", price: 10000, img: "/store/products/photo-output_2.jpeg", desc: "Oversized black V-neck cardigan with white palm tree logo embroi", colors: "black, light blue inner layer", priceSource: "category default", supplier: "ACT4" },
  { id: "p059", name: "ACT 4 baggy faded denim jeans", category: "Fashion", price: 12000, img: "/store/products/photo-output_7.jpeg", desc: "Loose-fit black washed baggy jeans with distressed raw hems, ACT", colors: "black/grey wash", priceSource: "category guess", supplier: "ACT4" },
  { id: "p060", name: "Gold wristwatch gift set with bracelet and pendant necklace", category: "Fashion", price: 15000, img: "/store/products/prod_1782721680_056adba4.jpg", desc: "Luxury-style gold-tone Rolex-style watch with blue dial, bracele", colors: "gold, blue, orange, red", priceSource: "category guess", supplier: "ACT4" },
  { id: "p061", name: "Poedagar Men's Chronograph Wristwatch", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_094ad207.jpg", desc: "Men's quartz chronograph watch with tachymeter bezel, sub-dials,", colors: "blue and silver stainless steel, dark blue dial", priceSource: "category guess", supplier: "ACT4" },
  { id: "p062", name: "Rolex Oyster Perpetual Datejust wristwatch (gold with black dial", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_1193e6d9.jpg", desc: "Pair of gold-tone Rolex Datejust-style watches with black dials ", colors: "Gold, Black", priceSource: "category guess", supplier: "ACT4" },
  { id: "p063", name: "Black Arabic Numeral Wrist Watch Gift Set", category: "Fashion", price: 15000, img: "/store/products/prod_1782721680_2da95a9c.jpg", desc: "Matte black wristwatch with Arabic numeral dial in gift box with", colors: "Black", priceSource: "category guess", supplier: "ACT4" },
  { id: "p064", name: "Rolex-style gold watch gift set with bracelet and pendant neckla", category: "Fashion", price: 15000, img: "/store/products/prod_1782721680_35be6751.jpg", desc: "Luxury gold-tone watch with blue diamond dial plus matching brac", colors: "gold, blue, orange, red", priceSource: "category guess", supplier: "ACT4" },
  { id: "p065", name: "ACT 4 Skeleton Automatic Watch", category: "Fashion", price: 15000, img: "/store/products/prod_1782721680_5baee593.jpg", desc: "Luxury skeleton dial automatic watch with blue rubber strap in b", colors: "black, navy blue, gold accents", priceSource: "category guess", supplier: "ACT4" },
  { id: "p066", name: "LANGLISHI Men's Turntable Dial Quartz Watch", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_66271b70.jpg", desc: "Men's stainless steel quartz wristwatch with unique rotary disc ", colors: "black with red accent", priceSource: "category guess", supplier: "ACT4" },
  { id: "p067", name: "Gold personalized photo locket necklace with Bible verse engravi", category: "Fashion", price: 5000, img: "/store/products/prod_1782721680_8cdff6f8.jpg", desc: "Round gold locket pendant engraved with '1 Cor 13:8 L'amour ne p", colors: "Gold, blue, white", priceSource: "category guess", supplier: "ACT4" },
  { id: "p068", name: "Brazil #10 Nike away football jersey", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_a0deddd1.jpg", desc: "Nike Brasil polo-collar soccer jersey with zipper, number 10 and", colors: "royal blue with green and yellow trim", priceSource: "category guess", supplier: "ACT4" },
  { id: "p069", name: "ACT4 Men's Gift Set (Watch, Bracelet & Dog Tag Necklace)", category: "Fashion", price: 15000, img: "/store/products/prod_1782721680_ab3d1620.jpg", desc: "Three-piece men's accessory set with stainless steel watch, chai", colors: "Silver, Black, White", priceSource: "category guess", supplier: "ACT4" },
  { id: "p070", name: "Men's Watch Gift Set with Bracelet and Dog Tag Necklace", category: "Fashion", price: 15000, img: "/store/products/prod_1782721680_b9c5513a.jpg", desc: "Silver wristwatch with black dial presented in a gift box with m", colors: "silver, black, white", priceSource: "category guess", supplier: "ACT4" },
  { id: "p071", name: "Adjustable Neoprene Knee Brace with Open Patella", category: "Other", price: 6500, img: "/store/products/prod_1782721680_bf53bdb1.jpg", desc: "Open-patella knee support brace with adjustable straps and flexi", colors: "Black, Gray", priceSource: "category guess", supplier: "Phins", featured: true },
  { id: "p072", name: "Patchwork wide-leg jeans (AC805)", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_d6d48613.jpg", desc: "Black baggy jeans with folk-style embroidered patchwork details ", colors: "Black denim with multicolor embroidered patches", priceSource: "category guess", supplier: "ACT4" },
  { id: "p073", name: "Brazil national team football jersey #10", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_e4b24403.jpg", desc: "Nike Brazil home soccer jersey with number 10, displayed on a ma", colors: "yellow with green collar and trim", priceSource: "category guess", supplier: "ACT4" },
  { id: "p074", name: "Cameroon long-sleeve polo shirt", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_fa62c22f.jpg", desc: "Black Cameroon football-style rugby polo with yellow lion logo, ", colors: "black, yellow, red, green", priceSource: "category guess", supplier: "ACT4" },
  { id: "p075", name: "Wrist Support Brace (Adjustable Carpal Tunnel Wrist Splint)", category: "Other", price: 5000, img: "/store/products/prod_1782721681_559b2448.jpg", desc: "Adjustable black neoprene wrist brace with metal splint for pain", colors: "black", priceSource: "category guess", supplier: "Phins", featured: true },
  { id: "p076", name: "Men's Sauna Sweat Neoprene Waist Trainer Vest", category: "Fashion", price: 3500, img: "/store/products/prod_1782721681_bbf5f44c.jpg", desc: "Zip-up neoprene sauna tank top with adjustable waist straps to s", colors: "Black", priceSource: "category guess", supplier: "ACT4" },
  { id: "p077", name: "DIY 3D Mirror Wall Clock Sticker Set", category: "Home", price: 8000, img: "/store/products/04188131-a4a0-4aed-ae25-c8161014dab2.jpeg", desc: "Self-adhesive gold acrylic number wall clock with black hands an", colors: "Gold, black, white, red", priceSource: "category default", supplier: "ACT4", featured: true },
  { id: "p078", name: "Women's two-piece tracksuit set (crop hoodie + wide-leg sweatpan", category: "Fashion", price: 13000, img: "/store/products/IMG-20260202-WA0013.jpg", desc: "Black cropped hoodie and matching wide-leg pants with white refl", colors: "black with white piping", priceSource: "category guess", supplier: "ACT4" },
  { id: "p079", name: "New Era 9FIFTY LA Dodgers Snapback Cap", category: "Fashion", price: 10000, img: "/store/products/IMG_5268.jpeg", desc: "Black and blue LA Dodgers snapback hat by New Era with embroider", colors: "black crown, royal blue brim with white/blue embroidered logo", priceSource: "category default", supplier: "ACT4" },
  { id: "p080", name: "Navy Graphic Print Button-Up Shirt (Free Spirit World Tour / Nas", category: "Fashion", price: 10000, img: "/store/products/photo-output_4.jpeg", desc: "Long-sleeve navy button-up shirt with rock-themed graphic prints", colors: "Navy blue with pink and light blue prints", priceSource: "category default", supplier: "ACT4" },
  { id: "p081", name: "Brazil #10 retro football jersey (Nike-style CBF polo jersey)", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_1412301a.jpg", desc: "Short-sleeve yellow Brasil soccer jersey with number 10, CBF cre", colors: "yellow with green collar, cuffs and trim", priceSource: "category guess", supplier: "ACT4" },
  { id: "p082", name: "Casio Quartz Watches", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_40ef0d6b.jpg", desc: "Two Casio quartz wristwatches with stainless steel straps, black", colors: "black and gold", priceSource: "category guess", supplier: "ACT4" },
  { id: "p083", name: "Men's skeleton automatic sport watch (tonneau case, rubber strap", category: "Fashion", price: 10000, img: "/store/products/prod_1782721680_411e4669.jpg", desc: "Blue-and-black tonneau-cased mechanical watch with exposed skele", colors: "blue, black, silver", priceSource: "category default", supplier: "ACT4" },
  { id: "p084", name: "Needles butterfly logo tracksuit (zip-up jacket and sweatpants s", category: "Fashion", price: 13000, img: "/store/products/prod_1782721680_7b056dd9.jpg", desc: "White velour track set with blue striped sleeves/legs and blue b", colors: "white with royal blue stripes", priceSource: "category guess", supplier: "ACT4" },
  { id: "p085", name: "ACT4 Men's Watch Gift Set (watch, bracelet, necklace)", category: "Fashion", price: 15000, img: "/store/products/prod_1782721680_aebc9ed8.jpg", desc: "Silver men's watch, bracelet and dog-tag necklace set in a black", colors: "silver, black", priceSource: "category guess", supplier: "ACT4" },
  { id: "p086", name: "Tracksuit Set (Zip Jacket + Pants)", category: "Fashion", price: 13000, img: "/store/products/prod_1782721680_cbd64cbd.jpg", desc: "Two-piece zip-up tracksuit with striped sleeve detailing and but", colors: "tan/beige with white and brown stripes", priceSource: "category guess", supplier: "ACT4" },
  { id: "p087", name: "Men's Skeleton Automatic Sport Watch", category: "Fashion", price: 10000, img: "/store/products/prod_1782721680_eaa412bd.jpg", desc: "Blue rubber strap skeleton automatic watch with exposed movement", colors: "black, navy blue, silver/gold accents", priceSource: "category default", supplier: "ACT4" },
  { id: "p088", name: "Hip/pelvic support brace with thigh strap", category: "Other", price: 4500, img: "/store/products/prod_1782721681_b2a2afac.jpg", desc: "Adjustable elastic hip stabilizer belt wrapped around waist and ", colors: "black/gray", priceSource: "category guess", supplier: "Phins" },
  { id: "p089", name: "Men's knitted button-up sweater vest (sleeveless cardigan)", category: "Fashion", price: 4500, img: "/store/products/Best for.jpg", desc: "Diamond-pattern knit vest with navy trim, pockets and buttons, s", colors: "Navy blue and light blue/grey melange", priceSource: "category guess", supplier: "ACT4" },
  { id: "p090", name: "Men's fleece-lined hoodie and tracksuit set", category: "Fashion", price: 13000, img: "/store/products/IMG-20260205-WA0009.jpg", desc: "Black zip-up fleece hoodie and matching jogger pants with gold C", colors: "black with gold accents", priceSource: "category guess", supplier: "ACT4" },
  { id: "p091", name: "Black formal vest with rosette flower buttons", category: "Fashion", price: 10000, img: "/store/products/IMG_5351.jpeg", desc: "Sleeveless black waistcoat with fabric rose embellishments and f", colors: "Black", priceSource: "category default", supplier: "ACT4" },
  { id: "p092", name: "Assorted Vintage Neckties Bundle (Set of 10, ACT 4)", category: "Fashion", price: 10000, img: "/store/products/photo-output_0.jpeg", desc: "Bundle of 10 assorted patterned vintage men's neckties.", colors: "multicolor (navy, sage green, striped, red, gold, paisley)", priceSource: "category default", supplier: "ACT4" },
  { id: "p093", name: "Cartier-style rimless rectangular sunglasses", category: "Fashion", price: 4500, img: "/store/products/photo-output_9.jpeg", desc: "Collection of rimless rectangular sunglasses with metal frames, ", colors: "gold frame, brown/green/clear/blue lenses, black temple tips", priceSource: "category guess", supplier: "ACT4" },
  { id: "p094", name: "Ethnic Patchwork Straight-Leg Jeans (AC806#)", category: "Fashion", price: 10000, img: "/store/products/prod_1782721680_12f7ea5c.jpg", desc: "Straight-leg blue jeans with decorative embroidered patches and ", colors: "blue denim with multicolor embroidery patches", priceSource: "category default", supplier: "ACT4" },
  { id: "p095", name: "ACT 4 Men's Creative Rotating Dial Watch", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_4eefd0cb.jpg", desc: "Black stainless steel quartz watch with unique rotating disc dia", colors: "Black", priceSource: "category guess", supplier: "ACT4" },
  { id: "p096", name: "Men's distressed denim shorts (style 5116, sizes 48-56)", category: "Fashion", price: 10000, img: "/store/products/prod_1782721680_72fe1dc4.jpg", desc: "Dark wash ripped jean shorts with paint splatter, front and back", colors: "Dark blue denim with white paint splatter", priceSource: "category default", supplier: "ACT4" },
  { id: "p097", name: "Distressed denim shorts with cross patches (Zara)", category: "Fashion", price: 10000, img: "/store/products/prod_1782721680_9987ce53.jpg", desc: "Ripped star-print denim shorts decorated with colorful cross pat", colors: "light blue wash and black wash with multicolor cross patches", priceSource: "category default", supplier: "ACT4" },
  { id: "p098", name: "Brazil #10 football jersey (white Nike edition)", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_a6f41e9a.jpg", desc: "White Brazil national team soccer jersey with green trim, number", colors: "white, green, yellow", priceSource: "category guess", supplier: "ACT4" },
  { id: "p099", name: "Brazil national team soccer jersey (number 10, Nike polo style)", category: "Fashion", price: 9000, img: "/store/products/prod_1782721680_b8145263.jpg", desc: "White retro Brasil football jersey with green collar and cuffs, ", colors: "white, green, yellow, blue", priceSource: "category guess", supplier: "ACT4" },
  { id: "p100", name: "Patek Philippe style wristwatch with Arabic numerals", category: "Fashion", price: 12000, img: "/store/products/prod_1782721680_d9353828.jpg", desc: "Quartz wristwatch with metal link band, date window, and Arabic ", colors: "black and white", priceSource: "category guess", supplier: "ACT4" },
  { id: "p101", name: "SBK Adjustable Ankle Support 705 (Neoprene)", category: "Other", price: 6500, img: "/store/products/prod_1782721681_4cc42fe5.jpg", desc: "Adjustable neoprene ankle brace that relieves pain from strain a", colors: "black brace, blue box", priceSource: "category guess", supplier: "Phins" },
  { id: "p102", name: "Mansick hinged knee brace support", category: "Other", price: 6500, img: "/store/products/prod_1782721681_d2a18e98.jpg", desc: "Adjustable compression knee brace with side stabilizers and open", colors: "black with blue accents", priceSource: "category guess", supplier: "Phins" },
];

// ── SUPPLIERS & WHERE THE GOODS LIVE ─────────────────────────
// The store shows goods closest to the customer first and adds
// transport automatically at checkout. EDIT freely.
export const SUPPLIERS = {
  ACT4: {
    name: "ACT4",
    owner: "Princely Alorge",
    goods: "Fashion & general goods",
    label: "Yaoundé — Rue 1.075",
    lat: 3.8480,
    lng: 11.5021,
  },
  Phins: {
    name: "Phins",
    owner: "Phins Medical Equipment",
    goods: "Medical equipment & materials",
    // ASSUMED stock point — change lat/lng if Phins ships from elsewhere.
    label: "Douala — port district",
    lat: 4.0511,
    lng: 9.7679,
  },
} as const;

// ── DELIVERY ZONES — ported 1:1 from the original PHP store ──
// (market folders3/includes/delivery_zones.php + cart.php)
export type DeliveryZone = {
  id: string;
  name: string;
  areas: string;
  price: number; // FCFA
  days: string;
  maxDist?: number; // km from Yaoundé shop (Yaoundé sub-zones)
  bounds?: [number, number, number, number]; // [minLat, maxLat, minLng, maxLng]
};

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: "yaounde-centre",
    name: "Yaoundé Centre-Ville",
    areas: "Bastos, Centre-ville, Nlongkak, Quartier du Lac, Hippodrome, Tsinga, Ekoudou, Briqueterie, Mokolo",
    price: 0,
    days: "Same day",
    maxDist: 3,
  },
  {
    id: "yaounde-peri",
    name: "Yaoundé Périphérique",
    areas: "Biyem-Assi, Ekounou, Ngousso, Mendong, Kondengui, Nsimalen, Awae, Omnisport, Nkolbisson, Efoulan, Madagascar, Obili, Messa",
    price: 500,
    days: "1-2 days",
    maxDist: 15,
  },
  {
    id: "yaounde-eloigne",
    name: "Yaoundé Banlieue",
    areas: "Mfou, Obala, Soa, Olonzain, Mbankomo, Nkolbisson, Ntui, Batschenga, Saa",
    price: 1000,
    days: "2 days",
    maxDist: 50,
  },
  {
    id: "centre",
    name: "Région du Centre",
    areas: "Mbalmayo, Bafia, Nanga-Eboko, Eséka, Akonolinga, Monatélé, Ntui, Batchenga, Okola, Makak, Ngomedzap",
    price: 1500,
    days: "2-3 days",
    bounds: [3.0, 5.5, 10.5, 13.5],
  },
  {
    id: "littoral",
    name: "Région du Littoral",
    areas: "Douala, Bonabéri, Edéa, Nkongsamba, Dizangue, Melong, Loum, Manoka, Mouanko, Yabassi",
    price: 2000,
    days: "2-3 days",
    bounds: [3.5, 5.5, 9.0, 10.8],
  },
  {
    id: "south",
    name: "Région du Sud",
    areas: "Ebolowa, Sangmélima, Kribi, Campo, Lolodorf, Ambam, Djoum, Mintom, Oveng, Akom II",
    price: 2500,
    days: "3-4 days",
    bounds: [1.5, 4.0, 9.5, 13.0],
  },
  {
    id: "west",
    name: "Région de l'Ouest",
    areas: "Bafoussam, Dschang, Bafang, Mbouda, Foumban, Bangangté, Foumbot, Békoko, Koutaba, Penka-Michel",
    price: 2500,
    days: "3-4 days",
    bounds: [4.5, 6.8, 9.0, 11.5],
  },
  {
    id: "southwest",
    name: "Région du Sud-Ouest",
    areas: "Buea, Limbe, Tiko, Kumba, Mamfé, Mutengene, Mbonge, Ekondo-Titi, Fontem, Wum (Bakundu)",
    price: 3000,
    days: "3-5 days",
    bounds: [4.0, 7.0, 8.5, 10.5],
  },
  {
    id: "northwest",
    name: "Région du Nord-Ouest",
    areas: "Bamenda, Kumbo, Wum, Nkwen, Ndop, Bali, Bafut, Kom, Nso, Oku, Jakiri",
    price: 3500,
    days: "4-5 days",
    bounds: [5.0, 7.5, 9.0, 11.0],
  },
  {
    id: "adamawa",
    name: "Région de l'Adamaoua",
    areas: "Ngaoundéré, Meiganga, Tibati, Banyo, Tignère, Djohong, Ngaoundal, Galim, Bankim, Mayo-Baléo",
    price: 4500,
    days: "5-7 days",
    bounds: [5.5, 8.5, 11.5, 15.0],
  },
  {
    id: "east",
    name: "Région de l'Est",
    areas: "Bertoua, Abong-Mbang, Yokadouma, Lomié, Dimako, Doumé, Batouri, Garoua-Boulaï, Kongo, Gari-Gombo",
    price: 4000,
    days: "5-7 days",
    bounds: [2.5, 6.5, 12.0, 16.0],
  },
  {
    id: "north",
    name: "Région du Nord",
    areas: "Garoua, Guider, Lagdo, Tcholliré, Pitoa, Poli, Figuil, Rey-Bouba, Touboro, Mokolo",
    price: 5000,
    days: "5-7 days",
    bounds: [7.0, 10.8, 12.5, 15.8],
  },
  {
    id: "far-north",
    name: "Région de l'Extrême-Nord",
    areas: "Maroua, Kousseri, Yagoua, Mokolo, Kaele, Yoko, Koumogo, Hile-Alifa, Makari, Blangoua",
    price: 5500,
    days: "6-8 days",
    bounds: [9.5, 13.6, 12.5, 15.6],
  },
];

// Cameroon rough bounds + Yaoundé bbox (from cart.php)
export const CAMEROON_BOUNDS = { minLat: 1.0, maxLat: 14.0, minLng: 8.0, maxLng: 16.5 };
export const YAOUNDE_BBOX = { minLat: 3.7, maxLat: 4.15, minLng: 11.2, maxLng: 11.85 };

