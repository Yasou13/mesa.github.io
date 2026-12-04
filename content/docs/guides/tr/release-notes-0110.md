## Core 0.11.0

MESA Core 0.11.0 bir MVP sürümüdür. Üretim sertifikasyonu henüz tamamlanmadı. [Yayımlanan benchmark sonuçları](benchmark/) önceki sürümlere aittir.

## Sonuçtan özgün kaynağa gidin

Core, yüklenen özgün dosyaları revizyona bağlı olarak saklar ve aynı dosyayı tek kopya olarak tutar. Yetkili okuyucular saklanan özgün dosyayı indirebilir. Atıflar, mevcut olduğunda PDF sayfası ile çalışma sayfası veya satır bilgilerini içerir. CSV yüklemelerinde sütun başlıkları satır gruplarıyla birlikte korunur. PDF yüklemeleri boş sayfaları ve metin çıkarılamayan dosyaları bildirir. [HTTP uç noktalarına](docs/core/endpoints/) ve [yapılandırma rehberine](docs/core/configuration/) bakın.

## Bir MCP profili seçin

Varsayılan `read` profili veri kümelerini ve belgeleri listelemeye, revizyonları incelemeye ve atıf yapılan pasajları açmaya izin verir. Hafızaya kayıt eklemek veya düzeltmek için `write` profilini seçin. `admin` profili kalıcı silme ve geri alma gibi işlemleri ekler. Oluşturulan istemci ayarları, `MESA_HOME` altında saklanan ayrı ve kapsamı sınırlı kimlik bilgilerini kullanır. Profiller ve istemci kurulumu için [MCP rehberine](docs/mcp/) bakın.

## Yüklemeler, yeniden denemeler ve model sınırları

Eşzamanlı ve eşzamansız SDK’lar, yüklemeyi yeniden denemeden önce dosyayı başa sarar. İşleme kuyruğu dolduğunda sunucu `Retry-After` döndürür. Model kullanan işlemler sağlayıcı hatalarını ve varsa yeniden deneme bilgisini bildirir. Sunucunun yanıt ve özet uzunluğu `MESA_ANSWER_MAX_TOKENS` ayarıyla belirlenir. Varsayılan değer 1024, geçerli aralık 256–8192’dir.

## Önceki bir sürümden yükseltin

Çalışan sunucuyu durdurun ve MESA ana diziniyle veri deposunu yedekleyin. `mesa-memory==0.11.0` paketini kurun ve depo yükseltmesinin uygulanması için sunucuyu başlatın. Özgün dosyası saklanmamış mevcut revizyonlar metin olarak okunabilir. Eski istemci ayarlarını değiştirmek için `mesa mcp config <client> --profile <profile>` komutunu yeniden çalıştırın. [Yükseltme rehberine](docs/core/migration/) ve [sürüm geçmişine](docs/core/release-notes/) bakın.
