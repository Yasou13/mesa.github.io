## Core’un görevi

MESA Core, bilgiyi kaynağı ve erişim kapsamıyla kalıcı olarak saklar. Asıl kayıtların ve BM25 indekslerinin sahibi SQLite’tır; LanceDB isteğe bağlı vektör görünümünü tutar. Yanıtı uygulama bu kanıttan üretir.

## Yerelde başlayın

`mesa-memory==0.10.0` ile [yerel hızlı başlangıcı](docs/core/getting-started/) izleyin. BM25 araması için `mesa start`, `mesa add` ve `mesa search` kullanın. Yanıt ve özet üretmek için `mesa setup` ile sohbet modeli ayarlayın.

## Sürüm temeli

Bu rehberler [Core v0.10.0](https://github.com/Yasou13/MESA/tree/v0.10.0) sürümünü izler. Arama önek eşlemeli BM25, isteğe bağlı vektör araması ve yeniden sıralama kullanır. Türk hukuk kuralları varsayılan olarak açıktır. Sürümlü belgelerde `valid_at` ile belirli bir tarihte arama yapabilirsiniz. Dosya yükleme, kaynaklı yanıtlar ve diğer değişiklikler için [sürüm notlarına](docs/core/release-notes-0.10.0/) bakın. Üretim sertifikasyonu henüz tamamlanmadı.
