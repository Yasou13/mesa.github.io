---
id: "claude-code-persistent-memory"
slug: "claude-code-persistent-memory"
type: "guide"
language: "tr"
title: "Claude Code’a kalıcı hafıza nasıl eklenir?"
subtitle: ""
summary: "Proje kurallarını talimat dosyasında tutun; seçtiğiniz notları MESA Core MCP ile kaydedip arayın."
shortAnswer: "İstemcinin not kaydedip arayabilmesi için MESA Core 0.11.0’ı başlatın ve mesa mcp config claude-code --profile write çalıştırın."
category: "Coding Agents"
tags: ["claude-code", "agent-memory", "mcp"]
author: "MESA contributors"
publishedAt: "2026-11-23"
updatedAt: "2026-12-04"
readingMinutes: 7
status: "published"
indexable: true
seoTitle: "Claude Code’a Kalıcı Hafıza Nasıl Eklenir? — MESA"
seoDescription: "Proje kurallarını talimat dosyasında tutun; seçtiğiniz notları MESA Core MCP ile kaydedip arayın."
---

## 1. Doğru hafıza katmanını seçin

Her Claude Code oturumu yeni bir bağlam penceresiyle başlar. Yararlı bilgiyi üç katman taşıyabilir ve her biri farklı bir sorunu çözer.

| Katman | Burada tutun | Burada tutmayın |
| --- | --- | --- |
| CLAUDE.md | Derleme komutları, kurallar ve proje standartları | Uzun günlükler veya geçici görev notları |
| Otomatik hafıza | Claude’un öğrendiği tercih ve düzeltmeler | Tüm ekibin uyması gereken kurallar |
| MESA Core | MCP üzerinden seçerek kaydettiğiniz notlar ve kararlar | Tam oturum dökümleri |

## 2. Kalıcı kuralları CLAUDE.md’ye yazın

Proje kökünde `CLAUDE.md` oluşturun ve kısa tutun. Her oturumda yeniden söyleyeceğiniz şeyleri yazın. Anthropic’in belgeleri her CLAUDE.md dosyasını 200 satırın altında tutmayı önerir.

```text
# Project rules
- Run npm test before finishing a change.
- Use TypeScript for new files.
- API handlers live in src/api/.
```

Yeni bir proje oturumu açıp Claude Code’un proje kurallarını uyguladığını doğrulayın.

## 3. Otomatik hafızayı kontrol edin

Claude Code’un yerleşik otomatik hafızası tercihlerinizi sonraki oturumlara taşıyabilir. Kısa ve yeniden kullanılabilir bilgiler için kullanın.

> [!NOTE]
> **Yararlı tutun**
> Eskimiş notları düzeltin veya silin. Kısa ve doğru bir hafızayı ajan daha kolay izler.

## 4. MESA Core’u write profiliyle bağlayın

Sabitlenmiş paketi bir sanal ortama kurun. Sunucuyu açık bırakıp aynı ortamı kullanan ikinci terminalde MCP ayarlarını üretin.

```bash pip install mesa-memory==0.11.0 mesa start ```

İkinci terminalde ayarları üretin.

```text
mesa mcp config claude-code --profile write
```

Çıktıyı projenin `.mcp.json` dosyası içine yapıştırın. MESA write profilinin kapsamlı anahtarını üretilen ayarlardan ayrı olarak `$MESA_HOME/mcp-write.json` içinde saklar. Aynı profil notları da arayabilir. Yalnızca kanıt getirecek istemciler için [read profilini](/docs/mcp/) kullanın.

> [!WARNING]
> **Yazma yetkisi**
> write profili seçtiğiniz veri kümesinde not kaydedebilir ve düzeltebilir.

## 5. Yeni oturumda test edin

1. Yukarıdaki write profiliyle yeni bir oturum başlatın.
2. `mesa_remember` aracına `content` olarak “Arşiv hafta içi saat dokuzda açılır.” verin.
3. Dönen değişiklik kimliğiyle `mesa_get_mutation_status` çağırıp `COMMITTED` durumunu kontrol edin.
4. Sonraki oturumda “arşiv” sorgusuyla `mesa_recall` çağırın ve atıflı pasajı `mesa_read_text` ile okuyun.

Oturum dökümlerini aramak için [MESA Lore rehberini](/docs/lore/mcp-tools/) izleyin.

> [!NOTE]
> **Kaynak metin**
> Atıftaki revizyon ve karakter aralığı, notun hangi metne dayandığını gösterir.

## Hafıza çalışmazsa ne yapmalı?

| Gördüğünüz | Çözüm |
| --- | --- |
| `mesa_remember` görünmüyor | Core ayarlarını `--profile write` ile üretip istemciyi yeniden başlatın. |
| Core’a bağlantı kurulamıyor | İlk terminalde `mesa start` komutunun çalıştığını kontrol edin. |
| Not aramada görünmüyor | Değişiklik durumunu denetleyin ve `COMMITTED` olduktan sonra arayın. |

Oturum dökümlerini aramak için [MESA Lore rehberini](/docs/lore/mcp-tools/) izleyin.

## Claude Code hafızası hakkında sorular

**Hangi profil kayıt ekler?**
: Bu örnekte `write` profili kullanılır. Yalnızca arama için varsayılan `read` profili yeterlidir.

**Araçlar nerede görünür?**
: Oturumun kullandığı yerel MCP yapılandırmasına MESA ayarlarını ekleyin.

**API anahtarı nerede saklanır?**
: write profilinin anahtarı `$MESA_HOME/mcp-write.json` dosyasındadır.

**Geçmiş oturumlar nerede aranabilir?**
: Geçmiş dökümleri aramak için [MESA Lore](/docs/lore/mcp-tools/) kullanın.

## Kaynaklar

1. [Claude Code Docs · How Claude remembers your project](https://code.claude.com/docs/en/memory)
2. [GitHub’da MESA Lore](https://github.com/Yasou13/MESA_Lore)
3. [MESA Core v0.11.0 · MCP](https://github.com/Yasou13/MESA/blob/947ad5349df9225ec2ca21cd41157ce04270ce86/README_MCP.md)

