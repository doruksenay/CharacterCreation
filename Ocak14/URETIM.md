# Kül Geçidi • Gerçekçi dövüş için üretim planı

İlk hedef yaklaşık 8 saniyelik, oyun sırasında serbest kamerayla incelenebilen bir düello. Demir gardını alır, orakla adım atıp vurur, goblin geriler. İkinci vuruşu goblin savuşturur. Demir silahını toparlayıp yeniden garda girer. Yakın kamera yüzü ve tutuşu, yan kamera yük aktarımını, arka kamera omuz ve pelerin çakışmalarını gösterir.

## XI ile hangi soruyu yanıtladık?

Gerçek bir oyuncunun kılıç hareketini birden fazla bedende aynı orakla kullanabiliyoruz. CMU 02_07 kaydındaki el yolu, gövde ve kalça dönüşleri tepe darbesine yön veriyor. İki el aralığı, adım, dirsek çözümü, zamanlama ve temas oyunda ekleniyor. Kayıtta orak, hedefe çarpma veya karşı oyuncu bulunmuyor. Bu yüzden gerçek bir cismin ağırlığının vuruşu nasıl yavaşlattığını veya bir savunmanın vuruşu nasıl kestiğini bu kayıttan çıkaramayız. Gösterilen bıçak hızı oyunun hesapladığı değerdir.

Demir'in yeni başında bir 3B taramayı kullandık. Diğer başlar, bedenler, goblin, ejderha ve diğer saldırılar önceki sürümden geliyor. Yakın çekimde özellikle göz kapaklarının yüzle birleşimi, saç çizgisi ve sabit mimik hâlâ sorunlu.

## İlk alınacak veya üretilecek malzemeler

| Öncelik | Teslim | Neyi sınayacağız? |
|---|---|---|
| 1 | Aynı sanat yönetiminde bir insan savaşçı ve bir goblin. Düzenlenebilir kaynak dosya, tüm gövde, parmaklar, yüz ve göz hareketleri, iskelet ve boyanmış eklem ağırlıkları. | Çömelince diz ve kalça hacmi, kol kalkınca omuz ve göğüs, çene ve boyun geçişi. |
| 2 | İki elli uzun saplı silahla gard, yüklenme, ileri adım, darbe, boşa vuruş, blokta kesilme, geri çekilme ve yeniden gard. Birlikte zamanlanmış hedef tepkileri ve çekim videosu. | Hareketin başında ve sonunda denge, bıçağın doğru yönden gelmesi ve rakibin temas anında tepki vermesi. |
| 3 | Tek zırh takımı, orak ve savunma aracı. Renk, normal, pürüzlülük, metal ve gerektiğinde geçirgenlik haritaları, ayrı saç ve sakal katmanları. | Aynı ışıkta deri, kumaş, çelik ve tenin ayrışması. Sökülen zırhın altındaki bedenin sürekliliği. |
| 4 | Hedef bilgisayar ve gerçek ekran kartında ölçüm. | Gecikme, görüntü kararlılığı, kare süresi, bellek ve kalabalık maliyeti. |

İlk harcamadan önce örnek hareket dosyası ve örnek iskeleti içe aktaralım. Lisansın düzenlemeye, ticari oyuna ve seçilen dağıtım biçimine izin verdiğini doğrulayalım. Bir oyunda kullanma izni, ham modeli kaynak arşivinde dağıtma hakkını her zaman içermez. Yeni çekim yapılırsa oyuncunun performansı ve varsa yüzü için yazılı kullanım izni alınır.

## Kayıt için teknik şartlar

- Önce lisanslı hazır klipleri deneyelim. Uygun bir klip bulunmazsa dövüş koreografı ve hareket yakalama stüdyosu ile çekelim. Ekipman satın almak gerekmiyor.
- Eğitim için güvenli, keskin kenarsız bir maket kullanılsın. Uzunluğu, iki tutuş konumu ve denge noktası kaydedilsin. Oyuncunun yanı sıra maketin konumu ve yönü de izlensin. Eşli hareketlerde fiziksel temas gerekmiyor.
- Kaynak olarak tercihen saniyede 60 veya 120 örnek, referans A ya da T pozu, kök hareketi, zaman kodu, ölçek ve eksen bilgileriyle FBX alınsın. BVH gelirse silah dönüşleri ve temas işaretleri ayrı alınsın. Çekimle eşzamanlı ön ve yan video saklansın.
- Ayak basma ve kalkma, hedefe ilk değme, blok ve kontrolün kullanıcıya dönebildiği an etiketlensin. İnsan ve Vaşra için aynı hareket ayrı ayrı aktarılıp el ve ayaklar son aşamada kilitlensin. XI içindeki CMU dönüştürücü belirli bir iskelete özeldir. Yeni iskeletin kemik eşlemesi ve referans pozu ayrıca hazırlanır.
- İlk geçişten sonra kılıç ve kalkan birlikte kaydedilsin. Yayda yayı tutan el, kiriş, çekiş eli ve çeneye temas işaretlensin. Ejderhanın kanadı, boynu ve kuyruğu için yaratığa özgü iskelet ve elle canlandırma gerekir.

## Tüm bedenlere giydirme

Kılıç, yay ve orak aynı görünür modeli paylaşır. Her silahta tutuş noktaları, namlu veya bıçak ekseni ve çarpışma hacmi tanımlanır. Ölçek ve el duruşu beden profiline bağlanır. Kalkan için ön kol kayışı, avuç içi ve dış yüz yönü ayrı tutulur.

Zırhta ortak referans beden üzerinden yüzey eşlemesi, kemik ağırlığı aktarımı ve beden farkı için düzeltici şekiller gerekir. Her takılabilir parça kapattığı beden bölgelerini de belirtir. Vaşra'nın topuğu, kuyruğu, kulakları ve baş profili için özel uyarlama gerekir. Yeni parça içe alındığında dört bedende poz taraması yapılıp kesişen örnekler sanatsal düzeltmeye ayrılır. Rastgele bir 3B dosyanın her bedene kendiliğinden oturması garanti edilemez.

## Önerilen kabul ölçütleri

Aşağıdakiler gelecek düello için önerilen hedeflerdir. XI için ölçülmüş performans sonuçları değildir.

1. İki elin hedef tutuş noktasından sapması 1 cm altında kalsın. Basılı ayağın sabit bölümdeki kayması 1 cm altında olsun. Diz yönü ters dönmesin.
2. Silah, ses ve hedef tepkisi ilk temasın bir gösterim karesi içinde buluşsun. Iskalama durumunda hedef tepki vermesin. Blokta silah rakibin içinden geçmesin.
3. Dört bedende önden, yandan ve arkadan normal hızda ve çeyrek hızda izleyelim. Tam zırh ve içlik hallerinde kolun göğüsten, elin sapın içinden ve bacağın etekten çıkıp çıkmadığını denetleyelim.
4. Örnek PC hedefi 1080p ve 60 kare/sn ise kare başına toplam süre 16,7 ms. Önce iki karakteri, sonra kalabalık sahneyi ölçelim. Tepe sürelerini ve ekran kartı belleğini ayrıca kaydedelim.

Tarayıcı sürümü, ekipman ve hareket karşılaştırması için hızlı deneme alanı olarak kalabilir. Yüksek ayrıntılı bir PC sürümü için Unreal Engine 5 ile ayrı bir sahnede aynı düelloyu sınamayı öneriyorum. IK Retargeter ile beden aktarımı, Control Rig ile tutuş düzeltmesi ve Motion Warping ile hedef mesafesi denenebilir. Motor değişimi sahne, malzeme, ekipman ve hareket kodunun taşınmasını gerektirir. İlk karşılaştırma aynı model ve hareketlerle yapılmalı.

Kayıt, tarama, lisans ve çalıştırma ayrıntıları kaynak paketinin OKU.md dosyasındadır.
