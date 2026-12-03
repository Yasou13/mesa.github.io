## Kimliği doğrulayın ve erişim kapsamını belirleyin

Her uç noktanın istek gövdesi, alanları ve yanıt kodları için [HTTP uç nokta referansına](docs/core/endpoints/) bakın.

Sürümlü hafıza, sağlık ve ölçüm isteklerinde `X-API-Key` gerekir. Dışarıya açık `/health/init`, OpenAPI, Swagger ve ReDoc için ağ erişim kurallarını kurulumda ayrıca belirleyin. Veri kümeleriyle sınırlı bir oturum açmadan önce katalog kaynaklarını yetkili erişim kimliğiyle oluşturun. [SDK örneği](docs/core/examples/) işlemin son durumunu açıkça kontrol eder.

## Kullanılabilen API işlemleri

| Metot | Yol | Amaç |
|---|---|---|
| GET | `/v4/capability` | Kullanılabilir özellikler ve yeniden oluşturma sınırları |
| POST / GET | `/v4/catalog/workspaces` | Çalışma alanı kataloğu |
| POST / GET | `/v4/catalog/datasets` | Veri kümesi kataloğu · `document_count`, `not_ready_count` |
| POST / GET | `/v4/catalog/documents` | Belge kataloğu |
| POST / GET | `/v4/catalog/revisions` | Değiştirilemeyen belge sürümleri |
| POST | `/v4/catalog/source-chunks` | Tam kaynak parçaları |
| POST | `/v4/sessions/start` | Oturumun erişebileceği veri kümelerini belirleme |
| POST | `/v4/memory/insert` | Değişiklik isteğini kalıcı kayda alma (202) |
| POST | `/v4/documents` | Tam belgeyi kayıpsız parçalama, tekrar tespiti ve sürüm takibiyle alma (202) |
| GET | `/v4/documents/{document_id}/original` | Saklanan özgün dosyayı indir |
| POST | `/v4/memory/search` | Erişim izinlerine göre hibrit arama |
| POST | `/v4/memory/context` | Oturumsuz, atıflı bağlam |
| GET | `/v4/mutations/{mutation_id}` | İşleme durumunu izleme |
| POST | `/v4/mutations/{mutation_id}/replay` | Yetkili yeniden yürütme |
| POST | `/v4/mutations/{mutation_id}/rollback` | Kaynağın sahiplik bağını geri alma |
| GET | `/v4/sessions/{session_id}/context` | Sınırlı kanıt bağlamı |
| POST | `/v4/sessions/{session_id}/end` | Kalıcı oturum sonlandırma |

## Yanıtları nasıl yorumlamalı?

HTTP 202 yalnızca isteğin kabul edildiğini bildirir. Başarılı bir yazma `COMMITTED` durumuna ulaşmalıdır. Arama yanıtı; `rrf_score`, `legal_factor`, `raw_score`, `final_score` ve katkı veren kanalları içerir. Modeller kapalıyken combined çalışma belgeleri kabul eder ve BM25 araması sağlar; VECTOR adımları SKIPPED olur. `503 canonical_processing_unavailable`, combined tüketicinin kullanılamadığını belirtir. Yönetim amaçlı yeniden oluşturma ayrı bir işlemdir ve varsayılan olarak kapalıdır. Tam istek şemaları, diğer yönetim işlemleri ve yetkilendirme ayrıntıları aşağıdaki özgün kaynakta bulunur.

## Tam belge alımı

`POST /v4/documents`; `dataset_id`, `document_id`, `title`, `source_ref`, `content` ve isteğe bağlı `metadata` alır. Kapsam için `session_id` veya `tenant_id` ile `workspace_id` gönderin. Yanıt `revision_id`, `revision_number`, `chunk_count`, `mutation_ids` ve `duplicate` içerir. Her mutasyon için COMMITTED bekleyin. Aynı ACTIVE içerik kimliklerini yeniden kullanır; değişen içerik yeni sürüm oluşturur. Sınır 5.000.000 UTF-8 bayttır; boş metin 422 döndürür ve silinmiş belge kimliği yeniden kullanılamaz. `Mesa().add()` bu uç noktayı kullanır.

Kuyruk dolduğunda HTTP 503 `queue_over_capacity` ve `Retry-After` başlığı döner. Soru ve özet uç noktaları 503 ile `provider_busy`, `provider_quota`, `provider_auth` veya `provider_unreachable` döndürebilir. Bekleme süresi biliniyorsa yanıtta `Retry-After` ve `retry_after` bulunabilir.

## Yükleyin, durumu izleyin ve pasajı okuyun

Dosya için çok parçalı form verisiyle `POST /v4/documents/upload`, JSON metni için `POST /v4/documents` kullanın. İkisi de HTTP 202 kabul kaydı döndürür. Her revizyonun aşaması, parça sayıları ve varsa hata mesajı için `GET /v4/documents/{document_id}` kullanın. `GET /v4/documents/{document_id}/text` etkin revizyonu açar. Önceki bir revizyon için `revision_id`, arama atfındaki karakter aralığı için `start` ve `end` gönderin. İki GET uç noktası da üst alan, çalışma alanı ve veri kümesi kimliklerini ve veri kümesinde okuma yetkisini ister.

Oturumsuz alım ve arama için üst alan, çalışma alanı ve veri kümesi kapsamını gönderin. Alım `WRITER`, arama `READER` rolü gerektirir. Her iki işlem için de anahtarın ajana yönelik `SESSION_CREATE` izni gerekir. Doğrudan HTTP istemcisinde önce katalog kapsamını oluşturun. Arama, sıralamadan önce 1–64 `document_ids` ile filtreleyebilir. Sonuçlar revizyon, parça ve karakter aralığını, PDF için sayfayı, XLSX için sayfa adını ve satır aralığını içerir.

## Soru sorun, özet alın ve OpenAI uyumlu sohbeti kullanın

[`mesa setup`](docs/core/configuration/) ile sohbet modeli ayarlayın. `POST /v4/ask`, bir soru ve yetkili oturum ya da veri kümesi kapsamı alır. Atıflı yanıt döndürür, kanıt yetersizse `not_found: true` verir. `POST /v4/documents/{document_id}/summary` varsayılan olarak etkin revizyonu özetler. Başka bir revizyon için `revision_id` gönderin.

MESA API anahtarını Bearer belirteci veya `X-API-Key` olarak `POST /v1/chat/completions` adresine gönderin. `model` alanını `mesa` veya `mesa:<tenant>/<workspace>/<dataset>` olarak ayarlayın. Uç nokta son metin içeren kullanıcı mesajını yanıtlar ve numaralı atıflar ile `mesa_citations` döndürür. `stream: true` seçilirse tamamlanmış yanıt tek bir SSE parçasında, ardından `[DONE]` gönderilir. Sohbet modeli ayarlanmamışsa bu üç uç nokta HTTP 409 döndürür.

`GET /v4/documents/{document_id}/original`, etkin revizyonun veya istenen `revision_id` değerinin saklanan özgün dosyasını indirir. Sorguda `tenant_id`, `workspace_id` ve `dataset_id`, anahtarda veri kümesi için `READER` yetkisi gerekir. Özgün dosya yoksa ya da belge veya revizyon bilinmiyorsa HTTP 404 döner. Metin okumalarında `locations` alanı karakter aralıklarını ve varsa PDF sayfası veya tablo sayfası ve satır aralıklarını verir. Veri kümesi listeleri `document_count` ve `not_ready_count` alanlarını döndürür.

Oturumsuz bağlam için `POST /v4/memory/context` isteğine `tenant_id`, `workspace_id`, `dataset_ids` ve `query` ekleyin. Okuyucu mevcut kapsamda arama yapabilir, bağlam alabilir ve soru sorabilir. Kapsam izinleri uygulanır. Soru sormak için sohbet modeli de ayarlanmalıdır.

## Modelinize arama araçları verin

`mesa_client.get_openai_tools()`, `MESA_OPENAI_TOOLS` içindeki `search`, `read_text` ve `list_documents` tanımlarını OpenAI biçiminde döndürür. Araç çağrılarını `execute_tool_call` veya `aexecute_tool_call` ile çalıştırın. Okuma kapsamını MESA API anahtarı ve veri kümesi yetkileri belirler.
