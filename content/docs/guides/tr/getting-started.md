## Ön koşulları kontrol edin

Linux’ta Python 3.11 veya üzerini, Apple silicon macOS ya da Windows 10/11’de Python 3.12–3.14’ü kullanın. İlk arama BM25 kullanır ve model hesabı gerektirmez. [Asgari donanıma ve Docker kurulumuna](docs/core/installation/) bakın.

### Windows PowerShell

Yeni bir çalışma klasöründe şu komutları çalıştırın:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install mesa-memory==0.11.0
.\.venv\Scripts\mesa.exe start
```

Bu pencereyi açık tutun. Aynı klasörde açtığınız ikinci bir PowerShell penceresinde şu komutları çalıştırın:

```powershell
'Atlas arşivi hafta içi saat 09:00’da açılır.' | Set-Content -Encoding utf8 archive-tr.txt
.\.venv\Scripts\mesa.exe add archive-tr.txt
.\.venv\Scripts\mesa.exe search "arşiv"
```

Kalan örnekler Linux veya macOS’ta Bash kullanır.

## Docker yolu

Python kurulumunu kullanmayacaksanız [Docker kurulumunu](https://docs.docker.com/get-started/get-docker/) tamamlayıp [Docker ile kurulum bölümüne](#docker-ile-kurulum) geçin.

## v0.11.0 sürümünü kurun

Yeni bir çalışma klasöründe bu komutları çalıştırın. Sanal ortam, MESA paketlerini diğer Python projelerinizden ayırır.

v0.11.0 paketi PyPI’da yayımlandı; komut doğrulanan bu sürümü sabitler. [Kurulum ve eklere](docs/core/installation/) bakın.

```bash
python3 -m venv .venv
. .venv/bin/activate
python -m pip install mesa-memory==0.11.0
mesa --help
```

**Başarı ölçütü:** yardım çıktısında `start`, `add`, `search` ve `status` komutları görünür. `mesa: command not found` hatasında doğru klasörde `. .venv/bin/activate` çalıştırın.

## Yerel sunucuyu başlatın

Terminal 1’de:

```bash
mesa start
```

**Başarı ölçütü:** sunucu `http://127.0.0.1:8000` adresinde başlar ve `Application startup complete` kaydı görünür. Bu pencereyi açık bırakın. Yerel depolama `~/.mesa/data`, özel kimlik bilgileri `~/.mesa/credentials.json` içindedir.

Modeller ve dış sağlayıcılar varsayılan olarak kapalıdır; mevcut `.env` ayarlarınız bu varsayılanı değiştirebilir. Bu rehber sözcük araması içindir.

## Bir belge ekleyip arayın

Terminal 2’yi aynı çalışma klasöründe açıp sanal ortamı etkinleştirin:

```bash
. .venv/bin/activate
```

Aşağıdaki UTF-8 örneğini oluşturup alındıyı kaydedin. CSV, XLSX, DOCX, UYAP UDF, Markdown ve metni çıkarılabilen PDF de yüklenebilir. Metni çıkarılamayan PDF için açık bir hata döner. MESA yüklenen özgün dosyaları varsayılan olarak saklar. [Saklanan özgün dosyayı indirin](docs/core/api-reference/#guide-yukleyin-durumu-izleyin-ve-pasaji-okuyun).

```bash
printf '%s\n' 'Atlas arşivi hafta içi 09:00 saatinde açılır.' > archive-tr.txt
mesa add archive-tr.txt --source file://archive-tr.txt --json > receipt.json
cat receipt.json
```

Core v0.9.5 kaydından seçilmiş alındı alanları aşağıdadır. Kimlikler sizin çalıştırmanızda farklı olabilir; `receipt.json` kendi tam alındınızı içerir.

```json
{
  "document_id": "doc-d206865140f38f4fcadb22c4645c222f",
  "revision_number": 1,
  "chunk_count": 1,
  "mutation_ids": [
    "a7e6110e-5e6f-55f5-88ee-0ad1fd9086ee"
  ]
}
```

**Başarı ölçütü:** alındıda `document_id`, `chunk_count` ve `mutation_ids` bulunur. `mesa add` artık başarılı dönüşten önce ACTIVE sürümü bekler. `--no-wait` ile alındı yalnız kabulü gösterir.

## İşlemenin tamamlandığını doğrulayın

Aşağıdaki kodu `wait_for_document.py` adlı dosyaya kaydedin. Yerel kimlik bilgilerini otomatik okur ve her mutasyonun son durumunu kontrol eder:

```python
import json
from mesa_client import Mesa, MesaV4Client

receipt = json.load(open("receipt.json", encoding="utf-8"))
with Mesa() as local:
    with MesaV4Client(local.base_url, api_key=local.api_key) as client:
        for mutation_id in receipt["mutation_ids"]:
            state = client.wait_until_committed(mutation_id)
            print(mutation_id, state["state"])
            if state["state"] != "COMMITTED":
                raise SystemExit("Document processing failed")
```

```bash
python wait_for_document.py
```

**Başarı ölçütü:** her satırın sonunda `COMMITTED` görünür. Başka bir son durumda betik hata ile durur; belgeyi başarılı işlenmiş kabul etmeyin. Zaman aşımında sunucunun açık olduğunu kontrol edip aynı betiği yeniden çalıştırın. [Durum API’si](docs/core/api-reference/) ayrıntıları gösterir.

`mesa status`, sunucunun hazır ve sağlıklı olup olmadığını gösterir; belge mutasyonlarının tamamlandığını göstermez.

## İlk arama sonucunu görün

```bash
mesa search "arşivi"
```

Core v0.9.5 kaydından gerçek CLI çıktısı:

```text
[1] score: 0.016 | doc-d206865140f38f4fcadb22c4645c222f
    Atlas arşivi hafta içi 09:00 saatinde açılır.
```

**Başarı ölçütü:** sonuçta belgenizdeki `09:00` metni ve belge kimliği görünür. Kimlik ve skor değişebilir; skor doğruluk olasılığı değildir. Kaynak ve sürüm alanlarını [ana sayfadaki gerçek kayıt örneğinde](https://mesamemory.dev/tr/how-it-works/#example) görebilirsiniz.

**Sonuç boşsa:** önce tamamlanma betiğini çalıştırın; sonra belgedeki sözcüğü aynen arayın. **Bağlantı hatasında:** Terminal 1’in açık ve `mesa status` çıktısının sağlıklı olduğunu kontrol edin. **Port kullanımda ise:** başka bir MESA örneği olup olmadığını kontrol edin; bu rehber mevcut depolamayı silmenizi gerektirmez.

## Docker ile kurulum

Bu yol için Git, Docker Engine/Desktop ve Compose gerekir. Sabitlenmiş kaynak sürümünü açın:

```bash
git clone --branch v0.11.0 --depth 1 https://github.com/Yasou13/MESA.git
cd MESA
docker compose -f docker-compose.v4.yml up --build -d
docker compose -f docker-compose.v4.yml exec mesa-v4 mesa status
```

**Başarı ölçütü:** durum çıktısı `ready` ve `healthy` gösterir. Compose, 8000 portunu yalnızca ana makinenin loopback adresinde yayımlar; volume veriyi ve kimlik bilgilerini korur.

Belge ekleme, tamamlanma kontrolü ve arama adımlarını konteyner içinde uygulayın. Kabuk açmak için:

```bash
docker compose -f docker-compose.v4.yml exec mesa-v4 sh
```

Konteyner kabuğunda sanal ortam etkinleştirme adımını atlayın; örnek dosyayı oluşturup yukarıdaki `mesa add` ve Python tamamlanma betiğini kullanın. Komut bitince `exit` ile çıkın. Yerel makinedeki `mesa` komutu konteyner kimlik bilgilerini kendiliğinden kullanmaz. [Dağıtım rehberi](docs/core/installation/) ayrıntıları açıklar.

## Python kullanın veya MCP istemcisi bağlayın

İlk aramanız başarılı olduktan sonra [Python SDK örneklerine](docs/core/examples/) veya [MCP rehberine](docs/mcp/) geçin. MCP ayarını üretmek için:

```bash
mesa mcp config codex --profile read
```

MESA, profilin API anahtarını ayrı bir kimlik bilgisi dosyasında saklar. Gerekli kapsam izinlerine sahip salt okunur anahtarla arama yapılabilir ve sohbet modeli ayarlandığında soru sorulabilir.

## İsteğe bağlı modelleri açın

Bu ilk arama için gerekli değildir. Anlamsal arama ve bilgi çıkarımı için [model yapılandırmasını](docs/core/configuration/) ve [sağlayıcıları](docs/core/embedding-providers/) inceleyin. Dış sağlayıcılar veri aktarımı ve kullanım ücreti doğurabilir. Embedding sonradan açılırsa atlanan vektörler başlangıçta tamamlanır. Yerel başarı üretim yeterliliği sağlamaz; canlı kullanım doğrulamaları tamamlanmadı.

## Etkinleşmeyi bekleme

`mesa add`, başarılı dönüşten önce ACTIVE belge sürümünü bekler. `--no-wait` yalnız kabul alındısını döndürür. Yukarıdaki alındı ve CLI çıktıları 24 Kasım 2026’da PyPI v0.9.5 paketiyle kaydedildi. Ek durum kontrolü isteğe bağlı doğrulama olarak kullanılabilir.

## Soru sorun veya belgeyi özetleyin

Sunucuyu durdurun, sohbet modelini seçip doğrulamak için `mesa setup` çalıştırın, sonra `mesa start` ile yeniden başlatın. `mesa ask "Arşiv ne zaman açılır?"` komutunu deneyin veya yükleme kaydındaki kimlikle `mesa summarize DOCUMENT_ID` çalıştırın. Kaynağa dayalı yanıt, kullanılan pasajlara atıf verir. Bulunan kanıt yanıtı desteklemiyorsa MESA `not_found` döndürür. [Model ayarlarına](docs/core/configuration/) ve [API rehberine](docs/core/api-reference/) bakın.
