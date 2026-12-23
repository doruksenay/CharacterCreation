# Kül Geçidi II

Seren ve Demir için gerçek zamanlı karakter, ekipman ve hareket denemesi. Bilek ve parmak hareketleri, gövde dönüşü ve silah yolları tarayıcıda hesaplanır.

## Çalıştırma

`Kul-Gecidi-II.html` dosyası bütün model, doku, ışık ve kod verilerini içerir. WebGL 2, donanım hızlandırma ve DecompressionStream destekleyen güncel bir masaüstü tarayıcı kullanın. Yerel dosya açılmasını engelleyen bir cihazda HTML'nin bulunduğu klasörden yerel bir HTTP sunucusuyla da çalışabilir.

- Sürükleyerek çevirebilir, tekerlekle veya iki parmağınızla yakınlaşabilirsiniz. Sol menüde yüz, zırh, tutuş ve silah için ayrı kameralar var.
- **1** saldırı, **2** savunma, **3** geri çekilme. **Boşluk** hareketi duraklatır veya sürdürür. Silah seçimi vuruşu değiştirir.
- **H** arayüzü gizler ve geri getirir. Sahneye çift tıklayarak veya gizliyken Esc ile geri dönebilirsiniz.
- Karakter değişimi kuşanılan silahı ve ekipman seçimini korur. Kül Nöbeti ve Mercan için ayrı gövde, omuz, kemer ve eteklik modelleri, ikisi için ortak kolluklar, miğfer, atkı, pelerin ve alt parçalar vardır.
- **Tümünü çıkar** bütün ekipmanı ve silahı kaldırır. Kısa kollu içlik ve kısa altlık iki bedenin de kalıcı parçasıdır. İçlikle silah denemek için bu adımdan sonra yalnızca silahı seçin.
- Miğfer takınca saç ve yüz gizlenir. Saçı değiştirmek miğferi kaldırır. Saç stilleri ve Demir'in sakalı bu sürümün görünüm seçenekleridir.

## Projeyi yeniden derleme

Node.js 24 ile bu dizinde aşağıdaki komutları çalıştırın.

```sh
npm ci
node test.mjs
node build.mjs
```

Çıktı üst dizinde `Kul-Gecidi-II.html` adıyla oluşur. Tarayıcıda çalıştırmak için Node.js gerekmez.

| Dosya | İçerik |
| --- | --- |
| scene.js, index | Kamera, kullanıcı arayüzü, ışık, atmosfer ve malzeme kodu |
| rig.js | Kemik dönüşümleri, el hedefleri, kol ve bacak çözümü, ekipman görünürlüğü ve animasyonlar |
| Katalog.glb | Önceki Kül Geçidi model kütüphanesi. Ortak ekipman buradan seçilir. Bu dosyada tek başına yeni karakterler veya hareketler bulunmaz. |
| cast.json, cast.bin | İki bedenin ağ, ağırlık, doku ve eklem verileri. Yüz ve kıyafet parçaları da dahildir. |
| sunrise.hdr | Yansıma ve çevre aydınlatması |
| test.mjs, test.txt | Sayısal regresyon testi ve ölçüm çıktısı |

## Kapsam ve ölçüm

Orak sapının merkezinden yerel Y ekseninde iki yöne 22,5 cm ilerleyerek tutuş noktaları elde edilir. Her iki kolun erişebildiği konuma sap bir bütün olarak taşınır. Kılıcın tek hedefi kabzanın orta noktasıdır. Boş elde parmaklar kademeli kapanır. Koordinatlar metre cinsindendir.

Sayısal test iki beden, iki set, üç silah seçimi ve dört hareketin 41 anını inceler. Toplam 1.968 örnekte kemik matrislerinin sonlu olduğunu, önkol ile bileğin birleştiğini ve silah sapı ile eldiven merkezleri arasındaki farkı denetler. Bu test yüzey çarpışmasını ölçmez. Hızlı harekette kollar, parmaklar, eteklik veya pelerin bazı açılarda diğer yüzeylerle kesişebilir. Kumaş hareketi işlem tabanlıdır. Yüzeyler arası dinamik kumaş simülasyonu ve hareket yakalama bu sürümde yoktur. Animasyonlar gösterim amaçlıdır. Hasar, düşman ve ağ kodu içermez.

## Kaynaklar

- Önceki Kül Geçidi projesinin zırh setleri ve silahları bu sürümde yeniden bağlandı.
- Bedenler, eklemler, yüz biçimleri, ten dokuları ve temel kıyafetler MakeHuman topluluğunun CC0 kaynaklarından uyarlanmıştır. [MakeHuman](https://github.com/makehumancommunity/makehuman) ve [dağıtılan varlık kütüphanesi](https://github.com/ffunch/vrm-avatar-maker/tree/1435345c66da752e0e7a3b6cbae2c09bb1766c98). Kütüphanenin yazar ve lisans dökümü MAKEHUMAN-ASSETS.md içinde. Bu projede listenin bir bölümü kullanıldı.
- Çevre ışığı [Spruit Sunrise](https://polyhaven.com/a/spruit_sunrise), Poly Haven, CC0. Dosya Three.js r174 örnekleri üzerinden edinildi.
- [Three.js](https://threejs.org/), MIT. Lisans THREE-LICENSE.txt içinde ve tek dosyalık uygulamada bulunur.
