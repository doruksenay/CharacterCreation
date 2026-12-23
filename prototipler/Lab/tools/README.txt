Kıyı Muhafızları 0.1

Üst dizindeki Atolye.html bağımsız bir tarayıcı prototipidir. İnternetsiz çalışır.
Lab/project.godot dosyasını Godot 4.7.2 ile içe aktar ve F5'e bas.
Boşluk hareketi, K silahı, O omuzluğu, J çeneyi değiştirir. Oklar sahneyi döndürür.
Dört GLB dosyasını Blender'a doğrudan aktarabilirsin. Karakterler düz renkli test modelleridir.

Motor testini Lab dizininde çalıştır
godot --headless --import
godot --headless -- --test

before.txt ilk açıdaki ölçümü, godot.txt son ölçümü, validation.txt GLB hata ve uyarı sayılarını içerir.
El ofseti veya yerden yükseklik hedefi tutmazsa test başarısız olur.
Kılıç ucunun yerel Y değeri modele bağlıdır. Yeni modelde Main.gd içindeki 0.905 değerini güncelle.

GLB dosyaları hazır gelir. Yeniden üretmek istersen paketin en üst dizininde Python 3, numpy,
playwright ve /usr/bin/chromium kullanarak aşağıdaki komutları sırayla çalıştır.
python Lab/tools/extract.py
python Lab/tools/pack.py
İlk betik tarayıcıdaki test geometrisini shapes.json dosyasına yazar. İkincisi ağırlık,
şekil anahtarı ve klip ekler. Bu üretim betikleri Atolye.html içindeki düğüm sırasına bağlıdır.
HTML'deki kontrollerin tamamı GLB'ye aktarılmaz. GLB'de yalnız JawWidth yüz şekli var.
Model doğrulaması için Node.js gltf-validator paketi ile check.js kullanılabilir.

FFXIV sayımını tekrarlamak için rapordaki 7. bağlantıdan Item.csv indir ve
python Lab/tools/audit.py Item.csv
komutunu çalıştır. Verinin sürümü değişirse sonuçlar farklı çıkabilir.
