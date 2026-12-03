## Yayımlanan paketi kurun

MESA, Python 3.12–3.14 ile Windows 10/11 ve Apple silicon macOS’ta, Python 3.11 veya üzeriyle Linux’ta doğrudan çalışır. [PowerShell ve Bash adımlarına](docs/core/getting-started/) bakın.

```bash
pip install mesa-memory==0.11.0
mesa start
```

CLI yerel depoyu, kimlik bilgilerini, varsayılan çalışma alanını ve veri kümesini oluşturur. BM25 araması model kapalıyken çalışır.

## Kendi sunucunuzda Docker ile çalıştırın

Docker Engine ve Compose v2 bulunan bir Linux sunucuda bu sürüme ait profili başlatın:

```bash
git clone --branch v0.11.0 --depth 1 https://github.com/Yasou13/MESA.git
cd MESA
docker compose -f docker-compose.v4.yml up -d --build
docker compose -f docker-compose.v4.yml ps
```

Kapsayıcı root yetkisi olmadan ve salt okunur bir kök dosya sistemiyle çalışır. Ana makinede yalnızca yerel adrese bağlanır ve veriyi `mesa-v4-data` biriminde tutar. İlk açılışta başlangıç API anahtarını bir kez yazdırır. Anahtarı gizli saklayın. Bu profilde istek sınırları varsayılan olarak açıktır. Sağlık kontrolü, yedekleme ve yükseltme için [bu sürümün Docker rehberine](https://github.com/Yasou13/MESA/blob/v0.11.0/docs/self-hosted-docker.md) bakın.

## Asgari donanım

100.000 parçaya kadar, modeller kapalıyken 2 vCPU ve 4 GB RAM ayırın. 1.024 boyutlu harici bir gömme sunucusuyla 6 GB RAM, BGE-M3 MESA sürecinde çalışıyorsa 8 GB RAM (önerilen 16 GB) gerekir. Docker rehberi bu üç seçenek için sırasıyla 5, 10 ve 15 GB boş SSD alanı belirtir.

## Paket dizini ve isteğe bağlı ekler

Çevrimdışı yedek aldıktan sonra yayımlanan paketi yükseltin:

```bash
pip install --upgrade mesa-memory==0.11.0
```

MESA sürecinde çalışan gömme modeli veya BGE yeniden sıralama için `[ml]` ekini kurun:

```bash
pip install "mesa-memory[ml]==0.11.0"
```

Modelleri ayarlamak ve doğrulamak için [`mesa setup`](docs/core/configuration/) komutunu çalıştırın. Üretim sertifikasyonu henüz tamamlanmadı.
