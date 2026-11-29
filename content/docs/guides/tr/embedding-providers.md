## Gömme modeli seçin

Gömme ve sohbet modellerini ayrı ayrı seçip doğrulamak için `mesa setup` çalıştırın. `[ml]` kuruluysa `mesa setup --embedding local`, BAAI/bge-m3 eksik olduğunda indirir ve çevrimdışı yüklenebildiğini kontrol eder. Yerel varsayılan, 1.024 boyutlu ve normalize edilmiş vektörler kullanır. Harici bir OpenAI uyumlu gömme uç noktası da kullanılabilir.

## Gömme kimliğini tutarlı tutun

Mevcut vektörler başka bir kimlikle üretildiyse gömme modelini, revizyonunu, boyutunu veya normalizasyonunu değiştirmek için dizini yeniden oluşturun. Dolu bir depoda değişiklik yapmadan önce [model ayarlarına](docs/core/configuration/) bakın.

Sohbet için `MESA_LLM_MODEL`, yerel veya özel bir OpenAI uyumlu uç nokta için ayrıca `MESA_LLM_BASE_URL` kullanılır. Ollama kendi `/v1` uç noktası üzerinden sohbet sunabilir. Bulut uç noktaları için harici sağlayıcı erişimi açık olmalıdır. API anahtarı da gerekebilir.
