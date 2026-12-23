# Kül Geçidi XIV • Ayazkan

HTML tek başına çalışır. Bütün yerleşik modeller, animasyonlar, kod ve dokular dosyanın içindedir. WebGL 2 destekli, donanım hızlandırması açık güncel bir masaüstü tarayıcısı önerilir. Yerel HTML dosyalarının kapalı olduğu ortamlarda dosyayı bir HTTP sunucusundan da açabilirsiniz.

## XIV sürümünde kanca ve gözler

**Meydan** ekranında orak kuşanılıyken **6** veya **Kancayla çek** hareketi başlatır. Başka bir vuruş oynuyorsa hareket sıraya girer. Bu hareket ağır orak gardını kullanır. **1** ile tepe darbesi, **5** ile önceki düello oynanabilir. **½ hız**, **Tekrar** ve **Boşluk** yeni harekette de çalışır. Durakladığınızda zaman çubuğunu sürükleyerek teması yakından inceleyebilirsiniz. **H** arayüzü gizler ve geri getirir.

- **Yüklenme ve kesiş** · Demir gövdesini sola çevirir ve ön ayağını basarak orağı yandan savurur. Ellerin sap üzerindeki mesafesi 45 cm kalır.
- **Temas** · 2,60 saniyelik hareketin başlamasından yaklaşık 0,89 saniye sonra bıçak goblinin göğüs kayışındaki metal tokaya takılır. İlk 70 ms boyunca bıçak çok az ilerler. Metal darbesi, kıvılcım ve kısa kamera sarsıntısı bu noktada başlar. Ekrandaki hız, ucun son 26 ms'deki tasarlanmış yolundan hesaplanır. İtki değeri oyun için seçilen etkin kütle ve temas katsayısına dayalı bir tahmindir.
- **Çekiş** · Göğüsteki bağlama noktası bıçak ucuyla birlikte kahramana doğru yaklaşık 46 cm ilerler. Hareket başladıktan yaklaşık 1,53 saniye sonra kanca kurtulur. Rakip momentumla öne sendeleyip iki adımda dengesini bulur. Bu mesafe başın veya ayakların toplam yolu değildir.
- **Kapsam** · Yeni hareket anahtar pozlar ve ters kinematikle hazırlanmıştır. Tepe darbesinin hareket yakalama seçeneği ayrı çalışır. Bağlama noktaları yerleşik orakla meydandaki gobline göre ayarlandı. Farklı bıçak geometrili harici modellerde temas kayabilir. Bu hareket genel bir fizik veya çarpışma simülasyonu yapmaz.
- **Gözler** · Demir'in taranmış yüzünden kırmızı iz kaldırıldı. Göz kapaklarının yüzeyi göz küresinin eğimine göre şekilleniyor. Açıklık, göz kırpma, iris hizası, kapak gölgesi ve yansıma yeniden ayarlandı. **Yüz** görünümünde inceleyebilirsiniz.
- **Doğrulama** · `node hook-test.mjs` iki ırk ve iki beden için 1.001'er örnekte sap aralığını, bacak ve kol uzunluklarını, bilek dönüşünü, destek ayağını, goblinin eklemlerini ve kancanın kilidini sınar. Geometri kontrolleri her kostüm ve her kamera açısında hiç kesişme olmayacağını garanti etmez.

## XIII sürümünde saç, sakal ve omuzluk

**Demir** seçiliyken **Yüz** görünümünü açın. **Kısa kes** ve **Geri tara** arasında geçiş yapın. **Sakal** düğmesi sakal ve bıyığı birlikte açıp kapatır. Taranmış baş etkin olmalıdır. **B** ile ilk başa geçildiğinde eski saçlar geri gelir. Miğfer başı ve üzerindeki tüm telleri gizler.

**Meydan** görünümünde **P** tuşu orak hazırlığının tepesinde durur. Burada **Omuzluk** seçeneğini açıp kapatarak yüzün ne kadarının göründüğünü inceleyebilirsiniz. **1** vuruşu başlatır.

- **Yüz** — Demir'in taranmış başında saç çizgisi, favoriler, kaşlar, bıyık ve çene için ayrı alanlar tanımlandı. Teller taramanın yüzeyindeki üçgenlere bağlıdır. Kısa kesim aynı kökleri kullanan ikinci bir 3B biçimdir. Işık tepkisini telin yönü ve alttaki yüzey belirler. Teller tek tek fizik simülasyonu yapmaz.
- **Omuzluk** — Kül Nöbeti kürkü göğüsle birlikte döndüğü için kol yukarı kalktığında çenenin önünde kalıyordu. Yeni kürk her omuzluğun kendi çelik yüzeyinden çıkar. Yeni omuz ekipmanı takılınca çelikle birlikte gizlenir. Bu düzenleme dört karakteri de kapsar.
- **Çizim** — Yüksek ayarda yüz kamerası, çıktı alanının en fazla dört katı kadar örnek alır. Ek örnekler için üst sınır 3,35 milyon pikseldir. Kamera baştan 2,5 metreden uzağa gittiğinde saç, bıyık ve sakal aynı kökleri koruyarak daha az üçgenle çizilir. Yakın ve uzak görünümdeki üçgen sayıları gerçek zamanlı kare hızı ölçümü değildir.
- **Kapsam** — Diğer yüzler ve saçlar, orak hareketi ve temas zamanları XII ile aynıdır. Hazır ekipmanlarda ve örnek pozlarda denenmiştir. Çok yakından bakıldığında tek tek teller, kenar titreşimi veya bazı açılarda zırh geçişleri fark edilebilir.

## XII sürümünde orak hazırlığı

Meydan açıldığında **Ağır vuruş**, **Mocap** ve **Tam** seçilidir. **1** ile hareketi başlatın. **P** veya **Tepe pozu** ile vuruşun başlangıcından yaklaşık 0,72 saniye sonra durun. **G** ile kamerayı ve zamanı değiştirmeden XI ve Tam arasında geçin. **Orta** düğmesi ara pozu gösterir. **Boşluk** aynı yerden devam eder. **1** yeni bir vuruş başlatır. Geri çekiş seçenekleri iki elle yapılan tek orak vuruşunun mocap sürümünde görünür.

| Demir'in tutuş noktaları | Sağ el | Sol el |
| --- | --- | --- |
| XI | 45,2 cm önde | 15,2 cm önde |
| Orta | 19,2 cm önde | 13,4 cm geride |
| Tam | 12,7 cm geride | 42,5 cm geride |

Dikey telefon ekranında meydan kamerası, tam kaldırışta kancanın kadraja sığması için biraz geriden bakar. Masaüstündeki kadraj korunur.

Tablo karakterin baş eklemini başlangıç kabul eder. Ölçüm, karakterin yerel ileri eksenindeki farktır. Kül Nöbeti takılı, miğfer çıkarılmış, zaman 0,71744 saniyedir. Nefes hareketi ve kontrol zamanına bağlı küçük farklar olabilir.

Aynı CMU kaydını kullandık. Geri çekişi oyunda artırdık. Önce göğüs açılır ve omuzlar geriye gider. İki elin orta noktası başın üstünden bir yay çizerek geri geçer. Kanca biraz daha geç döner. Kol uzunluklarını ve sap üzerindeki 45 cm tutuş aralığını korumak için gövde ve silah hedefleri önce hesaplanır, ardından dirsekler ve bilekler çözülür. Kollar yukarı kalkarken omuzluğun dönme yönü dışa doğru sabitlenir.

Bu düzenleme yeni bir çekim içermez. İlk temastan önce üç seçenek de aynı yola bağlanır. Dört karakterin temas tablosu tekrar hesaplandı ve XI ile aynı çıktı. Üçlü seri, düello, savunma, diğer silahlar ve karakter modelleri önceki sürümdeki gibidir.

## Önceki sürümlerle karşılaştırma

- **Meydan** görünümünde **1** ile harekete başlayın. Üstteki **Mocap** düğmesi veya **C**, iki elli orakta kayıt destekli saldırı ve önceki anahtar poz animasyonu arasında geçiş yapar. Oynatırken hareket baştan başlar. Duraklattığınızda aynı zaman konumunu koruyarak değiştirebilirsiniz. **V** ile üçlü seriye geçince bu karşılaştırma kapanır.
- Demir seçiliyken **Yüz** görünümünde **B** ile taramadan uyarlanan yeni baş ile ilk yüz arasında geçin. Bu işlem miğferi çıkarır. Saç ve sakalı ayrı ayrı deneyebilirsiniz. Taranmış yüz bu sürümde yalnızca insan erkek gövdesine bağlıdır.
- Orak darbesi iki ırkta ve iki bedende de mevcuttur. Diğer silahlar, savunma, düello ve goblin tepkileri önceki sürümdeki hareket düzenini kullanır. Tarama ve kayıtlı hareket farklı kaynaklardan gelir. Oyuncu ve tarama arasında kimlik eşlemesi yapılmaz.

### Hareketin kaynağı

CMU Graphics Lab veri tabanındaki **02_07** bir kılıç egzersizidir. Orak için bu egzersizin ikinci dikey kesişi kullanıldı. Ham dosya `02_07.bvh` içinde 2.252 örnek vardır. Saniyede yaklaşık 120 örnek kaydedilmiştir. Başlangıçtaki kalibrasyon pozuyla boyutları normalize ediyoruz. `convert-cmu.py` kemik dönüşümlerini kökten uca birleştirir. Sıfırdan numaralanan 240–530 aralığından gövde, baş, kalça dönüşleri, kalça konumu, el merkezi ve elleri birleştiren eksen hesaplanır. Kısa bir Gauss filtresiyle gürültü azaltılır. Sonuç 291 satırdır ve `cmu.json` dosyasındadır.

`capture.js` kaydı orakla kullanılacak şekilde yeniden zamanlar. Oyuncunun yerinde yaptığı harekete öne adım eklenir. Eller arasındaki sabit açıklık, omuz sınırları, bıçak düzlemi ve hedef konumu için düzeltmeler uygulanır. Başlangıç ve bitiş eski gardla harmanlanır. Kaydedilmiş bir orak hareketi veya tam vücut hareketinin bire bir aktarımı değildir. Temas tablosu `live.json` bu uyarlamaya özgüdür. Gösterilen hızlar uyarlamadan ve hızlandırmadan sonraki sanal bıçak noktasına aittir.

### Baş modeli

`portrait.js` özgün taramanın çenesini, kaş çıkıntısını, boynunu ve oranlarını Demir'e göre uyarlar. Renk, normal ve parlaklık haritalarından yararlanır. Gözler, kırpma, saç ve sakal oyun motorunda eklenir. Yüz ifadeleri için kas tabanlı bir yüz iskeleti veya oyuncu kaydı bulunmuyor. Özellikle çok yakın çekimlerde göz kapağı, ağız ve boyun sınırlarında küçük açıklıklar görülebilir.

## Tepe darbesi

Demo, Demir’i Kül Nöbeti zırhı ve iki elli orakla meydanda gösterir. **1** veya **Tepe darbesi** tek bir ağır saldırı oynatır. Kamera ilk açıldığında karakteri yandan gösterir. Fareyle döndürdüğünüzde yakınlaşmayı siz kontrol edersiniz. **H** arayüzü gizler ve geri getirir. Miğfer başlangıçta kapalıdır.

- **V** veya üstteki **Ağır vuruş** düğmesi, tek vuruş ile IX sürümündeki üçlü seri arasında geçiş yapar. Düğmedeki yazı seçili modu gösterir. **1** bu modu oynatır.
- **2** savunma, **3** geri adım, **4** karşı saldırı, **5** önceki düello koreografisidir. Düelloda orak serisi korunur. Yeni tepe darbesini tek başına izlemek için düelloyu bitirip ağır vuruş modunda **1** tuşuna basın.
- **Tekrar** döngüyü açar. **½ hız** ile ağır çekime geçin. **Boşluk** ile durdurun veya zaman çubuğunu sürükleyin. **M** sesleri açıp kapatır. Sesleri başlatmak için bir hareketi düğmeyle ya da tuşla oynatın. **Q** görüntü kalitesini değiştirir.
- Farklı bir iskelette denemek için Vaşra ve Kadın’ı seçin. Miğferi çıkarın, Mercan zırhını ve Kış kürkünü seçin. Meydan'a dönüp **1** tuşuna basın.

### Tek darbe nasıl çalışıyor

1. `overhead.js` içindeki 2,36 saniyelik harekette kalça ağırlığı önce geriye alır. Ön ayak ileri çıkar, taban yere oturur ve kalça göğüsten önce dönmeye başlar. Göğüs ve sap eğrileri ayrı örneklenir. Sapın yönü, omuz dönüşünden bağımsızdır. `rig.js` iki eli aynı sap üzerinde 45 cm arayla çözer. Eski mod elle belirlenmiş ana pozlar ve ters kinematik kullanır. Kayıt modunda yukarıda tarif edilen uyarlama devreye girer.
2. `bake-impact.mjs --heavy` her ırk ve beden için bir temas hesaplar. Yerleşik orakta dört temas da goblinin baş ağındaki üçgenlerle bulundu. Her kaydın konumu, hızı ve yönü `heavy.json` dosyasındadır. 240 Hz ile üretilen bu tablo sahneye özeldir. Başka şekilli bir orak veya bağımsız hareket eden bir hedef için yeniden hesaplanmalıdır.
3. `dynamics.js` temasta zaman akışını 71 ms boyunca yavaşlatır. Bıçak inerken goblin kolunu kaldırır, darbe gövdeye ve başa yansır, ardından goblin iki kısa adımla uzaklaşır. `stagger.js` diz ve ayakları, `ground.js` toprak parçacıklarını, `sound.js` adım ve darbe seslerini yönetir. Hareketi azaltma tercihi açıksa kamera tepkisi kapanır.
4. Kütleler ve esneklik birer tasarım parametresidir. Tekli vuruşta etkin orak kütlesi 4,24 kg, hedef kütlesi 16 kg ve geri sekme katsayısı 0,12 seçildi. Ekrandaki m/s, temasta bıçak üzerindeki noktanın hızını verir. N·s cinsinden itki yalnızca yüzeye dik hız bileşeninden hesaplanır. Bunlar sanal koordinatlardaki değerlerdir.
5. `iron.js` orak ağzını ve zırh malzemelerini, `ruins.js` meydandaki taş kemerleri ve otları oluşturur. Temel gövdeler ve Vaşra başı önceki sürümden gelir.

### Üçlü seri ve diğer silahlar

Orak seçiliyken **V** ile **Üçlü seri** moduna geçin. İlk ve son vuruş yukarıdan gelir. İkinci vuruş ters yönde ilerler. `chop-test.mjs` bu serinin, karşı saldırının ve düellonun toplam 24 baş üstü darbesini denetler.

Kılıç ve silahsız dövüşte **V** önceki zamanlama ile temas tabanlı zamanlama arasında geçiş yapar.

- **Darbe · Eski** önceki yüklenme hareketini ve önceden belirlenmiş tepki zamanlarını kullanır. Ses, yeni darbe tepkisi ve ek kamera hareketi kapanır. İki görüntü aynı sahneyi, malzemeleri ve karakterleri kullanır.
- **Darbe · Yeni** temas çevresinde hareket süresini yeniden dağıtır. Duruş, geri tepme, kıvılcım ve ses aynı olaya bağlanır. Kısa kamera tepkisi işletim sisteminde hareketi azalt seçeneği açıkken kapanır. Meydan dışındaki solo provada hedef olmadığı için temas freni ve goblin tepkisi yoktur.
- Yenilikler orak, kılıç, kalkan darbesi ve yumrukla yapılan seri, karşı saldırı ve düello için geçerlidir. Kalkansız durumda kalkan darbesi üretilmez. Ok uçuşu ve pala blokları kendi zamanlamasını kullanır.
- İsteğe bağlı `node lab.mjs` komutunun oluşturduğu **Darbe-Atolyesi-IX.html**, IX sürümündeki üçlü serinin ikinci kesişi için ölçüm grafiğini ve ayarlanabilir kütle, açı ve hız hesabını içerir. Hesaplayıcı sahnedeki değerleri değiştirmez.

## Üçlü seride hesap ve sınırlar

Demir'in ikinci orak kesişinde zaman eşlemesi öncesi 6,00 m/s, ilk temasın hemen öncesinde yaklaşık 9,30 m/s hız hesaplanır. Klasik modda aynı bıçak noktası 0,99 m/s hızla yüz modeline girer. Temas 1,274 saniye civarındadır. Önceki efekt zamanlayıcısı 0,59 × 2,54 = 1,499 saniyeye kurulmuştu. Yenide yüz kesişimi ve tepki başlangıcı yaklaşık 1,390 saniyedir. Bu sonuçlar model koordinatları metre olarak yorumlanan sanal ölçümlerdir.

1. **bake-impact.mjs** ve **surface.mjs** iki beden, iki ırk, üç yakın dövüş silah durumu ve üç seri için 240 Hz örnekler kullanır. Kavis, kılıç ağzı, kalkan ve el noktalarının kareler arası doğruları hedefe karşı sınanır. Keskin silahlarda hareketli yüzün yerel üçgenleri, gövdede küresel hacimler kullanılır. Yüzle ve gövdeyle kesişme bulunmazsa yaklaşık baş hacmine dönülür. Kalkan ve yumruk için hacimlere temas payı eklenir.
2. **tracks.json** sahneye özel ön hesaplamadır. Her bir olayda temas zamanı, konumu, yönü, toplam hız ve normal bileşen saklanır. **classic.json** hesaplayıcıdaki eski hareketin referansıdır. Solunum evresi, zırh ve dışarıdan takılan silahın şekli gerçek görüntüde fark yaratabilir. Serbest hareket eden hedefler veya keyfî silah geometrisi için çalışma anında yeniden çarpışma çözümü gerekir.
3. **dynamics.js** iki tarafta hız ve konumu koruyan kübik zaman eğrisi uygular. Darbede silah hareketine küçük bir pay bırakır. El ve ayaklar yeni zamanla tekrar çözülür. İtki yaklaşık olarak J = (1 + e) × vₙ / (1/m + 1/M). Hedefin ilk hızı ihmal edilir. Orak için m = 3,4 kg, hedef için M = 16 kg, e = 0,12 tasarım parametreleridir. Fren süresi saniye olarak min(0,060, 0,022 + 0,00095 × J) seçilmiştir.
4. Gövde tepkisi x(t) = (J/M) × exp(−10t) × sin(12t) / 12. Bu çıktı ölçeklenerek dönüşlere ve kalçanın geriye kaymasına uygulanır. Baş 31 ms, kollar 52 ms gecikir. **sound.js** rüzgâr, darbe ve metal sesini üretir.
5. **impact-test.mjs** 112 olayda zamanlamayı, temas öncesi ve sonrası davranışı, geri tepme gecikmelerini, boşa giden hamleleri ve ses genliğini kontrol eder. **motion-test.mjs**, **duel-test.mjs** ve **limb-test.mjs** yeni zaman eğrisini kullanır. Tam fizik simülasyonu ve hareket yakalama verisi yoktur.

İnsan teninde gözeneklerin yüzey normallerine etkisi, yüz bölgesine bağlı pürüzlülük ve kenarlardaki sıcak ışık katkısı düzenlendi. Deri altı ışık taşınımı yaklaşık görsel bir etkidir. Yüz kamerası başın hareketini izler. Kullanıcı kamerayı sürüklediğinde kontrol kendisine geçer.

## İlk tur

Demir, Kül Nöbeti zırhı ve iki elli orakla meydanda açılır. **2** ile iki darbeyi karşılayın. **½ hız** ve **Tekrar** ile savunmayı inceleyebilirsiniz. **Boşluk** ile durdurun. Zaman çubuğunun yaklaşık %38 ve %62 konumlarında pala ile orak sapının buluşmasını görebilirsiniz. **H** arayüzü açıp kapatır.

**Tam boy** görünümünde **1** ile seçili orak saldırısını başlatın. Karakterin çevresinde dönerek dirseğin göğüslüğe uzaklığını ve botun dizden bileğe uzanan kısmını inceleyin. **Kılıç** seçerseniz **4** ile kalkanı ileri sürüp kılıçla karşılık verebilirsiniz. **5** veya **Düello** ile meydandaki dövüşü başlatın. **Boşluk** ile durdurup zaman çubuğunu sürükleyin. Hareket sırasında fareyle sahneyi çevirdiğinizde kamera kontrolü size geçer. **5** ile sekansı bitirip **Meydan** görünümüne dönebilirsiniz.

**Meydan** kahramanı, Ayazkan adlı ejderhayı ve Gırıh adlı goblini birlikte gösterir. Soldaki **Ejderha**, **Kanat açıklığı** ve **Goblin** düğmeleriyle yaratıkların ayrı kameralarına geçebilirsiniz. Canavar seçiliyken 1–4 tuşlarının işlevi değişir. Ejderha kükreyip ısırabilir, goblin pala savurabilir. Meydan'a dönünce karakterinizin ekipmanları korunur.

**Kılıç** ile **Kızıl alev** açık gelir. Ateşin rengi çevredeki yüzeylere yansır. Alevleri kapatıp **Tutuş** seçeneğiyle sağ eli inceleyebilirsiniz. Aynı düğme **Kalkan tutuşu** adını alır. Tekrar seçtiğinizde kamera sol elin kalkanın arkasındaki sapı kavrayışına geçer. **Kılıç tutuşu** ile sağ ele dönebilirsiniz. Kolluk dirsek ile bilek arasındaki gerçek mesafeden ölçeklenir. Bileklik elin dönüşünün bir kısmını izler. Vaşra'nın botu diz, yüksek topuk ve ayağın ön kısmına ayrı ağırlıklarla bağlıdır.

**Yay** seçildiğinde sol eldeki kalkan çıkar. Meydan'da **Hedef** düğmesine basarak yaratık değiştirin. Atış öncesi kiriş gerilir, yay kolları esner. Ok bırakıldığı andan itibaren elden bağımsız uçar. **Tam boy** kamerasında atıcının yandan görünüşünü, **Silah** kamerasında yayı inceleyebilirsiniz. **Yüz**, **Zırh** ve **Tutuş** kameralarından bir saldırı başlatmak tam boy görünümüne döndürür.

Telefonda sağ üstteki **Teçhizat** menüsünü açın. Görüntü takılıyorsa panelin altındaki **Görüntü · Yüksek** düğmesine basıp **Akıcı** seçeneğine geçin. Bu ayar gölgeleri kapatır, çizim çözünürlüğünü, kıl ve küçük taş sayısını düşürür. Ölçülen animasyon pozları cihazınızın kare hızı garantisi vermez.

## Hareketleri inceleme

- Kaval zırhı, dizle bilek arasında tek parça döner. Botun tabanı ayrı bir kemiğe bağlıdır. İnsan uzun bir hamlede ön tabana basarken topuğunu kaldırabilir. Vaşra pati üzerinde yük aktarır ve yüksek bileğini öne taşır.
- Orak sapını taşıyan iki nokta gövdeyle hareket eder. Aralarında 45 cm vardır. El ve dirsek çözümü, ön kolun göğüslük için tanımlanan hacmin dışında kalmasına çalışır. Ekipmanı çıkarırken aynı pozu görmek için parçaları tek tek kapatın.
- Orak veya kalkanla blok sırasında goblinin pala ağzı hareketli hedefe yönelir. Aynı diziyi **5** ile düelloda inceleyebilirsiniz.

- **İnsan** ve **Yay** seçin. Sağ dirseği üstten ve yandan izleyin. Kirişe giden el göğüslüğün önünden geçer. **2** ile nişan alırken ok yanağa yaklaşır. **½ hız** ile bırakış sonrasında kiriş ve elin farklı yönlere gidişini inceleyin.
- **Kılıç** seçiliyken **1** ve **4** hareketlerinde arka ayağın itişini, kalça ve omuzların dönüşünü, kılıcın takip ettiği yayı karşılaştırın. **2** sırasında kalkan baş ve göğse doğru çekilir. Kalkanın baktığı yön, sol ön kolun açısına göre sınırlandırılır.
- **İnsan** seçiliyken iki saç stilini değiştirin. Aynı anda tek saç modeli gösterilir. Miğfer açıkken ikisi de gizlenir.

- Vaşra için **Tümünü çıkar** ve **Yüz** seçeneklerini kullanıp kamerayı profilden enseye çevirin. Baş, ense ve boğaz tek yüzeydir. Ense omuzları, çene başın hareketini izler. İçliğin yakası boynu çevreler.
- İnsanlarda aynı açıyı iki beden ve iki saç tipiyle karşılaştırın. Demir’de sakalın kökleri yüz yüzeyindeki üçgenlere dağıtıldı.
- **Düello** sırasında kılıç ve kalkanla yapılan iki bloğu yana kaçış, karşı vuruş ve üçlü seri izler. Kalkanı çıkarıp tekrarlayabilir, orak veya yay seçebilirsiniz. Yayda tek atış, geriye çekilme ve çift atış sıralanır.
- Ayazkan’ın boynuzlarını, baş, çene ve boyun hareketlerini **Ejderha** ve **Kanat açıklığı** kameralarıyla karşılaştırın. Gırıh’ın palası el ve dirsekle birlikte hareket eder.
- Yüksek kalite modunda derinlik bulanıklığı, parlak bölgelerin ışık yayması ve temas gölgesi uygulanır. Görüntü ve animasyonlar tarayıcıda gerçek zamanlı üretilir. Hareketler elle belirlenen yolları ve eklem çözümünü kullanır. Hareket yakalama verisi kullanılmadı.

## Karakter ve ekipman

İnsanlarda Demir ve Seren, Vaşra ırkında Karan ve Lâl seçilebilir. Vaşra modelleri farklı omuz ölçüsü, öne eğimli duruş, yüksek topuk eklemi, pati, hareketli kuyruk ve iki kürk rengi kullanır. Miğfer yüzü ve kulakları örter. Aynı kılıç, orak, yay, kalkan, Kül Nöbeti ve Mercan setleri her iki ırkta da çalışır. Irk veya beden seçimini değiştirdiğinizde ekipman korunur.

Kılıç sağ elde, Siper kalkanı sol eldedir. Kılıcı seçmek kalkanı da takar. **Siper kalkanı** düğmesiyle sol eli boşaltabilirsiniz. Orak iki eli kullanır. **Tümünü çıkar** silahları ve zırhları kaldırır. Temel giysi opaktır. Bel dikişinin üst ve alt kenarları gömlekle pantolon arasında kemik ağırlıklarını paylaşır.

## Kontroller

| Tuş veya kontrol | Hareket |
| --- | --- |
| 1 | Kılıçla çapraz kesiş, ters kesiş ve tepeden bitiriş. Orakla iki elli biçme serisi. Yayla tek atış |
| 2 | Yüksek gard, iki darbe tepkisi ve toparlanma. Yayla uzun nişan ve atış |
| 3 | Ağırlık aktararak geriye adım ve dönüş |
| 4 | Kalkan darbesi ve kılıçla karşı vuruş. Kalkan yoksa silaha uygun karşı saldırı. Yayla çift atış |
| 5 | Düelloyu başlat veya bitir |
| Q | Yüksek ve Akıcı görüntü modları arasında geçiş yap |
| Boşluk | Durdur veya devam et |
| H veya sahneye çift tıklama | Arayüzü gizle veya göster |
| Tekrar ve ½ hız | Hareketi döngüye al veya yavaşlat |
| Zaman çubuğu | Son seçilen hareketin bir anına git ve durdur |
| Sürükleme ve tekerlek | Kamerayı çevir ve yakınlaştır |

Hareket sürerken başka bir saldırı seçerseniz sıraya alınır. Görsel hareketlerde kılıcın ucu ve kalkan yüzü ayrı yollar izler. Kılıç ve orak için erişim sınırı, omuz ve bilek konumları kullanılarak hesaplanır. Kalkan ayrı bir sol el hedefidir. Yaratıklar önceden belirlenmiş hareketlerle karşılık verir. Meydan, sabit hedef noktalarıyla bir animasyon ve ekipman denemesidir. Serbest dolaşım, düşman yapay zekâsı, hasar ve ağ sistemi içermez.

## Yeni eşya denemesi

1. **Yeni ekipman yükle** bölümünü açın. **GLB seç** ile örnek `Alaca.glb` kılıcını yükleyin.
2. Ardından aynı menüden `Lal-Kanat.glb` omuzluğunu yükleyin. Kırmızı taşlı omuzluk iki tarafta da görünür. `Siper.glb` ise sahnedeki kalkanın ayrı bir dosyaya aktarılmış hâlidir.
3. İnsan ve Vaşra arasında geçiş yapın. Aynı eşya elde kalır. Kılıcın kabzası ve kalkanın tutacağı ayrı bağlanır.
4. Karayel.glb dosyasını seçin. Mavi taşlı gümüş yay, otomatik üretilen kiriş ve ok ile birlikte gelir.
5. Özel bir eşyanız varsa uygun yuvayı seçip GLB'yi yükleyin. Dosyalar oturum boyunca tarayıcıda kalır. × ile bir dosyayı kaldırabilir, **Sıfırla** ile bütün yüklemeleri temizleyebilirsiniz.

### Üretim sözleşmesi

Statik, nötr pozda bir parça hazırlayın. Dikey eksen +Y, ön yüz +Z olmalı. Doku ve ağları aynı GLB içine gömün. Harici dosya başvuruları, sıkıştırılmış özel kodekler, kendi iskeletini taşıyan modeller ve 650.000 köşeden büyük parçalar desteklenmez. Silahı uç yukarı, kalkanı ön yüz +Z ve sap dik olacak şekilde hazırlayın. Tutma merkezine **Grip** adında boş bir düğüm koyun. Orakta bu nokta iki elin ortasıdır. Referans sap merkezleri arası uzaklık 45 cm'dir. Grip olmadan kontrol noktası model sınırlarından tahmin edilir.

İsteğe bağlı `extras.slot` alanı sahnede veya ilk düzeydeki bir düğümde tanımlanır. Alan varsa açılır menüden önceliklidir. Kabul edilen değerler aşağıdadır.

| Değer | Yöntem |
| --- | --- |
| bow | Kirişsiz, gerilmemiş yay. +Y üst, +Z atış yönü. Grip tutuş merkezidir. TipTop ve TipBottom kirişin uç bağlantılarıdır. Sistem kiriş ve oku ekler. |
| sword, scythe, shield | Kavrama merkezi ve referans boyu ile normalleştirme |
| helm, chest, collar, belt, skirt, cape | Mevcut setin yuva hacmine oturtma ve baş, göğüs veya kalça dönüşümünü izleme |
| shoulder, arms, gloves | Tek parça yüklenir. X pozitif taraftaki omuzluk ve kolluk karşı tarafa aynalanır. Kolluğun uzun ekseni +Y boyunca dirsekten bileğe uzanır. Eldiven kapalı kavrama modelidir, boş elde varsayılan hareketli eldiven kullanılır. |
| pants | Bacaklar ayrık ve nötr pozda tek pantolon. En yakın referans köşelerinden kemik ağırlığı aktarımı |
| boots | Tek bot. Kaval kemiği ve bilek arasındaki yükler yüksekliğe göre aktarılır. |

Bu düzen uyumlu bir parçanın ırk başına kopyalanmasını gerektirmez. Herhangi bir 3B dosyanın doğru yönü, kavrama noktası veya kıyafet tipi kendiliğinden bilinemez. Aşırı geniş süsler, uzun etekler ve farklı pozlarda modellenmiş giysiler ayrıca kontrol edilmelidir. Kumaş, örgü ve kuyruk hareketleri yaklaşık hesaplanır. Hızlı dönüşlerde yüzeyler yer yer kesişebilir.

## Kaynaktan derleme

Önceden hazırlanmış veri dosyaları pakete dahildir. Hızlı derleme için Node.js 24 ile proje klasöründe `npm ci` ve ardından `node build.mjs` çalıştırın. Hareket verisini BVH kaynağından yeniden üretmek için NumPy ve SciPy kurulu bir Python 3 ortamında `python convert-cmu.py` çalıştırın. Tüm tabloları yeniden hesaplamak ve test etmek için aşağıdaki sırayı izleyin.

```sh
npm ci
node bake-impact.mjs --classic
node bake-impact.mjs
node bake-impact.mjs --heavy
node bake-impact.mjs --heavy --capture
node hook-test.mjs
node groom-test.mjs
node windup-test.mjs
node power-test.mjs
node overhead-test.mjs
node stagger-test.mjs
node impact-test.mjs
node chop-test.mjs
node test.mjs
node compatibility.mjs
node motion-test.mjs
node flight-test.mjs
node duel-test.mjs
node beast-test.mjs
node contact-test.mjs
node limb-test.mjs
node parry-test.mjs
node build.mjs
node onizle.mjs
```

HTML üst dizinde oluşturulur. Son komut bu dosyayı yalnızca yerel bilgisayarda sunar. Terminalde çıkan adresi açın ve işiniz bittiğinde Ctrl+C ile durdurun. `rig.js` karakter ve silah çözümlerini, `combat.js` hareket yollarını, `fit.js` beden profillerini ve dikişleri, `items.js` sonradan gelen parçaları, `shield.js` kalkanı, `feline.js` Vaşra anatomisini yönetir. `node blade.mjs` Alaca ve Siper dosyalarını, `node mantle.mjs` Lâl Kanat omuzluğunu üretir. Hazır Vaşra kafası `vasra.bin` içindedir. Yeniden üretmek isterseniz NumPy, SciPy, scikit-image ve fast-simplification kurulu bir ortamda `python sculpt.py` çalıştırın. `Katalog.glb` önceki sürümden gelen temel ekipman kütüphanesidir. Karakterlerin tamamını gösteren dosya HTML'dir.

Kiriş ve yay hareketlerini `archery.js`, okun uçuşunu `flight.js`, alevleri `flame.js`, sahneyi `vale.js`, yaratıkların anatomisi ve hareketlerini `beasts.js`, karşılaşmayı `encounter.js` yönetir. `node bow.mjs` örnek Karayel yayını üretir. `wild.bin` ve `rock.bin` hazırdır. Bunları yeniden üretmek için yukarıdaki Python bağımlılıklarıyla `python sculpt4.py` ve `python terrain.py` çalıştırın.

`tide.js` ejderhanın üç boyutlu parçalarını ve eklemlerini, `score.js` düello geçişlerini, `groom.js` içlik yakasını ve sakalı, `cloth.js` pelerinin rüzgâr ve dönüşlere verdiği tepkiyi, `optics.js` kamera efektlerini yönetir.

## Doğrulama

`groom-test.mjs` taranmış baştaki iki kesimin geometrisini, uzaklık değişiminde kullanılan üçgen aralıklarını, sakal ve miğfer görünürlüğünü ve omuz kürkünü denetler. Dört beden ve ırk birleşiminde kaldırıştan indirmenin başına kadar 61 ayrı pozda kürkten alınan noktalara en yakın baş eklemi uzaklığına bakar. Ölçüm, başın gerçek yüzeyine olan uzaklık değildir. `compatibility.mjs` özel omuz ekipmanı takılıp çıkarıldığında kürkün gizlenmesini ve geri gelmesini de sınar.

`windup-test.mjs` dört karakterin üç geri çekiş ayarında toplam 2.652 ara pozu tarar. İki tutuşun başa göre konumunu, dirsek ve bileklerin kemik uzunluklarını, tutuş aralığını, omuzluk dönüşünü ve temas konumunu denetler. Baş ile sap ve kol arasındaki uzaklıklar doğru parçalarından hesaplanır. Bu yaklaşık denetim, her zırhın her bir üçgeninin veya kullanıcı modelinin tüm hareket boyunca çarpışmasız kalacağını garanti etmez.

`power-test.mjs` dört beden ve ırk birleşiminde 569’ar örneği inceler. İki elin baş hizasının üzerine çıkmasını, orak ucunun takip konumunu, ön ayağın darbe sırasındaki konumunu, kesintisiz yer desteğini, kemik boylarını ve temas yönünü denetler. `overhead-test.mjs` el dönüşü ile göğüs ve baş çevresindeki açıklığı beş harekette tarar. `stagger-test.mjs` goblinin deri ağırlıklarının toplamını, adımını ve bacak hareketi sırasında en uzun üçgen kenarını sınar. Sonuçlar `test.txt` dosyasındadır.

`limb-test.mjs` 8.252 pozda kemik uzunluklarını ve botun ön tabanını kontrol eder. Bot astarının beş kesitinden toplam 326.720 köşe örneği alır. Dönüş sırasında köşelerin kaval eksenine uzaklığını ve eksen üzerindeki yerlerini ölçer. 181.544 ön kol örneğini göğüs için tanımlanan yaklaşık hacimle karşılaştırır. Test iki ırk ve iki bedeni, dört silah durumunda kapsar. Orak savunması saniyede 120, diğer hareketler 30 örnekle taranır.

`parry-test.mjs` normal savunmada ve düelloda iki ırk, iki beden, iki darbe ve iki farklı gard için palanın seçilen temas noktasını ölçer. Bu programlanmış temaslar ve göğüs hacmi yaklaşık denetimlerdir. Her zırh süsünün ve dışarıdan yüklenen her parçanın tüm yüzeylerinde çarpışma çözülmez.

`contact-test.mjs` 10.096 bilek örneğinde avuç ekseni ile ön kol arasındaki açıyı, kol kemiklerinin boyunu, ayağın yere göre yüksekliğini ve kalkanın yönünü sınar. Okçunun bekleme pozunda sağ dirseğin gövde merkezine yanal uzaklığını da ölçer. Ayrı 16 denemede saç ve miğfer görünürlüğünü kontrol eder. Bu ölçümler, eklemlerin hareket sınırlarını ve giysi temaslarını yaklaşık olarak denetler.

`test.mjs` iki ırk, iki beden, iki set, dört elde taşıma seçeneği, beş hareket durumu ve her biri için 61 örnek kontrol eder. Toplam 9.760 pozda kemiklerin sayısal geçerliliği, el ve sap merkezleri, bilek ve önkol birleşimi ölçülür. Ayrıca kılıç hattından alınan örneklerin yaklaşık kalkan hacmine girip girmediği denetlenir. Bu kontroller tüm üçgenler için fiziksel çarpışma garantisi vermez.

`compatibility.mjs` Alaca, Siper ve Lâl Kanat dosyalarını 440 pozda yüklenmiş eşya olarak sınar. İki omuzluğun ayna yönleri ve konumlarının set değiştirince korunması da kontrol edilir. 15 yuvanın hepsine sentetik bir deneme modeli bağlayıp iki ırk ve iki bedende görünürlüğünü ve dönüşümlerini kontrol eder. Harici Karayel yayı ayrıca 168 pozda sınanır. Ölçüm çıktıları `test.txt` içindedir.

`motion-test.mjs` dört silah seçeneği, iki ırk ve iki bedeni saniyede 60 örnekle tarar. 8.408 pozun 2.516 tanesi yaya ayrılmıştır. `peak` ve `peakBow` ardışık bilek dönüşlerini radyan olarak gösterir. `fore` kolluğun metal kenarının bileğe olan mesafesidir. Arada 6 mm deri payı vardır. `flight-test.mjs`, 32 atışta her iki hedefe giden okun uç noktasını denetler.

`duel-test.mjs` saniyede 60 örneğe karşılık gelen 6.428 pozda bilek, tutuş, destek ayağı ve yaklaşık kalkan çarpışmasını inceler. `footSpeed` ardışık iki yer teması arasında ölçülen en büyük yer değiştirmedir ve metre cinsindendir. `beast-test.mjs` goblinin 193 hareket örneğinde en uzun üçgen kenarını ölçer. Test sonuçları animasyon hızına veya tüm kostümlerin hiç kesişmeyeceğine ilişkin bir garanti vermez.

## Kaynak ve lisanslar

- Infinite, 3D Head Scan by Lee Perry-Smith, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), www.triplegangers.com. [Three.js r174 kopyası](https://github.com/mrdoob/three.js/tree/r174/examples/models/gltf/LeePerrySmith). Yukarıda açıklanan biçim değişiklikleri, saç, sakal ve göz uyarlamaları Kül Geçidi içindir. Atıf metni `LeePerrySmith_License.txt` içindedir. Kullanırken bu atfı ve değişiklik bilgisini koruyun.
- The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Bruce Hahne tarafından hazırlanan [BVH dönüşümü](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/002/02_07.bvh). Kullanım koşulları ve teşekkür metni `CMU-READMEFIRST.txt` dosyasındadır.


- Ayazkan, Gırıh, kaya yüzeyi, yaylar, alev efektleri, Vaşra başı ve kürkü, kalkan, Alaca, Lâl Kanat, elle oluşturulan hareketler ve uyarlama sistemi bu proje için oluşturuldu.
- İnsan bedenleri, ten, saç ve temel giysiler MakeHuman topluluğunun CC0 varlıklarına dayanır. [MakeHuman](https://github.com/makehumancommunity/makehuman) ve [varlık kütüphanesi](https://github.com/ffunch/vrm-avatar-maker/tree/1435345c66da752e0e7a3b6cbae2c09bb1766c98). Yazar listesi MAKEHUMAN-ASSETS.md içindedir. Kütüphanenin bir bölümü kullanılmıştır.
- [Spruit Sunrise](https://polyhaven.com/a/spruit_sunrise), Poly Haven, CC0. Çevre aydınlatması Three.js r174 örneklerinden alındı.
- [Three.js](https://threejs.org/), MIT. Lisans THREE-LICENSE.txt ve tek dosyalık uygulama içindedir.
