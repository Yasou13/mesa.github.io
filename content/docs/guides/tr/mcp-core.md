## Yerel MCP istemcisini bağlayın

`mesa start` ile MESA’yı başlatın, ardından `mesa mcp config <client> --profile <profile>` çalıştırıp ayarları istemciye yapıştırın. İstemci olarak `codex` veya `claude-code`, profil olarak `read` (varsayılan), `write` ya da `admin` seçin. Komut her profilin kapsamlı anahtarını `$MESA_HOME/mcp-<profile>.json` dosyasında saklar ve API anahtarı içermeyen ayarları yazdırır. Hafızaya kayıt eklemek veya düzeltmek için `--profile write` kullanın.

## Araçlar ve izinler

| Profil | Temel araçlar |
| --- | --- |
| `read` · 9 | `mesa_health`, `mesa_list_datasets`, `mesa_list_documents`, `mesa_get_document`, `mesa_recall`, `mesa_read_text`, `mesa_read_passages`, `mesa_get_context`, `mesa_get_mutation_status` |
| `write` · 11 | Tüm read araçlarına ek olarak `mesa_remember`, `mesa_improve` |
| `admin` · 15 | Tüm write araçlarına ek olarak `mesa_forget`, `mesa_rollback`, `mesa_replay`, `mesa_create_dataset` |

Yetkili kapsamda dil modeli ayarlanmadığında sunucu `mesa_ask` ve `mesa_summarize` araçlarını gizler. Model ayarlandığında iki araç da tüm profillerde kullanılabilir. Her çağrıda anahtarın izinleri uygulanır. Kalıcı silme ve geri alma, istemcinin araç onayına ve varsayılan olarak MESA’nın MCP üzerinden aldığı ayrı onaya tabidir. Onay sorusunu gösteremeyen istemcinin isteği reddedilir. `MESA_MCP_CONFIRM_DESTRUCTIVE=false` sunucu sorusunu atlar ve istemcinin araç onayını yürürlükte bırakır. İsteğe bağlı HTTP ağ geçidi kendi bağlantı kapsamlarını ve operatör onaylarını kullanır.

İki bağlantı yolu için [entegrasyon sayfasına](docs/mcp/) bakın.
