---
id: "codex-cli-mcp-memory"
slug: "codex-cli-mcp-memory"
type: "guide"
language: "tr"
title: "Codex CLI için MCP hafızası nasıl kurulur?"
subtitle: ""
summary: "Proje kurallarını talimat dosyasında tutun; seçtiğiniz notları MESA Core MCP ile kaydedip arayın."
shortAnswer: "İstemcinin not kaydedip arayabilmesi için MESA Core 0.11.0’ı başlatın ve mesa mcp config codex --profile write çalıştırın."
category: "Coding Agents"
tags: ["codex-cli", "agent-memory", "mcp"]
author: "MESA contributors"
publishedAt: "2026-11-23"
updatedAt: "2026-12-04"
readingMinutes: 6
status: "published"
indexable: true
seoTitle: "Codex CLI için MCP Hafızası Nasıl Kurulur? — MESA"
seoDescription: "Codex CLI’ı MESA Core 0.11.0’a bağlayın ve write profilinin MCP ile not kaydedip getirebildiğini doğrulayın."
---

## 1. Talimatları geçmişten ayırın

Ajanın her görevde izleyeceği kuralları `AGENTS.md` içinde tutun. Seçtiğiniz kararları saklamak ve sonraki oturumlarda bulmak için MCP kullanın.

| İhtiyaç | Kullanın |
| --- | --- |
| Her görev için kurallar | AGENTS.md |
| Önceki kararlar | MESA Core MCP ile kaydedilen notlar |
| Oturum dökümleri | [MESA Lore](/docs/lore/mcp-tools/) |

## 2. MESA Core’u kurun

```bash pip install mesa-memory==0.11.0 mesa start ```

Sabitlenmiş paketi bir sanal ortama kurun. Sunucuyu açık bırakıp aynı ortamı kullanan ikinci terminalde MCP ayarlarını üretin.

> [!WARNING]
> **Yerel sunucu**
> Ayarları üretirken MESA sunucusu açık olmalıdır.

## 3. Write profilini seçin

Aynı sanal ortamı kullanan ikinci terminalde `mesa mcp config codex --profile write` çalıştırın.

## 4. Bağlantıyı doğrulayın

Çıktıyı Codex oturumunun kullandığı `config.toml` dosyası içine yapıştırın. MESA write profilinin kapsamlı anahtarını üretilen ayarlardan ayrı olarak `$MESA_HOME/mcp-write.json` içinde saklar. Aynı profil notları da arayabilir. Yalnızca kanıt getirecek istemciler için [read profilini](/docs/mcp/) kullanın.

```text
codex mcp list
```

`codex mcp list` çıktısında `mesa` kaydını kontrol edin ve ardından yeni bir Codex oturumu açın.

## 5. Hafızayı yeni oturumda test edin

1. Yukarıdaki write profiliyle yeni bir oturum başlatın.
2. `mesa_remember` aracına `content` olarak “Arşiv hafta içi saat dokuzda açılır.” verin.
3. Dönen değişiklik kimliğiyle `mesa_get_mutation_status` çağırıp `COMMITTED` durumunu kontrol edin.
4. Sonraki oturumda “arşiv” sorgusuyla `mesa_recall` çağırın ve atıflı pasajı `mesa_read_text` ile okuyun.

> [!NOTE]
> **Kaynak metin**
> Atıftaki revizyon ve karakter aralığı, notun hangi metne dayandığını gösterir.

## Codex hafızayı kullanmazsa ne yapmalı?

| Gördüğünüz | Çözüm |
| --- | --- |
| `mesa_remember` görünmüyor | Core ayarlarını `--profile write` ile üretip istemciyi yeniden başlatın. |
| Core’a bağlantı kurulamıyor | İlk terminalde `mesa start` komutunun çalıştığını kontrol edin. |
| Not aramada görünmüyor | Değişiklik durumunu denetleyin ve `COMMITTED` olduktan sonra arayın. |

Oturum dökümlerini aramak için [MESA Lore rehberini](/docs/lore/mcp-tools/) izleyin.

## Codex hafızası hakkında sorular

**Hangi profil kayıt ekler?**
: Bu örnekte `write` profili kullanılır. Yalnızca arama için varsayılan `read` profili yeterlidir.

**Araçlar nerede görünür?**
: Oturumun kullandığı yerel MCP yapılandırmasına MESA ayarlarını ekleyin.

**API anahtarı nerede saklanır?**
: write profilinin anahtarı `$MESA_HOME/mcp-write.json` dosyasındadır.

**Geçmiş oturumlar nerede aranabilir?**
: Geçmiş dökümleri aramak için [MESA Lore](/docs/lore/mcp-tools/) kullanın.

## Kaynaklar

1. [Codex · Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
2. [Codex · Model Context Protocol](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
3. [Codex · Hooks](https://learn.chatgpt.com/docs/hooks)
4. [GitHub’da MESA Lore](https://github.com/Yasou13/MESA_Lore)
5. [MESA Core v0.11.0 · MCP](https://github.com/Yasou13/MESA/blob/947ad5349df9225ec2ca21cd41157ce04270ce86/README_MCP.md)

