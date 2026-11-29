## Core 0.10.0 · 29 Kasım 2026

MESA Core, MVP (0.10.0) aşamasındadır. Üretim sertifikasyonu henüz tamamlanmadı. PyPI sürümü, yayımlanmayan 0.9.6 adayındaki değişiklikleri de içerir.

## Soru sorun, özet alın ve model bağlayın

Sohbet modelini doğrulamak için `mesa setup` çalıştırın. Kaynak atıflı yanıt için `mesa ask` kullanın. Bulunan kanıt yanıtı desteklemiyorsa `not_found` döner. Tek bir belgeyi özetlemek için `mesa summarize` kullanın. SDK ve MCP iki işlemi de sunar. [API rehberi](docs/core/api-reference/) OpenAI uyumlu sohbeti ve SDK’nın `search`, `read_text` ve `list_documents` araç tanımlarını açıklar.

## Belgeleri yükleyin ve izleyin

Metin katmanlı PDF, DOCX, UYAP UDF, XLSX, UTF-8 düz metin ve Markdown yükleyin. Bir oturum açmadan veri kümesi kapsamında belge alabilir ve arama yapabilirsiniz. Aramayı `document_ids` ile daraltın, belge durumunu izleyin ve atıf verilen aralığı aynı revizyonda açın. PDF ve XLSX atıfları özgün dosyadaki konumu gösterir.

## Kurun ve çalıştırın

Windows 10/11, Apple silicon macOS veya Linux’a [kurun](docs/core/installation/) ya da kendi sunucunuzda Docker profilini çalıştırın. Docker’da istek sınırları varsayılan olarak açıktır. Yerel MCP istemcileri için `mesa mcp config <client>` kullanın. İsteğe bağlı HTTP ağ geçidi kullanılabilir.

## Yükseltmeden önce

Önce SQLite’ı yedekleyin. Yükseltme revizyonları korur ve atıf konumlarını geriye dönük doldurur. Ayrı Claude ve yerel Ollama bağdaştırıcıları kaldırıldı. Sohbet için `MESA_LLM_MODEL`, yerel veya özel uç nokta için ayrıca `MESA_LLM_BASE_URL` kullanın. `MESA_LLM_PROVIDER` uyarıyla yok sayılır. [Yükseltme rehberine](docs/core/migration/), [benchmark sonuçlarına](benchmark/0.10.0/) ve [sürüm geçmişine](docs/core/release-notes/) bakın.
