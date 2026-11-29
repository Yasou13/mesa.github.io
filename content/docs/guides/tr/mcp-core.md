## Yerel MCP istemcisi bağlayın

`mesa start` ile MESA’yı başlatın, ardından `mesa mcp config codex` çalıştırıp çıktıyı MCP istemcinizin yapılandırmasına yapıştırın. Diğer istemciler için `codex` yerine `claude-code`, `claude-desktop`, `cursor`, `gemini` veya `antigravity` yazın. Çıktı MESA API anahtarını içerir, gizli saklayın.

## Araçlar ve yetkiler

Yerel `mesa-mcp` sunucusu stdio kullanır. Araç onaylarını istemci yönetir, anahtarın yetkilerini MESA denetler. `mesa_recall` oturumla veya veri kümesi kapsamında arar ve `document_ids` ile filtreleyebilir. `mesa_ask` ve `mesa_summarize` sunucudaki sohbet modelini kullanır. İsteğe bağlı HTTP ağ geçidinin kendi bağlantı, onay ve denetim ayarları vardır.
