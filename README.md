# Time in State Hours Calculator Extension

Bu Azure DevOps Extension'ı Task, Bug ve Customer Bug work itemlarının her bir state'te geçirdikleri süreyi hesaplayıp, TFS (on-prem) üzerindeki özel alanlara yazan bir araçtır.

## Özellikler

- **Work Item Tipleri**: Sadece Task, Bug ve Customer Bug work itemları ile çalışır
- **State Takibi**: Her state'te geçirilen süreyi saat cinsinden hesaplar
- **Performans Optimizasyonu**: Sadece mevcut state'in süresi güncellenir
- **Done State Kontrolü**: "Done" state'indeki work itemlar güncellenmez
- **Kesin Algoritma**: Belirtilen hesaplama mantığı birebir uygulanır

## Güncellenen Custom Alanlar

Extension aşağıdaki custom field'ları günceller:

- `Custom.ToDoHours` - "To Do" state'inde geçirilen saat
- `Custom.WaitingForInformationHours` - "Waiting For Information" state'inde geçirilen saat
- `Custom.ReadyForInProgressHours` - "Ready For InProgress" state'inde geçirilen saat
- `Custom.AnalysisHours` - "Analysis" state'inde geçirilen saat
- `Custom.InProgressHours` - "In Progress" state'inde geçirilen saat
- `Custom.ReadyforTestHours` - "Ready for Test" state'inde geçirilen saat
- `Custom.TestingHours` - "Testing" state'inde geçirilen saat
- `Custom.CustomerTestingHours` - "Customer Testing" state'inde geçirilen saat
- `Custom.ReadyForLiveHours` - "Ready For Live" state'inde geçirilen saat

## Kurulum

### Ön Gereksinimler

1. Node.js (v16 veya üzeri)
2. TFX CLI (Team Foundation Server Extensions CLI)
3. Visual Studio Code (geliştirme için)

### Geliştirme Ortamı Kurulumu

```powershell
# Dependencies'leri yükle
npm install

# Development build
npm run build:dev

# Production build
npm run build

# Watch mode (geliştirme sırasında)
npm run watch
```

### Extension Paketleme

```powershell
# Extension paketini oluştur
npm run package
```

Bu komut `time-in-state-hours-extension-0.5.0.vsix` dosyasını oluşturacaktır.

### TFS'e Yükleme

1. TFS Admin Console'dan "Extensions" bölümüne gidin
2. "Upload Extension" seçeneğini kullanın
3. Oluşturulan `.vsix` dosyasını yükleyin
4. Extension'ı etkinleştirin

## Kullanım

1. Herhangi bir Task, Bug veya Customer Bug work item'ını açın
2. Work item context menu'sünden "Calculate Time in State Hours" seçeneğini tıklayın
3. Extension otomatik olarak süreleri hesaplayacak ve custom field'ları güncelleyecektir
4. İşlem tamamlandıktan sonra başarı mesajı görüntülenecektir

## Hesaplama Algoritması

Extension aşağıdaki mantıkla çalışır:

1. **Work Item Kontrolü**: Sadece Task, Bug ve Customer Bug tiplerini işler
2. **Done State Kontrolü**: "Done" state'indeki work itemları atlar
3. **State Geçmişi**: Work item'ın tüm state değişim geçmişini alır
4. **Süre Hesaplama**: Her state için `(çıkış zamanı - giriş zamanı) / 3600` formülü kullanır
5. **Mevcut State**: Şu anki state için `(şimdiki zaman - giriş zamanı) / 3600` hesaplar
6. **Field Güncelleme**: Hesaplanan süreleri ilgili custom field'lara yazar

## Geliştirme

### Dosya Yapısı

```
├── src/
│   └── time-in-state-calculator.ts    # Ana extension kodu
├── dist/                              # Build çıktıları
├── images/                            # Extension ikonları
├── package.json                       # NPM package konfigürasyonu
├── tsconfig.json                      # TypeScript konfigürasyonu
├── webpack.config.js                  # Webpack build konfigürasyonu
├── vss-extension.json                 # Extension manifest
└── overview.md                        # Extension açıklaması
```

### TypeScript Kodlama

Extension TypeScript ile geliştirilmiştir ve Azure DevOps Extension SDK kullanır:

```typescript
import * as SDK from "azure-devops-extension-sdk";
import { WorkItemTrackingRestClient } from "azure-devops-extension-api/WorkItemTracking";
```

### Debugging

Geliştirme sırasında:

1. `npm run watch` komutu ile otomatik build aktif edin
2. Browser developer tools ile console logları takip edin
3. TFS test environment'ında extension'ı test edin

## Konfigürasyon

### Publisher Değişikliği

`vss-extension.json` dosyasında `publisher` alanını kendi organization'ınıza göre değiştirin:

```json
{
  "publisher": "your-organization-publisher-id"
}
```

### Custom Field Adları

Eğer farklı custom field adları kullanıyorsanız, `time-in-state-calculator.ts` dosyasındaki `CUSTOM_FIELDS` sabitini güncellemeyin - bu adlar sistem gereksinimleri gereği sabittir.

## Sorun Giderme

### Extension Yüklenmezse

1. TFS'in extension'ları desteklediğinden emin olun
2. Publisher ID'nin doğru olduğunu kontrol edin
3. TFS admin haklarına sahip olduğunuzdan emin olun

### Custom Field'lar Güncellenmiyor

1. Field'ların TFS'de tanımlı olduğunu kontrol edin
2. Work item tipinin desteklendiğinden emin olun (Task, Bug, Customer Bug)
3. Kullanıcının work item'ı güncelleme hakkı olduğunu kontrol edin

### Performance Sorunları

Extension sadece mevcut state'in süresini güncelleyecek şekilde optimize edilmiştir. Eğer yavaş çalışıyorsa:

1. Work item'ın geçmişinin çok uzun olup olmadığını kontrol edin
2. TFS server performance'ını kontrol edin
3. Network bağlantısını kontrol edin

## Lisans

Bu extension internal kullanım için geliştirilmiştir.

## Destek

Teknik sorunlar için geliştirme ekibi ile iletişime geçin.
