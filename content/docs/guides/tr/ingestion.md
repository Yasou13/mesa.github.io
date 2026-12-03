## Kaynaklar ve erişim alanları nasıl düzenlenir?

Üst erişim alanı (tenant), çalışma alanlarını ve veri kümelerini içerir. Her veri kümesinin belgeleri, değiştirilemeyen sürümleri ve kaynak metin parçaları vardır. Sunucunun açtığı oturum; erişim kimliğini, üst alanı, çalışma alanını, ajanı ve izin verilen sabit veri kümesi listesini bir araya getirir. İstemcinin gönderdiği ek bilgiler kendi başına erişim yetkisi vermez.

## Kabul edilmesi, tamamlandığı anlamına gelmez

`POST /v4/memory/insert` için oturum ve kaynak kimlikleriyle birlikte `title`, `source_ref` ve tam `content` gerekir. HTTP 202 yanıtında değişiklik işleminin, aday kaydın, işleme hattının ve ham günlüğün kimlikleri döner. Sonrasında işlemin durumunu izleyin: `wait_until_committed` başarısız bir son durumla da dönebilir. Reddedilen iş, etkin arama kayıtları oluşturmamalıdır.

## Çok parçalı sürümler ve tekrar denemeler

Bir sürüm birden fazla parçadan oluşuyorsa her parçaya ayrı kimlik ve sıra numarası verin. Son eklemeye kadar `finalize_revision=false` gönderin. Son ekleme parça listesini sabitler; sürümün etkinleşmesi gereken tüm alt işlerin başarısını bekler. Tekrar denemede aynı yineleme anahtarını ve birebir aynı içeriği kullanın. Çelişen tekrar reddedilir. Düzeltme için yeni sürüm oluşturulur; kalıcı silme ve geri alma ise açık izinlerle kaynağın sahiplik bağını kaldırır.

## Tam belgeler ve silme

`POST /v4/documents`, sunucuda özgün metni parçalar, tekrarları ve sürüm kimliklerini yönetir. Parça başına mutasyon kimliği döndürür; kabul edilmek COMMITTED olmakla aynı değildir. Modeller kapalıyken metin saklanır ve BM25 ile aranır; isteğe bağlı vektör adımı SKIPPED olup sonradan tamamlanabilir. Belge silme, denetim kimliklerini ve özetleri korurken sahip olunan kaynak/çıkarım metnini temizler; başka bir belgenin sahip olduğu ortak metin kalır.

## Madde sınırlarını koruyan parçalama ve yeniden deneme

`MESA_CHUNKING=auto|plain` varsayılan olarak `auto` kullanır. Satır başında en az üç Türkçe madde başlığı varsa madde sınırları korunur; uzun parçalar en fazla 512 token olur ve kaynak metin aynen saklanır. `plain`, yeni sürümlerde önceki planı kullanır. Mevcut ACTIVE sürümler değişmez. Yeniden deneme, sunucu yeniden başlatılsa veya ayar değişse bile kabul edilmiş metne uyan planı korur. Kabul edilmiş önek iki farklı plana da uyuyorsa yeni parça eklenmeden HTTP 409 döner.

## Kuyruk kapasitesi ve belge zaman bütçesi

Belge kabulü, `queue_over_capacity` durumunda aynı istek içindeki tam parça planını koruyarak geçerli parça için kısa süre yer bekler. Baskı sürerse yine `503 queue_over_capacity` döner; kayıtlı sıralardan devam etmek için aynı gövdeyi yeniden gönderin; yeniden deneme, o sürüm için kaydedilen parçalama planını korur. `add_document(deadline=600)`, HTTP isteğinde kalan belge süresini kullanır. Kabul ve tamamen hazır olma ayrıdır; büyük yüklemeler dakikalar sürebilir.

Yeni kabul edilen parçalarda hukuk kuralları varsayılan açık; model tabanlı SPO çıkarımı modeller açık olsa da varsayılan kapalıdır. Hukuki öğeler özgün parça konumlarını korur ve SPO kayıtlarından ayrı kalır. Mevcut kimlikler devam sırasında değişmez.

## Sürümlü belgeler

Değişen bir belgenin (değiştirilen bir kanun, güncellenen bir politika) her sürümünü aynı `document_id` altında, saat dilimi içeren bir `metadata.valid_from` ve isteğe bağlı `metadata.valid_to` ile yükleyin. Yalnız tarih içeren veya saat dilimi olmayan değerler ve `valid_from >= valid_to` hiçbir parça yazılmadan HTTP 422 ile reddedilir. Sürümler herhangi bir sırayla gelebilir: hangi sürümün ACTIVE olacağına ve `[valid_from, valid_to)` geçmiş zincirinin nasıl bağlanacağına yükleme sırası değil, geçerlilik sırası karar verir. Sonradan yüklenen eski bir sürüm doğrudan geçmiş olarak saklanır. Aynı `valid_from` ile ikinci bir sürüm HTTP 409, tarihli sürümleri olan bir belgeye tarihsiz sürüm HTTP 422 döndürür. Bkz. [belirli bir andaki hâliyle arama](docs/core/retrieval-and-graph/#guide-belirli-bir-andaki-haliyle-arama).

## Desteklenen dosyalar

Metin katmanlı PDF, DOCX, UYAP UDF, XLSX, CSV, UTF-8 düz metin veya Markdown için `mesa add FILE`, SDK’daki `add_file` veya `POST /v4/documents/upload` kullanın. Dosya sınırı 50 MB, çıkarılan metin sınırı 5.000.000 UTF-8 bayttır. Revizyonun ilerleyişini [belge durumu uç noktasından](docs/core/api-reference/) izleyin.

Core yüklenen özgün dosyaları varsayılan olarak saklar. Okuyucular revizyona göre saklanan dosyaları indirebilir. Metni çıkarılamayan PDF’ler HTTP 422 döndürür. [Dosya API’sine](docs/core/api-reference/) bakın.
