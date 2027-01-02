'use strict';
const MANIFEST = 'flutter-app-manifest';
const TEMP = 'flutter-temp-cache';
const CACHE_NAME = 'flutter-app-cache';

const RESOURCES = {"flutter_bootstrap.js": "5fde0ab4d382d05c85a52a2cbb5cf840",
"version.json": "3ec721772d850b44b681b5a1652998a5",
"index.html": "6fed888b85b93c69ecf82d3c445161e9",
"/": "6fed888b85b93c69ecf82d3c445161e9",
"main.dart.js": "01b8e173f13b6920d113608ec6983ecd",
"flutter.js": "83d881c1dbb6d6bcd6b42e274605b69c",
"favicon.png": "bd1b3152079dc67f82b54ab01079c314",
"pet/js/glb.js": "477cc1f43e9b88556b95dc4d4f2f9bad",
"pet/js/scene.js": "d59132239033f9d02388cd3bc10d438f",
"pet/js/rig.js": "8c01387fc43aa5e8217558922f0f1b9d",
"pet/js/acts.js": "708370e96076a799736ca4731ef2f45f",
"pet/js/model-pet.js": "43b557cfb7f46aa923526811b2481321",
"pet/js/behaviour.js": "d5d796ef20a72bb15ec9648527927e9c",
"pet/js/puppy.js": "29c2e267c21ab490b848cee042ff34cb",
"pet/puppy.glb": "3687111313dd9e67f45b4bdb59a45b8c",
"pet/still/happy.webp": "ae3d90dc18fdeb4224135db662020cd0",
"pet/still/sad.webp": "cf22043447a54c2bd550372c8d3374c4",
"pet/still/cute.webp": "aedc53b7e0ceb9abcf902a79db6b0b84",
"pet/still/angry.webp": "375bd0bf6c29fb67f722a63e821bd9ac",
"pet/vendor/three-LICENSE.txt": "5c4c9366edb129147b1631f489c93a65",
"pet/vendor/utils/BufferGeometryUtils.js": "c7edaa6ddd54f02026dfb6bcf541e740",
"pet/vendor/three.module.min.js": "954c1c226c332f2aecea3d9d6fbc25d5",
"pet/vendor/loaders/GLTFLoader.js": "96c414ae0562a524c71bdea9ab6f2c07",
"icons/Icon-192.png": "12282d2548d44df0421700a9d217e9ce",
"icons/Icon-maskable-192.png": "12282d2548d44df0421700a9d217e9ce",
"icons/Icon-maskable-512.png": "75f2d436471adf78d815ba6d98864fd0",
"icons/Icon-512.png": "75f2d436471adf78d815ba6d98864fd0",
"manifest.json": "4c125287f1d42938f52ad725809825da",
"assets/AssetManifest.json": "9e911534dd91a276e3b418e707de2414",
"assets/NOTICES": "80d105b44ffaf5bde272196fa8c4963a",
"assets/FontManifest.json": "dc3d03800ccca4601324923c0b1d6d57",
"assets/AssetManifest.bin.json": "757cf4c896da11925aa73da3b382fdd4",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "33b7d9392238c04c131b6ce224e13711",
"assets/packages/flutter_map/lib/assets/flutter_map_logo.png": "208d63cc917af9713fc9572bd5c09362",
"assets/packages/wakelock_plus/assets/no_sleep.js": "7748a45cd593f33280669b29c2c8919a",
"assets/shaders/ink_sparkle.frag": "ecc85a2e95f5e9f53123dcaf8cb9b6ce",
"assets/AssetManifest.bin": "ab5051ad04e0b59fc3266d7600a73b6e",
"assets/fonts/MaterialIcons-Regular.otf": "409513f554665237e6d4462d9324eda0",
"assets/assets/images/christmas_hero.jpg": "0a2be6ef7c740291d4c7ae4d141bff7b",
"assets/assets/images/tank_duel_lobby_bg.jpg": "099f96189e9ffa668b912e96248b4f60",
"assets/assets/bee_shooter/ui/wash_wave_light.png": "72924252d7988ae5f9fccb0d54cbe85c",
"assets/assets/bee_shooter/ui/2.0x/wash_wave_light.png": "33f201d50160d1bfdab8bbac2867d05b",
"assets/assets/bee_shooter/ui/2.0x/heart_empty_dark.png": "d6ce4eb6440d0f35b9a18514acae42c1",
"assets/assets/bee_shooter/ui/2.0x/heart_empty.png": "9fbfcfe1b6757262e6e4afb593361272",
"assets/assets/bee_shooter/ui/2.0x/heart_red.png": "f25b38b7a42b9f49a223ab4a3aee9f5e",
"assets/assets/bee_shooter/ui/2.0x/heart_red_dark.png": "fed39f55e150f59af49b847680282008",
"assets/assets/bee_shooter/ui/2.0x/wash_wave_dark.png": "576494c8aabcdf203a12c2fa995686f0",
"assets/assets/bee_shooter/ui/2.0x/heart_blue.png": "4ad6e8e426212388c723bdcdb00333f2",
"assets/assets/bee_shooter/ui/2.0x/heart_blue_dark.png": "41c6253464a0740f258f31e9904ef135",
"assets/assets/bee_shooter/ui/heart_empty_dark.png": "230a4213b79cf02862a531ed01febb20",
"assets/assets/bee_shooter/ui/heart_empty.png": "aebe8bfbf37a17658bd8d5f16ca41f96",
"assets/assets/bee_shooter/ui/heart_red.png": "e1a745315e53838535be488e7efdca4e",
"assets/assets/bee_shooter/ui/3.0x/wash_wave_light.png": "d4ecd8e9f6c80c6e956b63ead243898a",
"assets/assets/bee_shooter/ui/3.0x/heart_empty_dark.png": "a7d0bccc5b5d84a744ad490d0c6b8091",
"assets/assets/bee_shooter/ui/3.0x/heart_empty.png": "7fe57b76ad16a0719e2fdf676b09dff1",
"assets/assets/bee_shooter/ui/3.0x/heart_red.png": "2325f2151730ef6c49bde78a13a2c6fc",
"assets/assets/bee_shooter/ui/3.0x/heart_red_dark.png": "cf52941114abba5321c0b4156305150a",
"assets/assets/bee_shooter/ui/3.0x/wash_wave_dark.png": "1394ffe6809b492ac9a893c893bfaec8",
"assets/assets/bee_shooter/ui/3.0x/heart_blue.png": "272b67bd83fa8f0c9d4dd59f5dd7ffe8",
"assets/assets/bee_shooter/ui/3.0x/heart_blue_dark.png": "7460bdf40561ec520e6e1e832c02aa4d",
"assets/assets/bee_shooter/ui/heart_red_dark.png": "55e6b4c1ee2f873524437f085c7d4381",
"assets/assets/bee_shooter/ui/wash_wave_dark.png": "421897112a1a8c177640dc702ec93dbe",
"assets/assets/bee_shooter/ui/heart_blue.png": "83bc9ec9db5dcb18017116ccfb242fc8",
"assets/assets/bee_shooter/ui/heart_blue_dark.png": "e86f0b9d8cc22cd2c13349c80d0581c4",
"assets/assets/bee_shooter/planes/plane_shadow.png": "43cb203019899160dbe0a6fb6c04ab44",
"assets/assets/bee_shooter/planes/shield_bubble.png": "f1bbc3ac3edfc3a1463a99d0d322e02f",
"assets/assets/bee_shooter/planes/2.0x/plane_shadow.png": "5c757d49d23333d3d4e627f39c2a1eaa",
"assets/assets/bee_shooter/planes/2.0x/shield_bubble.png": "1625e71468de935759d7133abe0ff238",
"assets/assets/bee_shooter/planes/2.0x/plane_red.png": "da9a8305f64b956b1bc3eb16a828a723",
"assets/assets/bee_shooter/planes/2.0x/plane_red_dark.png": "ee6e01ec12e0cd28ed2b40a5103f5c8a",
"assets/assets/bee_shooter/planes/2.0x/plane_blue_dark.png": "0db88ec8a45f85ac8d97a54ab71043e0",
"assets/assets/bee_shooter/planes/2.0x/plane_blue.png": "d0e65c4a55171b89c3bc4ca6c006b9a8",
"assets/assets/bee_shooter/planes/plane_red.png": "d437f5be8ecb97c137812cf09fa823d3",
"assets/assets/bee_shooter/planes/3.0x/plane_shadow.png": "81a8fa65ecf4fd3879dffd01cb3c290d",
"assets/assets/bee_shooter/planes/3.0x/shield_bubble.png": "e840d01df6728e64bfb715777fa20c44",
"assets/assets/bee_shooter/planes/3.0x/plane_red.png": "970a6d17bd1775c02388e67d91271ea3",
"assets/assets/bee_shooter/planes/3.0x/plane_red_dark.png": "5819fb04fac43fdc2146b4f9183524dd",
"assets/assets/bee_shooter/planes/3.0x/plane_blue_dark.png": "5df2385ae7bb0fe51b6f13f812b760d5",
"assets/assets/bee_shooter/planes/3.0x/plane_blue.png": "1dc2908e3b4c2331e6d74026b362daf0",
"assets/assets/bee_shooter/planes/plane_red_dark.png": "b4599a478e099d5dbd076d373c72b96b",
"assets/assets/bee_shooter/planes/plane_blue_dark.png": "b2ed37860eaac0ccc2439e9fa918e1bc",
"assets/assets/bee_shooter/planes/plane_blue.png": "d54979c85291a7794772244569814f8a",
"assets/assets/bee_shooter/bees/bee_1.png": "fe5642f2f347e8686953a57f38da7aab",
"assets/assets/bee_shooter/bees/bee_sheet.png": "1d0c9cc3ca88b404fe12b69bbdec6e90",
"assets/assets/bee_shooter/bees/bee_0.png": "90f044505bd1bf47e0eff3da0b76ed6a",
"assets/assets/bee_shooter/bees/bee_2.png": "ec37a7feb3bbf4940d11954bca8ce819",
"assets/assets/bee_shooter/bees/2.0x/bee_1.png": "9f4c7825bc92cbc59737966b44486c91",
"assets/assets/bee_shooter/bees/2.0x/bee_sheet.png": "2439360c3253d9983f7a565598db659c",
"assets/assets/bee_shooter/bees/2.0x/bee_0.png": "27ed65ac3c38badbfbacf6d3c1d00afa",
"assets/assets/bee_shooter/bees/2.0x/bee_2.png": "70f29123e450e3cfa17a6df0ddb667e9",
"assets/assets/bee_shooter/bees/3.0x/bee_1.png": "616469d69bd7ecdca274af84c2ab8ee9",
"assets/assets/bee_shooter/bees/3.0x/bee_sheet.png": "bd4cc91a9e7fe43ef460b337cb9a2c02",
"assets/assets/bee_shooter/bees/3.0x/bee_0.png": "b86c7e70aac36b0ec4f4e197c4dab476",
"assets/assets/bee_shooter/bees/3.0x/bee_2.png": "4f4bf78ac05927023e17e92c8e4317f0",
"assets/assets/bee_shooter/drops/badge_heal_small.png": "ecc772a4c8d9a722b6918cda32d1df02",
"assets/assets/bee_shooter/drops/badge_triple_small.png": "c3885b89b31a39fe4044fd221f178857",
"assets/assets/bee_shooter/drops/drop_card.png": "d9238a4e8ba40f133bb18dab2716d672",
"assets/assets/bee_shooter/drops/2.0x/badge_heal_small.png": "e30755e602327636468159df6243dea1",
"assets/assets/bee_shooter/drops/2.0x/badge_triple_small.png": "cea68c4d766b200470974fb55da252af",
"assets/assets/bee_shooter/drops/2.0x/drop_card.png": "56e73fd58ae431d92d58caaeeea6b5e1",
"assets/assets/bee_shooter/drops/2.0x/badge_double_small.png": "2574cb8ebf413043c134c94d27bcdc57",
"assets/assets/bee_shooter/drops/2.0x/badge_shield_small.png": "6256d2c056f0af08896859afedb07995",
"assets/assets/bee_shooter/drops/2.0x/badge_double.png": "05cd2999f63d6021a7e0bad3776d359b",
"assets/assets/bee_shooter/drops/2.0x/badge_shield.png": "ec87cdebd35473caad9ee452f314e28b",
"assets/assets/bee_shooter/drops/2.0x/badge_heal.png": "7738b6d7aa3c00cd6f59d44afaeb089d",
"assets/assets/bee_shooter/drops/2.0x/badge_triple.png": "b6a3930a2a97d58cee6c0d2c7385b869",
"assets/assets/bee_shooter/drops/2.0x/badge_rapid.png": "7e9a44cbb47419d405e426b0192e78c3",
"assets/assets/bee_shooter/drops/2.0x/badge_rapid_small.png": "d506d431664f2eb83de3341d01bceaec",
"assets/assets/bee_shooter/drops/badge_double_small.png": "deed0930a7ee9437038f8d55e8eeb6fb",
"assets/assets/bee_shooter/drops/3.0x/badge_heal_small.png": "cd6d4dc1677764af0e423dba6e3512b1",
"assets/assets/bee_shooter/drops/3.0x/badge_triple_small.png": "a1732e9fae77bc3caea8ae8c4d290422",
"assets/assets/bee_shooter/drops/3.0x/drop_card.png": "04ecc39cbb444f5b6cd0fc7ce258bfe0",
"assets/assets/bee_shooter/drops/3.0x/badge_double_small.png": "b9b1cf6092f5a185c1bda125e6ce10d2",
"assets/assets/bee_shooter/drops/3.0x/badge_shield_small.png": "7aeb5b1e14abc9f8a0ff86763aa6da00",
"assets/assets/bee_shooter/drops/3.0x/badge_double.png": "5d46c4a4ed7de87680ad01d83ff94a99",
"assets/assets/bee_shooter/drops/3.0x/badge_shield.png": "feccc48058a9f268fb87bb146b4e7c31",
"assets/assets/bee_shooter/drops/3.0x/badge_heal.png": "5334c7286ee2ff1efb56881f794a18d6",
"assets/assets/bee_shooter/drops/3.0x/badge_triple.png": "9e6c53354ad292f8e508456c28eb213c",
"assets/assets/bee_shooter/drops/3.0x/badge_rapid.png": "6a4ae20c7375ae851672a777ea7a245c",
"assets/assets/bee_shooter/drops/3.0x/badge_rapid_small.png": "71b44d210ba4f0afbdddd2ab7acd62fc",
"assets/assets/bee_shooter/drops/badge_shield_small.png": "9a25226fa97e7e9c0189d37ed4595b03",
"assets/assets/bee_shooter/drops/badge_double.png": "691126cb308eb91ef32c6c1129f2b744",
"assets/assets/bee_shooter/drops/badge_shield.png": "25a26b1cbb91c4e94f3fa38fa1fecf89",
"assets/assets/bee_shooter/drops/badge_heal.png": "2ad4d0b319f4919c384670de81128492",
"assets/assets/bee_shooter/drops/badge_triple.png": "d4d9e506a951b57109cdef2394854fe1",
"assets/assets/bee_shooter/drops/badge_rapid.png": "0195e3b2ab65a8864310857b85fba952",
"assets/assets/bee_shooter/drops/badge_rapid_small.png": "90d15346997e3d095b210022ac29f0a5",
"assets/assets/bee_shooter/field/field_dark.png": "75d74b2802539b0b31695e393ec8ce58",
"assets/assets/bee_shooter/field/2.0x/field_dark.png": "f0c2683371e412b2a9c5d2eac8005052",
"assets/assets/bee_shooter/field/2.0x/sky_light.png": "2a0af50fc34151d64f2b66d0023bb63f",
"assets/assets/bee_shooter/field/2.0x/sky_dark.png": "78d762a270abae9ca1cb6e7dcf98b2fa",
"assets/assets/bee_shooter/field/2.0x/field_light.png": "2ffd26ccaa53ff75038975867ce852d0",
"assets/assets/bee_shooter/field/2.0x/cloud_dark.png": "7a9999b757caceed8a0ad32bf4be65e9",
"assets/assets/bee_shooter/field/2.0x/cloud_light.png": "8f15400dcf37a49d9dac091d305779cb",
"assets/assets/bee_shooter/field/sky_light.png": "5cb2cd9c7afa78e11dbbd736befe271d",
"assets/assets/bee_shooter/field/3.0x/field_dark.png": "ff4b04887e39bcf8b0e5cfbd4bb653ba",
"assets/assets/bee_shooter/field/3.0x/sky_light.png": "1f639319df2e708740c495f57b2789dd",
"assets/assets/bee_shooter/field/3.0x/sky_dark.png": "a66a15db9cac706872325acffe646365",
"assets/assets/bee_shooter/field/3.0x/field_light.png": "fa5ee6b8dd9d6ff0b3d0d748ffae03c4",
"assets/assets/bee_shooter/field/3.0x/cloud_dark.png": "07ec2ac2ae4e6255dcb786924124aff2",
"assets/assets/bee_shooter/field/3.0x/cloud_light.png": "981585a7ec190de5d764ce92012528c7",
"assets/assets/bee_shooter/field/sky_dark.png": "6bdbfc3780060fc00ff119178a637763",
"assets/assets/bee_shooter/field/field_light.png": "2d27a09b718fb16fd8c3c3dd15f2ff35",
"assets/assets/bee_shooter/field/cloud_dark.png": "6ccf6117534b05001b2f9f135e87e23c",
"assets/assets/bee_shooter/field/cloud_light.png": "155bb847b85a62068a7bc373bb309e13",
"assets/assets/bee_shooter/effects/2.0x/hit_ring_sheet.png": "132a8c7bfa839fe154f6cdaea19d3a0f",
"assets/assets/bee_shooter/effects/2.0x/pop_sheet.png": "0e017c8e1be8eea0ad657932d46b493f",
"assets/assets/bee_shooter/effects/3.0x/hit_ring_sheet.png": "f01cd207168382e1fca7fcc72eac8303",
"assets/assets/bee_shooter/effects/3.0x/pop_sheet.png": "56b76414b9d5bc4e0a1259ae00023c1a",
"assets/assets/bee_shooter/effects/hit_ring_sheet.png": "0e79af5eb75a40b8488c95c0644b12bb",
"assets/assets/bee_shooter/effects/pop_sheet.png": "8c0f311c0c9b350c5172e952171292bd",
"assets/assets/bee_shooter/shots/shot_red.png": "3c80b26a39e58c142c435abdf61cd807",
"assets/assets/bee_shooter/shots/2.0x/shot_red.png": "eea000e7f2215fd6942dcf155f7746ef",
"assets/assets/bee_shooter/shots/2.0x/shot_blue.png": "c6aad2f97764b16cc9455f7019b8372c",
"assets/assets/bee_shooter/shots/2.0x/shot_red_dark.png": "ceace925d99d4f1e47b06ececf5edbc2",
"assets/assets/bee_shooter/shots/2.0x/sting.png": "2b734d54e81c82ff7596c194356d626d",
"assets/assets/bee_shooter/shots/2.0x/shot_blue_dark.png": "a2cf9fa80a470908469a5bc2a4e6c67c",
"assets/assets/bee_shooter/shots/3.0x/shot_red.png": "159f9679b96394866b171e187d8d2de4",
"assets/assets/bee_shooter/shots/3.0x/shot_blue.png": "b10569415537276ae9f4a35399f42a19",
"assets/assets/bee_shooter/shots/3.0x/shot_red_dark.png": "37dba24b765001f5f5968020fbfe403c",
"assets/assets/bee_shooter/shots/3.0x/sting.png": "b3265f5fd16876c0db41901c5174e6d1",
"assets/assets/bee_shooter/shots/3.0x/shot_blue_dark.png": "431884c2d4f4ac85a114f030af0e70f5",
"assets/assets/bee_shooter/shots/shot_blue.png": "847f7278b07cbc130017001fab0beb7a",
"assets/assets/bee_shooter/shots/shot_red_dark.png": "8d9d0d74ec7e78522bfc8c180b4ed676",
"assets/assets/bee_shooter/shots/sting.png": "2a38c7887c0c471eb2c61f88bd2ebb85",
"assets/assets/bee_shooter/shots/shot_blue_dark.png": "c7c7598e07f7d8def70e494bf759489c",
"assets/assets/word_search/star_on.png": "607a76f67829cf6116bcc8009ce8d56c",
"assets/assets/word_search/howto_3_dark.png": "d2ed2075a6d879be169147de789771c3",
"assets/assets/word_search/daily_card_art.png": "823630e1b952ca1bfac796242ee10dd8",
"assets/assets/word_search/howto_2_dark.png": "bf0ad43ef4e751003f8d0ac7477ea7ed",
"assets/assets/word_search/howto_1.png": "74a46a8694b9280ecec672ab45cfd5ad",
"assets/assets/word_search/star_off.png": "7291abe28eeccd3abf0337481491333c",
"assets/assets/word_search/howto_2.png": "fa1d671831db392d3d2c8f8d96299327",
"assets/assets/word_search/howto_3.png": "b5908956dd3fb17a2baf44335eba0670",
"assets/assets/word_search/2.0x/star_on.png": "5016560709671395cc7b5c9ef07511a3",
"assets/assets/word_search/2.0x/howto_3_dark.png": "99516d299551663524de8dd858c611fd",
"assets/assets/word_search/2.0x/daily_card_art.png": "b874f3148dcd68f59b9a6cb9c666dd6f",
"assets/assets/word_search/2.0x/howto_2_dark.png": "0d7f598fec0b3e174caabc79659ebf65",
"assets/assets/word_search/2.0x/howto_1.png": "2a5a10243212b34ff1bb5d8dfbb9a036",
"assets/assets/word_search/2.0x/star_off.png": "aae0ada08c8c24fc9468fa5ebd40b4b1",
"assets/assets/word_search/2.0x/howto_2.png": "a7c9aee2c8711a712d61b1b5f864f6d1",
"assets/assets/word_search/2.0x/howto_3.png": "f408a62fe62c36f866f445f0a265451f",
"assets/assets/word_search/2.0x/daily_card_art_dark.png": "a795bd98ca1fab28242069170204bdc9",
"assets/assets/word_search/2.0x/howto_1_dark.png": "0b83ac1794d442e47d86a37bc272b4de",
"assets/assets/word_search/2.0x/star_off_dark.png": "69c320d9b42c4b0126276220133312e7",
"assets/assets/word_search/daily_card_art_dark.png": "7d62a077c2cacced1ab7b2d1dc1b6d4a",
"assets/assets/word_search/3.0x/star_on.png": "dfa6428a0e6bb7fe1204dea80565eca0",
"assets/assets/word_search/3.0x/howto_3_dark.png": "ddf523b31f53e3296a91a92147bbfc47",
"assets/assets/word_search/3.0x/daily_card_art.png": "cd9fdd62252dee09c9594d8e583126ea",
"assets/assets/word_search/3.0x/howto_2_dark.png": "8644e7640a61100543299c3853ffe891",
"assets/assets/word_search/3.0x/howto_1.png": "b071957647a3ec233e59b38d1448a28a",
"assets/assets/word_search/3.0x/star_off.png": "a4bb270c8ea641eab4c76d27bd127961",
"assets/assets/word_search/3.0x/howto_2.png": "fa467711d91c4e75a98b8a8f37dd97d1",
"assets/assets/word_search/3.0x/howto_3.png": "e74755b2fc4d68abd88158ccbedd2867",
"assets/assets/word_search/3.0x/daily_card_art_dark.png": "2aac9463dd13def1ed600ecbf9061983",
"assets/assets/word_search/3.0x/howto_1_dark.png": "132c3f950f2d344c7e1e667c9075b9a3",
"assets/assets/word_search/3.0x/star_off_dark.png": "5ab56c62d8b07d8febadcff795aafe40",
"assets/assets/word_search/howto_1_dark.png": "0209539bf4f4ff3ee4acf889d8643527",
"assets/assets/word_search/star_off_dark.png": "79ff6c88af8b99e006f3c852a42b7df3",
"assets/assets/tank_duel/crates/crate_red_a_88.png": "0612bc4a4956f7d09ec304bc40895e5d",
"assets/assets/tank_duel/crates/crate_red_c_128.png": "bb99b32e11a1d7b77c2340f02a03bbbf",
"assets/assets/tank_duel/crates/crate_red_b_128.png": "062b32145008584611d0a3afa3d4c597",
"assets/assets/tank_duel/crates/crate_red_c_88.png": "ca31933038cf7e17ac746ec5a88937b8",
"assets/assets/tank_duel/crates/crate_red_a_128.png": "b65eacc32e5c4c0de8e730de9227a2e0",
"assets/assets/tank_duel/crates/crate_red_b_88.png": "629105164f44746e91e35f3842785e34",
"assets/assets/tank_duel/crates/crate_red_a_256.png": "25577e219b5e2268a71e7bbf27a55fc0",
"assets/assets/tank_duel/crates/crate_red_c_256.png": "f4b60a32d5b72b67d6653a3c5fae7cc2",
"assets/assets/tank_duel/crates/crate_red_b_256.png": "cac1213f84c4026e1b5eca2179562737",
"assets/assets/tank_duel/products/product_crate_a_cracked_336x256.png": "54abaf03612515d4597cb9ffaecc40a6",
"assets/assets/tank_duel/products/product_crate_b_336x256.png": "371ada2fa1c585320438d2acd5351f63",
"assets/assets/tank_duel/products/product_crate_a_126x96.png": "ecd0f76d0c037b57fc32565dbd35f479",
"assets/assets/tank_duel/products/product_crate_b_168x128.png": "b96f4a4183985ba79e4a7fd2f3c88d87",
"assets/assets/tank_duel/products/product_crate_a_cracked_168x128.png": "fb2a250f2fbb057def3b2457497b40ac",
"assets/assets/tank_duel/products/product_crate_a_168x128.png": "49475706c99765922e37fa719b90fc5e",
"assets/assets/tank_duel/products/product_crate_a_336x256.png": "988e70b3327533a32e787aadcd572c88",
"assets/assets/tank_duel/products/product_crate_a_cracked_126x96.png": "831d02cf84835f7c4b0790d6c8721d2c",
"assets/assets/tank_duel/products/product_crate_b_126x96.png": "82a0728fe0afbcdd7ab1f43a1004c121",
"assets/assets/tank_duel/ground/battlefield_1200x2000.webp": "5332ddca40b10d8452d1b39cddd68438",
"assets/assets/tank_duel/ground/ground_tile_512.png": "136c77a954182440168261f7cb9c586f",
"assets/assets/tank_duel/ground/ground_tile_256.png": "11dc8063fa1e990835e93fb39fc53f06",
"assets/assets/tank_duel/ground/battlefield_600x1000.jpg": "e0be582e33152d5ccee379af44c45496",
"assets/assets/tank_duel/ground/battlefield_1200x2000.jpg": "51a528eb5f6d9c9d5d7ef4eb44e6b949",
"assets/assets/tank_duel/effects/bullet_blue_64.png": "657220ff8b3657c238b3be6314d2f8f7",
"assets/assets/tank_duel/effects/hit_64.png": "13ecf03b1f0b3c98d9e9bcdb96fc5bc1",
"assets/assets/tank_duel/effects/bullet_red_32.png": "203da521fcdf8c81c87f989748646732",
"assets/assets/tank_duel/effects/explosion_sheet_6x64.png": "2c9a18628f6f118cc4dc8f766172052d",
"assets/assets/tank_duel/effects/bullet_blue_32.png": "9b90aea49605532cad2953c18afe4008",
"assets/assets/tank_duel/effects/bullet_red_64.png": "1e9c649d76d862765f4e6587ea0b954c",
"assets/assets/tank_duel/effects/explosion_sheet_6x128.png": "820d33f85ffec3d788cfdab311ecab5b",
"assets/assets/tank_duel/tanks/tank_shadow_128.png": "ee52af84b04c57b197462aaa47dd1eba",
"assets/assets/tank_duel/tanks/tank_shadow_64.png": "4570e8ca212b994c5deb5369d0f1e6ab",
"assets/assets/tank_duel/tanks/tank_blue_full_64.png": "93f4cb7a66aee55f546f1af3b7a4c1cd",
"assets/assets/tank_duel/tanks/tank_blue_full_256.png": "5dc735ebbc262dba65efcb7cc819e83a",
"assets/assets/tank_duel/tanks/tank_blue_hull_128.png": "3606cf6f56f1d9f3f75947cdf1174d4e",
"assets/assets/tank_duel/tanks/tank_red_hull_64.png": "d9345ec2feab52f1a7dafe9aa5aeb28b",
"assets/assets/tank_duel/tanks/tank_red_full_256.png": "411285b7c98a2266017cf475b02c0990",
"assets/assets/tank_duel/tanks/tank_blue_turret_64.png": "16c38996d4f2a6c82929c28b3a4bcd3e",
"assets/assets/tank_duel/tanks/tank_blue_turret_128.png": "de4ff7d079cf54a4f25511c8dab4cb7b",
"assets/assets/tank_duel/tanks/tank_red_turret_64.png": "728e224c89d013bd67bc0773106855ab",
"assets/assets/tank_duel/tanks/tank_red_hull_128.png": "2371e63fc8d1466059dafc8897694ca4",
"assets/assets/tank_duel/tanks/tank_red_turret_256.png": "7001c994a50f63a575b0a9364280c346",
"assets/assets/tank_duel/tanks/tank_red_full_128.png": "84d2884c006d259011675074bda728c9",
"assets/assets/tank_duel/tanks/tank_blue_turret_256.png": "8665b21020c1b743f765be63171463b5",
"assets/assets/tank_duel/tanks/tank_red_turret_128.png": "f7563d40363a6391ac92a9c7d4378987",
"assets/assets/tank_duel/tanks/tank_red_hull_256.png": "55f646a8b69eb3dc5c3e8a9700f5cb35",
"assets/assets/tank_duel/tanks/tank_blue_hull_64.png": "eb9e79bd9cf4a0df4d03efeceaa6af4b",
"assets/assets/tank_duel/tanks/tank_shadow_256.png": "bf1305f5db89e705ed2006de815f95a5",
"assets/assets/tank_duel/tanks/tank_blue_full_128.png": "c6a4acdb38729dc7f3dded86eba4e134",
"assets/assets/tank_duel/tanks/tank_blue_hull_256.png": "18447db7c91ece63b144e773825ae2ce",
"assets/assets/tank_duel/tanks/tank_red_full_64.png": "0be543714b38b224d0b71b3a1ebae3bb",
"assets/assets/tank_duel_shop/crates/crate_red_a_88.png": "38ef9487056ec06ab42fc9f6c6af7768",
"assets/assets/tank_duel_shop/crates/crate_red_c_128.png": "c5b1de39403b8c52600ad187e4ef513e",
"assets/assets/tank_duel_shop/crates/crate_red_b_128.png": "6c4505a52d5550241a65c17004471b5b",
"assets/assets/tank_duel_shop/crates/crate_red_c_88.png": "7719514c012e724e83e92ae61b16c51b",
"assets/assets/tank_duel_shop/crates/crate_red_a_128.png": "e557dfeccb397a065ab9f83b2970365e",
"assets/assets/tank_duel_shop/crates/crate_red_b_88.png": "7c451c55a87584963115b115d0837717",
"assets/assets/tank_duel_shop/crates/crate_red_a_256.png": "68f01997b3c39b3f3849c0e5954d18dc",
"assets/assets/tank_duel_shop/crates/crate_red_c_256.png": "fbe07d5c49b145717008699fdbfb078f",
"assets/assets/tank_duel_shop/crates/crate_red_b_256.png": "4d77de5244f5b0a0157f1c2475040a9f",
"assets/assets/tank_duel_shop/products/product_crate_a_cracked_336x256.png": "f933a16a2b9775451635fdb9c89d30fa",
"assets/assets/tank_duel_shop/products/product_crate_b_336x256.png": "003bcff38168d8c268aab9e31931fe2e",
"assets/assets/tank_duel_shop/products/product_crate_a_126x96.png": "3e39d81b483b35c8e625ae50869ab729",
"assets/assets/tank_duel_shop/products/product_crate_b_168x128.png": "ff7d21a4bda37b14474178b5094e580a",
"assets/assets/tank_duel_shop/products/product_crate_a_cracked_168x128.png": "1ec3eadefd46d248367061d1b5afb250",
"assets/assets/tank_duel_shop/products/product_crate_a_168x128.png": "af400dbcdab9ce87119f3f2e5db1f3fa",
"assets/assets/tank_duel_shop/products/product_crate_a_336x256.png": "592355d26aed2699ce83a0d2aa2a64d0",
"assets/assets/tank_duel_shop/products/product_crate_a_cracked_126x96.png": "7a12e684cda2be1de7f96172564c204d",
"assets/assets/tank_duel_shop/products/product_crate_b_126x96.png": "a0f0e971612d4b738ce94cfb267be3d4",
"assets/assets/tank_duel_shop/ground/battlefield_1200x2000.webp": "27ffe440fe8540d5f0d24647605b7de5",
"assets/assets/tank_duel_shop/ground/ground_tile_512.png": "885ca95accb569bad091f7621327a326",
"assets/assets/tank_duel_shop/ground/ground_tile_256.png": "832fb08b569738eb996235b9c3b30207",
"assets/assets/tank_duel_shop/ground/battlefield_600x1000.jpg": "e252bafaef97226966aab24d349e56cf",
"assets/assets/tank_duel_shop/ground/battlefield_1200x2000.jpg": "1c2b4568000a29ff67a3a59afd156d98",
"assets/assets/tank_duel_shop/effects/bullet_blue_64.png": "ebcf9a2c1f462d7be8edbdafd2635451",
"assets/assets/tank_duel_shop/effects/hit_64.png": "1433355d055b428820ec7a6508741918",
"assets/assets/tank_duel_shop/effects/bullet_red_32.png": "04c2f9f98dd1d4fde85a4806198f72b8",
"assets/assets/tank_duel_shop/effects/explosion_sheet_6x64.png": "a396f1bd87e0ebb2b44090d6956af9f3",
"assets/assets/tank_duel_shop/effects/bullet_blue_32.png": "e7c568b60d85f97eca7a28e4a39c0878",
"assets/assets/tank_duel_shop/effects/bullet_red_64.png": "0ead6ddecaa7203ef0bfa4fed7ae61cd",
"assets/assets/tank_duel_shop/effects/explosion_sheet_6x128.png": "81e9a4ac3df533b8994ad8ac75bc3f98",
"assets/assets/tank_duel_shop/tanks/tank_shadow_128.png": "94788a9d88dfff87be5bf0fed4f6feef",
"assets/assets/tank_duel_shop/tanks/tank_shadow_64.png": "96e90f1e362fad6cb321bb3d05ebfe8b",
"assets/assets/tank_duel_shop/tanks/tank_blue_full_64.png": "c508dbcc7b9ce6d07e91aa0432f562b8",
"assets/assets/tank_duel_shop/tanks/tank_blue_full_256.png": "f66dfaae06e8b06112faa249e42a55d9",
"assets/assets/tank_duel_shop/tanks/tank_blue_hull_128.png": "3498dba147bc21170a4e00f80e38a52c",
"assets/assets/tank_duel_shop/tanks/tank_red_hull_64.png": "102a3cfa640b2dd92555b6bc4c3a2d0c",
"assets/assets/tank_duel_shop/tanks/tank_red_full_256.png": "19b4d44240ab218709d58293ff11b9a5",
"assets/assets/tank_duel_shop/tanks/tank_blue_turret_64.png": "0966993f02b5daf02aa91b288946a0c8",
"assets/assets/tank_duel_shop/tanks/tank_blue_turret_128.png": "fa1ad3414cbefaedcf23947b1bdc5af5",
"assets/assets/tank_duel_shop/tanks/tank_red_turret_64.png": "dd4549b659f4789c1f6f6a951e2260ff",
"assets/assets/tank_duel_shop/tanks/tank_red_hull_128.png": "0c81b8213129c5feed28f88e39e1ffca",
"assets/assets/tank_duel_shop/tanks/tank_red_turret_256.png": "cdddb8027fb466e1206c0bd9c81ab9ee",
"assets/assets/tank_duel_shop/tanks/tank_red_full_128.png": "d61ed2d9c04531c996edc9ca6b49d62f",
"assets/assets/tank_duel_shop/tanks/tank_blue_turret_256.png": "086b0dba81c7ca84087b67082c37d768",
"assets/assets/tank_duel_shop/tanks/tank_red_turret_128.png": "02249d93f54d3344dd502c6f0e3d51b3",
"assets/assets/tank_duel_shop/tanks/tank_red_hull_256.png": "f32b4bee895cf34d5e3c8fbf0ffbecb8",
"assets/assets/tank_duel_shop/tanks/tank_blue_hull_64.png": "4d81a2435b070f6f04863fa724481c28",
"assets/assets/tank_duel_shop/tanks/tank_shadow_256.png": "cb8a41eb4f04befbdcf0a3466886d191",
"assets/assets/tank_duel_shop/tanks/tank_blue_full_128.png": "7f775c6a44d4f9628aa59b3e564fbe31",
"assets/assets/tank_duel_shop/tanks/tank_blue_hull_256.png": "2e11b5b4990d6686fb50ae5c2b6f0303",
"assets/assets/tank_duel_shop/tanks/tank_red_full_64.png": "cebbc62fe4ad57da37fe8359ca897420",
"assets/assets/day_header/layers/ground_tint.png": "67c0cf32a214494316a496771f07f42b",
"assets/assets/day_header/layers/city_windows.png": "866a4e5de4220cfeb8ed8e385262b5ff",
"assets/assets/day_header/layers/prop_evening.png": "e0501d6e7f029b2b1a81513cb72f3292",
"assets/assets/day_header/layers/2.0x/ground_tint.png": "6ff41f045e04bba17c2bcc4831a3ca42",
"assets/assets/day_header/layers/2.0x/city_windows.png": "d271bfd633fa352bb75c50ea8c43eb4e",
"assets/assets/day_header/layers/2.0x/prop_evening.png": "8dfa7dadefacbe64c45bbe632931f9cd",
"assets/assets/day_header/layers/2.0x/prop_afternoon.png": "82a827fae8fd8622e12715d6f5568b4d",
"assets/assets/day_header/layers/2.0x/prop_dawn.png": "788986a12721ad7b6b0fde29aa29d3dc",
"assets/assets/day_header/layers/2.0x/prop_midday.png": "de350eeb3a0ec68cfed7098560f55a89",
"assets/assets/day_header/layers/2.0x/table_tint.png": "d5b4cc4186128cd218ee0db30302765e",
"assets/assets/day_header/layers/2.0x/blossom_day.png": "c210d2e6619c3d1c1934f2a4449c4ed0",
"assets/assets/day_header/layers/2.0x/moon.png": "4f4764032ce16519225dc6572d0e3e0c",
"assets/assets/day_header/layers/2.0x/skyline_far_tint.png": "e967ba7ad677108e85a27d9c7c4636ea",
"assets/assets/day_header/layers/2.0x/table_shine.png": "c3c18791ad607fe4679dbd659b860915",
"assets/assets/day_header/layers/2.0x/skyline_city_tint.png": "0c6057686cad2d3cf0549875c1814b33",
"assets/assets/day_header/layers/2.0x/prop_sunset.png": "144d7dffeaa2ef6d2dfd17d7f4c94104",
"assets/assets/day_header/layers/2.0x/sun_tint.png": "7ce4403b9c6a5d4b036c248ad58f3f2e",
"assets/assets/day_header/layers/2.0x/sun_reflection_tint.png": "a66fdf190fd3eb3f4f649a632ace0b87",
"assets/assets/day_header/layers/2.0x/blossom_night.png": "b85787de3c5f630ad0abf243f257a9c0",
"assets/assets/day_header/layers/2.0x/prop_morning.png": "29fae21c8760ee2c822b39aec8160a38",
"assets/assets/day_header/layers/2.0x/stars.png": "dfc297e3e0c59ee8a145adf87ce1310b",
"assets/assets/day_header/layers/prop_afternoon.png": "9cbcbb712ab057daae2c3367ed592d1d",
"assets/assets/day_header/layers/prop_dawn.png": "facaabfd0683365c323d5b97c585a5f9",
"assets/assets/day_header/layers/prop_midday.png": "f9b9c46d1fa1b12a98a76abef8f9d39d",
"assets/assets/day_header/layers/3.0x/ground_tint.png": "721fd8e3d8932d5add212287f965327b",
"assets/assets/day_header/layers/3.0x/city_windows.png": "bb60c06bb6a3b955df9de8b8c7733bc3",
"assets/assets/day_header/layers/3.0x/prop_evening.png": "611b79298952e163d27ebdc8dbfea24f",
"assets/assets/day_header/layers/3.0x/prop_afternoon.png": "ade51fd41c61f30e67cba2d3f21362aa",
"assets/assets/day_header/layers/3.0x/prop_dawn.png": "faaf7101c286174d9c61930bb4a69cee",
"assets/assets/day_header/layers/3.0x/prop_midday.png": "64ce194469496738c42d22eb78b62b87",
"assets/assets/day_header/layers/3.0x/table_tint.png": "3bb795f17cc440d07d4c2a3d307254b6",
"assets/assets/day_header/layers/3.0x/blossom_day.png": "792d535b84506e51a698f5ddd5e18b51",
"assets/assets/day_header/layers/3.0x/moon.png": "a18a7e355a95a0bbd77598ca8f07bdb5",
"assets/assets/day_header/layers/3.0x/skyline_far_tint.png": "82996293cf4000642bc8c842f1070d12",
"assets/assets/day_header/layers/3.0x/table_shine.png": "5dbb85c32035a2375c9b8e02d43c57d1",
"assets/assets/day_header/layers/3.0x/skyline_city_tint.png": "0783a05bb46ca2f1669fa3fc4b9b936d",
"assets/assets/day_header/layers/3.0x/prop_sunset.png": "7aa8df35a86e26d339c1450d0e35ab22",
"assets/assets/day_header/layers/3.0x/sun_tint.png": "18c7629782b886128c47517485bf6e9d",
"assets/assets/day_header/layers/3.0x/sun_reflection_tint.png": "bfd9e36c526fb4774c1df8594a2a9465",
"assets/assets/day_header/layers/3.0x/blossom_night.png": "1a14db697f90d70fed3ab4acd7af786f",
"assets/assets/day_header/layers/3.0x/prop_morning.png": "3cc96cd3847c074b3ed9d30ee6f3c1b6",
"assets/assets/day_header/layers/3.0x/stars.png": "794d787fc17a6f803cee514491d3bca8",
"assets/assets/day_header/layers/table_tint.png": "00bc6bd7c54cbb88221b337f97698edd",
"assets/assets/day_header/layers/blossom_day.png": "0ff1ac3c136d47c88a57e1ea7cf020e0",
"assets/assets/day_header/layers/moon.png": "642830b7a5d5ff666304f6463d36c8b5",
"assets/assets/day_header/layers/skyline_far_tint.png": "fc78917b629c0fc739a7d21d503a641e",
"assets/assets/day_header/layers/table_shine.png": "a3e96facdd953dbda0b61b7d7bbb490f",
"assets/assets/day_header/layers/skyline_city_tint.png": "e7efbfd92e4d954e02a58e47f6a644b1",
"assets/assets/day_header/layers/prop_sunset.png": "b0d2b42b53dd431f084d8fd78111b270",
"assets/assets/day_header/layers/sun_tint.png": "4707877d8b08e9c5383b1678e29a73cd",
"assets/assets/day_header/layers/sun_reflection_tint.png": "f0541f86c5ea10844c020a85c28dfa3f",
"assets/assets/day_header/layers/blossom_night.png": "1e2ac9654591773a871636bde55e3506",
"assets/assets/day_header/layers/prop_morning.png": "b95cf4cdb1c12c1c328e8852364c4654",
"assets/assets/day_header/layers/stars.png": "68aab981bb0a72e48f763a8cb646a114",
"assets/assets/mirror_puzzle/tag_a.png": "19ca91a336d4e73c073de333603c9957",
"assets/assets/mirror_puzzle/star_on.png": "798fec8662574230849d72b8e08ef36a",
"assets/assets/mirror_puzzle/source_right.png": "59821254c7ee9d6873978e8ce83da05f",
"assets/assets/mirror_puzzle/howto_3_dark.png": "3d1f07e2bf44df4ac2120ea1d1956109",
"assets/assets/mirror_puzzle/daily_card_art.png": "eaba313f29bae53d3f6b203aff2f5aac",
"assets/assets/mirror_puzzle/howto_2_dark.png": "d392a6cc9c3d124ffd664a174a7c8105",
"assets/assets/mirror_puzzle/tag_b.png": "23884dab3797f604baaec52532932b42",
"assets/assets/mirror_puzzle/howto_1.png": "ca2cdd835085b879de773553201746c2",
"assets/assets/mirror_puzzle/hint_overlay.png": "f073b441760cd1597f7936876da47a75",
"assets/assets/mirror_puzzle/source_left.png": "cc542cd4a1a3d9ae115440c1cd1c96fb",
"assets/assets/mirror_puzzle/star_off.png": "1968179166a633697078db1731def7d1",
"assets/assets/mirror_puzzle/howto_2.png": "8c61ebf3eebd53f98a1806e162c4df54",
"assets/assets/mirror_puzzle/howto_3.png": "fcb1d89cae2b304914a70629b00ffc12",
"assets/assets/mirror_puzzle/2.0x/tag_a.png": "272f8ffede25e193e1c014d2792c94a6",
"assets/assets/mirror_puzzle/2.0x/star_on.png": "a4d7876c6c04c9a416a713e1b9437b2a",
"assets/assets/mirror_puzzle/2.0x/source_right.png": "c989d38ad29ad7d3fc5a0ddbce261aa5",
"assets/assets/mirror_puzzle/2.0x/howto_3_dark.png": "96172c84e3538f7138d28e91a0896457",
"assets/assets/mirror_puzzle/2.0x/daily_card_art.png": "0cbdc70a033c8501db2a37f54fe3c7aa",
"assets/assets/mirror_puzzle/2.0x/howto_2_dark.png": "ad90f808711e2437c002975fc25111c0",
"assets/assets/mirror_puzzle/2.0x/tag_b.png": "6d717c9793c90837327731f10128c8a2",
"assets/assets/mirror_puzzle/2.0x/howto_1.png": "e3d39a4cb7617b46a8699160364cdd4c",
"assets/assets/mirror_puzzle/2.0x/hint_overlay.png": "dcd37c55d364400af19f6034d3fe9a90",
"assets/assets/mirror_puzzle/2.0x/source_left.png": "cb961a833c72a138125458ae2db69487",
"assets/assets/mirror_puzzle/2.0x/star_off.png": "aa32c41fe78312df1daa2281f9bc8288",
"assets/assets/mirror_puzzle/2.0x/howto_2.png": "32f357067e3254ee37d74aa850b0da71",
"assets/assets/mirror_puzzle/2.0x/howto_3.png": "ee4f76d5a4702747ba9cd7b7a124fbaa",
"assets/assets/mirror_puzzle/2.0x/daily_card_art_dark.png": "c6986f1c3a7c2b2002cec855e5b49cac",
"assets/assets/mirror_puzzle/2.0x/target_solved.png": "56b22fd9db798f9f50b0a4afbc193664",
"assets/assets/mirror_puzzle/2.0x/cell_group_b.png": "115805f3cd57c9887216e2c631892dde",
"assets/assets/mirror_puzzle/2.0x/cell_group_a.png": "e0e976101ceb70ca7f694e8c1452c311",
"assets/assets/mirror_puzzle/2.0x/target_idle.png": "fa3c90a00adf75df40c2670bcdf0efe1",
"assets/assets/mirror_puzzle/2.0x/howto_1_dark.png": "d9d0de1cecde1957fa4f28820f7d1bc8",
"assets/assets/mirror_puzzle/2.0x/star_off_dark.png": "bacb8c131717eda6ed81f39c22976c14",
"assets/assets/mirror_puzzle/2.0x/cell_mirror.png": "a0445d64e20725eadbd1f79239a9189a",
"assets/assets/mirror_puzzle/2.0x/cell_wall.png": "7d83724aa6eeb64791affbffd96b9249",
"assets/assets/mirror_puzzle/2.0x/source_up.png": "42d78ce4840263703739198491926173",
"assets/assets/mirror_puzzle/2.0x/mirror_bar.png": "334ba5296c6e605d935655eee257e1e0",
"assets/assets/mirror_puzzle/2.0x/source_down.png": "e32400b2008d5dc1d7b7dff83a2b4ade",
"assets/assets/mirror_puzzle/2.0x/cell_empty_dark.png": "931f8c0024d214b1b48434329d509adf",
"assets/assets/mirror_puzzle/2.0x/cell_empty.png": "7e8c4ccf5a1d77025213080b1685e886",
"assets/assets/mirror_puzzle/daily_card_art_dark.png": "dfc672b1f1b15309c04fdf9af0a33bb1",
"assets/assets/mirror_puzzle/target_solved.png": "aafd8ca56c61e23db7d0f0bab6264af9",
"assets/assets/mirror_puzzle/cell_group_b.png": "5f45da97645fdcdee5cdb4f295ef1c2b",
"assets/assets/mirror_puzzle/cell_group_a.png": "2c78b0a3dcb6b92fce08ced6cca8fdaa",
"assets/assets/mirror_puzzle/3.0x/tag_a.png": "c2dacad4e7e5b06f395a7757c66f0e0e",
"assets/assets/mirror_puzzle/3.0x/star_on.png": "e09b2bf4f4b8d5d7d4eae8da620c162e",
"assets/assets/mirror_puzzle/3.0x/source_right.png": "3860fbb98c61beef07992d891740e1bb",
"assets/assets/mirror_puzzle/3.0x/howto_3_dark.png": "e65ed7609909b582a8b996b0bff241b1",
"assets/assets/mirror_puzzle/3.0x/daily_card_art.png": "e9f15f1f9db751819f462f69f81f0ced",
"assets/assets/mirror_puzzle/3.0x/howto_2_dark.png": "1922b45662deb811a62082bc44417898",
"assets/assets/mirror_puzzle/3.0x/tag_b.png": "b9c891a0d78c1fdc4349b2f866c28e26",
"assets/assets/mirror_puzzle/3.0x/howto_1.png": "f483b593fc819cfb5bf222ade18ec804",
"assets/assets/mirror_puzzle/3.0x/hint_overlay.png": "1a1e4b0c0f2a62f2471a1f79a1469fdb",
"assets/assets/mirror_puzzle/3.0x/source_left.png": "e8508bb82a0e785659df45f04e15a77b",
"assets/assets/mirror_puzzle/3.0x/star_off.png": "53283e8dd69e544a85c73b6b8b86dccd",
"assets/assets/mirror_puzzle/3.0x/howto_2.png": "3ca1396d5571ed4f0c5c664d9e714bc3",
"assets/assets/mirror_puzzle/3.0x/howto_3.png": "fd4b7a286c30216d23d5efcb17218408",
"assets/assets/mirror_puzzle/3.0x/daily_card_art_dark.png": "55fb7b9aa3f472150784fee48051c1f9",
"assets/assets/mirror_puzzle/3.0x/target_solved.png": "f6216a8aed949800f4f3651c52468e62",
"assets/assets/mirror_puzzle/3.0x/cell_group_b.png": "1388a659a49b982d9c94add5f64a8cb3",
"assets/assets/mirror_puzzle/3.0x/cell_group_a.png": "96530a99bac3b190cd494ca8203901dd",
"assets/assets/mirror_puzzle/3.0x/target_idle.png": "44b5c9eed11a6da1051356f60368977a",
"assets/assets/mirror_puzzle/3.0x/howto_1_dark.png": "5286b5b6f9816e5c0e68a252388f2761",
"assets/assets/mirror_puzzle/3.0x/star_off_dark.png": "6ec4c83e5c0cb4451b55efe3aa7d4e33",
"assets/assets/mirror_puzzle/3.0x/cell_mirror.png": "80e769b7bf76806fd128b58bbec0a190",
"assets/assets/mirror_puzzle/3.0x/cell_wall.png": "a2135ae905b7f255f98506c18bb31121",
"assets/assets/mirror_puzzle/3.0x/source_up.png": "8c076208530f0ddd56feaaddd755a3bd",
"assets/assets/mirror_puzzle/3.0x/mirror_bar.png": "22ccdad4bc09a4a074c07b2a926365fe",
"assets/assets/mirror_puzzle/3.0x/source_down.png": "3508ae19d478edb2c44803943e72a939",
"assets/assets/mirror_puzzle/3.0x/cell_empty_dark.png": "9db662875eb8ce471e2e19a89d77bcd0",
"assets/assets/mirror_puzzle/3.0x/cell_empty.png": "ecff1ed666f3379ea3e55ca789a2740b",
"assets/assets/mirror_puzzle/target_idle.png": "ef6c03337eb24696ea74e3f5c712f328",
"assets/assets/mirror_puzzle/howto_1_dark.png": "b0311f5a58f1c5934ec631886daebc35",
"assets/assets/mirror_puzzle/star_off_dark.png": "50db675682fa37b15ec62618b0aeabdb",
"assets/assets/mirror_puzzle/cell_mirror.png": "7953a456b12ef0b520eb9d888d360614",
"assets/assets/mirror_puzzle/cell_wall.png": "009cf7d8aa70656994008ae72daf5e50",
"assets/assets/mirror_puzzle/source_up.png": "6f417783143bda7e100ddf858c141d46",
"assets/assets/mirror_puzzle/mirror_bar.png": "06ac707f96022c0b49319b1dee6f771d",
"assets/assets/mirror_puzzle/source_down.png": "4f2ff65b303e27a9c5a1980e746824f9",
"assets/assets/mirror_puzzle/cell_empty_dark.png": "7706fc29f739c83158a85be6a6a6bd78",
"assets/assets/mirror_puzzle/cell_empty.png": "c470d1e68f51c907291634b879fdeba5",
"canvaskit/skwasm.js": "ea559890a088fe28b4ddf70e17e60052",
"canvaskit/skwasm.js.symbols": "e72c79950c8a8483d826a7f0560573a1",
"canvaskit/canvaskit.js.symbols": "bdcd3835edf8586b6d6edfce8749fb77",
"canvaskit/skwasm.wasm": "39dd80367a4e71582d234948adc521c0",
"canvaskit/chromium/canvaskit.js.symbols": "b61b5f4673c9698029fa0a746a9ad581",
"canvaskit/chromium/canvaskit.js": "8191e843020c832c9cf8852a4b909d4c",
"canvaskit/chromium/canvaskit.wasm": "f504de372e31c8031018a9ec0a9ef5f0",
"canvaskit/canvaskit.js": "728b2d477d9b8c14593d4f9b82b484f3",
"canvaskit/canvaskit.wasm": "7a3f4ae7d65fc1de6a6e7ddd3224bc93"};
// The application shell files that are downloaded before a service worker can
// start.
const CORE = ["main.dart.js",
"index.html",
"flutter_bootstrap.js",
"assets/AssetManifest.bin.json",
"assets/FontManifest.json"];

// During install, the TEMP cache is populated with the application shell files.
self.addEventListener("install", (event) => {
  self.skipWaiting();
  return event.waitUntil(
    caches.open(TEMP).then((cache) => {
      return cache.addAll(
        CORE.map((value) => new Request(value, {'cache': 'reload'})));
    })
  );
});
// During activate, the cache is populated with the temp files downloaded in
// install. If this service worker is upgrading from one with a saved
// MANIFEST, then use this to retain unchanged resource files.
self.addEventListener("activate", function(event) {
  return event.waitUntil(async function() {
    try {
      var contentCache = await caches.open(CACHE_NAME);
      var tempCache = await caches.open(TEMP);
      var manifestCache = await caches.open(MANIFEST);
      var manifest = await manifestCache.match('manifest');
      // When there is no prior manifest, clear the entire cache.
      if (!manifest) {
        await caches.delete(CACHE_NAME);
        contentCache = await caches.open(CACHE_NAME);
        for (var request of await tempCache.keys()) {
          var response = await tempCache.match(request);
          await contentCache.put(request, response);
        }
        await caches.delete(TEMP);
        // Save the manifest to make future upgrades efficient.
        await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
        // Claim client to enable caching on first launch
        self.clients.claim();
        return;
      }
      var oldManifest = await manifest.json();
      var origin = self.location.origin;
      for (var request of await contentCache.keys()) {
        var key = request.url.substring(origin.length + 1);
        if (key == "") {
          key = "/";
        }
        // If a resource from the old manifest is not in the new cache, or if
        // the MD5 sum has changed, delete it. Otherwise the resource is left
        // in the cache and can be reused by the new service worker.
        if (!RESOURCES[key] || RESOURCES[key] != oldManifest[key]) {
          await contentCache.delete(request);
        }
      }
      // Populate the cache with the app shell TEMP files, potentially overwriting
      // cache files preserved above.
      for (var request of await tempCache.keys()) {
        var response = await tempCache.match(request);
        await contentCache.put(request, response);
      }
      await caches.delete(TEMP);
      // Save the manifest to make future upgrades efficient.
      await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
      // Claim client to enable caching on first launch
      self.clients.claim();
      return;
    } catch (err) {
      // On an unhandled exception the state of the cache cannot be guaranteed.
      console.error('Failed to upgrade service worker: ' + err);
      await caches.delete(CACHE_NAME);
      await caches.delete(TEMP);
      await caches.delete(MANIFEST);
    }
  }());
});
// The fetch handler redirects requests for RESOURCE files to the service
// worker cache.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== 'GET') {
    return;
  }
  var origin = self.location.origin;
  var key = event.request.url.substring(origin.length + 1);
  // Redirect URLs to the index.html
  if (key.indexOf('?v=') != -1) {
    key = key.split('?v=')[0];
  }
  if (event.request.url == origin || event.request.url.startsWith(origin + '/#') || key == '') {
    key = '/';
  }
  // If the URL is not the RESOURCE list then return to signal that the
  // browser should take over.
  if (!RESOURCES[key]) {
    return;
  }
  // If the URL is the index.html, perform an online-first request.
  if (key == '/') {
    return onlineFirst(event);
  }
  event.respondWith(caches.open(CACHE_NAME)
    .then((cache) =>  {
      return cache.match(event.request).then((response) => {
        // Either respond with the cached resource, or perform a fetch and
        // lazily populate the cache only if the resource was successfully fetched.
        return response || fetch(event.request).then((response) => {
          if (response && Boolean(response.ok)) {
            cache.put(event.request, response.clone());
          }
          return response;
        });
      })
    })
  );
});
self.addEventListener('message', (event) => {
  // SkipWaiting can be used to immediately activate a waiting service worker.
  // This will also require a page refresh triggered by the main worker.
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  if (event.data === 'downloadOffline') {
    downloadOffline();
    return;
  }
});
// Download offline will check the RESOURCES for all files not in the cache
// and populate them.
async function downloadOffline() {
  var resources = [];
  var contentCache = await caches.open(CACHE_NAME);
  var currentContent = {};
  for (var request of await contentCache.keys()) {
    var key = request.url.substring(origin.length + 1);
    if (key == "") {
      key = "/";
    }
    currentContent[key] = true;
  }
  for (var resourceKey of Object.keys(RESOURCES)) {
    if (!currentContent[resourceKey]) {
      resources.push(resourceKey);
    }
  }
  return contentCache.addAll(resources);
}
// Attempt to download the resource online before falling back to
// the offline cache.
function onlineFirst(event) {
  return event.respondWith(
    fetch(event.request).then((response) => {
      return caches.open(CACHE_NAME).then((cache) => {
        cache.put(event.request, response.clone());
        return response;
      });
    }).catch((error) => {
      return caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((response) => {
          if (response != null) {
            return response;
          }
          throw error;
        });
      });
    })
  );
}
