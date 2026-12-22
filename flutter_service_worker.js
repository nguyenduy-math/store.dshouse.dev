'use strict';
const MANIFEST = 'flutter-app-manifest';
const TEMP = 'flutter-temp-cache';
const CACHE_NAME = 'flutter-app-cache';

const RESOURCES = {"flutter_bootstrap.js": "bc8dfe1ccb9448acd87380703f2697e1",
"version.json": "d34c20a61a3579c604d848d20188646c",
"index.html": "3adb7ae52edf215be926b205dbbd42cf",
"/": "3adb7ae52edf215be926b205dbbd42cf",
"main.dart.js": "4f97b548c47bdf84239a1996bc27d9eb",
"flutter.js": "83d881c1dbb6d6bcd6b42e274605b69c",
"favicon.png": "bd1b3152079dc67f82b54ab01079c314",
"icons/Icon-192.png": "12282d2548d44df0421700a9d217e9ce",
"icons/Icon-maskable-192.png": "12282d2548d44df0421700a9d217e9ce",
"icons/Icon-maskable-512.png": "75f2d436471adf78d815ba6d98864fd0",
"icons/Icon-512.png": "75f2d436471adf78d815ba6d98864fd0",
"manifest.json": "4c125287f1d42938f52ad725809825da",
"assets/AssetManifest.json": "3b4d2631a54d0dea5dd0fb364ce52505",
"assets/NOTICES": "80d105b44ffaf5bde272196fa8c4963a",
"assets/FontManifest.json": "dc3d03800ccca4601324923c0b1d6d57",
"assets/AssetManifest.bin.json": "1c71a8ac6ef52dd137d9c2195d2ed760",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "33b7d9392238c04c131b6ce224e13711",
"assets/packages/flutter_map/lib/assets/flutter_map_logo.png": "208d63cc917af9713fc9572bd5c09362",
"assets/packages/wakelock_plus/assets/no_sleep.js": "7748a45cd593f33280669b29c2c8919a",
"assets/shaders/ink_sparkle.frag": "ecc85a2e95f5e9f53123dcaf8cb9b6ce",
"assets/AssetManifest.bin": "740a64b7428af86d4cd61961778f6bc4",
"assets/fonts/MaterialIcons-Regular.otf": "290f02ad229774346f1aa749dd63a210",
"assets/assets/images/christmas_hero.jpg": "0a2be6ef7c740291d4c7ae4d141bff7b",
"assets/assets/images/tank_duel_lobby_bg.jpg": "099f96189e9ffa668b912e96248b4f60",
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
