# CharacterCreation · Kül Geçidi XIV

Three.js ve WebGL 2 ile çalışan karakter, ekipman ve dövüş prototipi. İnsan ve Vaşra karakterlerde iki beden, değiştirilebilir zırh parçaları, kılıç ve kalkan, iki elli orak ve yay denenebilir. Meydanda goblin ve ejderha da bulunur.

## Çalıştırma

Node.js 24 ve npm ile depo kökünden çalıştırın.

```sh
cd Ocak14
npm ci
node build.mjs
node onizle.mjs
```

Terminalde görünen yerel adresi donanım hızlandırması açık bir tarayıcıda açın. Derlemenin ürettiği `Kul-Gecidi-XIV.html` depo köküne yazılır. Bu dosya modelleri ve dokuları içerir ve tek başına da açılabilir.

## Kontroller

| Tuş | İşlev |
| --- | --- |
| 1–4 | Seçili silaha göre saldırı, savunma, geri adım ve özel hareket |
| 5 | Düelloyu başlat veya bitir |
| 6 | Orak kuşanılıyken yandan savur ve goblini kendine çek |
| Boşluk | Duraklat veya devam et |
| H | Arayüzü gizle veya göster |

**Yüz** görünümünde karakteri inceleyin. **Meydan** görünümünde **½ hız** ve zaman çubuğu ile darbe anına bakabilirsiniz.

## Kod ve testler

- [Ocak14](Ocak14/) güncel kaynakları, 3D modelleri, hareket tablolarını ve derleme araçlarını içerir.
- [Kullanım ve geliştirme kılavuzu](Ocak14/OKU.md) varlık üretimini, tüm test komutlarını ve lisansları açıklar. [Test kaydı](Ocak14/test.txt) sürüm paketine aittir.
- [Prototipler](prototipler/) ilk Godot projesini, Blender üretim betiklerini ve önceki web görüntüleyicilerini içerir. Bazı eski betikler Linux'a özgü yollar kullanır. Ara Blender dosyaları ve dışa aktarılmış sunum dosyaları gerektiğinde yeniden üretilir.
- Kül Geçidi II ile XIII arasındaki kaynak paketleri Git geçmişine ayrı ayrı aktarıldı. `git log --oneline` ile sürümleri görebilirsiniz.

Yeni orak hareketini sınamak için bağımlılıklar kurulduktan sonra `Ocak14` dizininde `node hook-test.mjs` çalıştırın. Bu test iki ırk ve iki bedende kancanın temasını, tutuş aralığını ve eklem uzunluklarını kontrol eder.

## Varlıklar ve atıflar

Demir'in başı Lee Perry-Smith'in **Infinite, 3D Head Scan** çalışmasından uyarlandı ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)). Tepe darbesinde CMU Graphics Lab'in 02_07 hareket kaydı kullanılır (NSF EIA-0196217). MakeHuman varlıklarının, Poly Haven aydınlatmasının ve Three.js'in kaynakları [kılavuzun lisans bölümünde](Ocak14/OKU.md#kaynak-ve-lisanslar) listelenir.
