// Stage D8: "Uygulamayı nasıl kurarım?" (pure, tested). Which tab opens first (from the browser's own description of the
// device; nothing is saved), the steps per device, and the site address for the printed sheet and its QR code.
export type Device = 'android' | 'ios' | 'computer';
export const DEVICES: Device[] = ['android', 'ios', 'computer'];

/** iPadOS 13+ says "Macintosh" but has a touch screen. */
export function guessDevice(userAgent: string, maxTouchPoints = 0): Device {
  if (/Android/i.test(userAgent)) return 'android';
  if (/iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)) return 'ios';
  return 'computer';
}

export interface Step {
  title: string;
  /** Text; "{key:⋮}" is shown as a key cap. */
  text: string;
}

export const DEVICE_TABS: Record<Device, { icon: string; name: string; browser: string }> = {
  android: { icon: '📱', name: 'Android', browser: 'Chrome' },
  ios: { icon: '🍎', name: 'iPhone / iPad', browser: 'Safari' },
  computer: { icon: '💻', name: 'Bilgisayar', browser: 'Chrome / Edge' },
};

export function stepsFor(device: Device, address: string): Step[] {
  switch (device) {
    case 'android':
      return [
        { title: 'Chrome’da siteyi aç', text: address },
        { title: '“Uygulama olarak yükle” düğmesine dokun', text: 'Dil sayfasının altında görünür. Görünmüyorsa sağ üstteki {key:⋮} menüsünden “Ana ekrana ekle” ya da “Uygulamayı yükle”yi seç.' },
        { title: '“Yükle”ye dokun', text: 'Ana ekranında mavi Menti simgesi çıkar.' },
        { title: 'Menti simgesinden aç', text: 'Bundan sonra uygulamayı hep buradan açabilirsin.' },
      ];
    case 'ios':
      return [
        { title: 'Safari’de siteyi aç', text: `${address} · Başka bir tarayıcıda iPhone’da ekleme bazen çıkmaz; Safari kullan.` },
        { title: 'Paylaş düğmesine dokun', text: 'Alttaki ya da üstteki {key:□↑} simgesi.' },
        { title: '“Ana Ekrana Ekle”yi seç', text: 'Listede görmüyorsan biraz aşağı kaydır.' },
        { title: 'Sağ üstte “Ekle”ye dokun', text: 'Ana ekranında Menti simgesi çıkar.' },
      ];
    case 'computer':
      return [
        { title: 'Chrome ya da Edge’de siteyi aç', text: address },
        { title: '“Yükle” simgesine tıkla', text: 'Adres çubuğunun sağındaki {key:⊕} simgesi. Görünmüyorsa {key:⋮} menüsünde “Yükle” ya da “Uygulamalar” bölümüne bak.' },
        { title: '“Yükle”ye tıkla', text: 'Dil Köprüsü kendi penceresinde açılır; masaüstünde ya da başlat menüsünde simgesi olur.' },
      ];
  }
}

export const STORAGE_NOTE: Record<Device, string> = {
  android: 'Android’de Chrome’da çalıştığın kayıtlar kurduğun uygulamada da durur.',
  ios: 'iPhone ve iPad’de ana ekrandaki uygulamanın kayıtları Safari’dekinden ayrıdır. Önce Safari’de çalıştıysan: Safari’de Hakkında sayfasından yedek al, sonra uygulamada geri yükle.',
  computer: 'Bilgisayarda kurduğun uygulama, aynı tarayıcıdaki kayıtlarını kullanır.',
};

/** The site's home address from the current page (works at the github.io sub-folder and at a custom domain). */
export function siteAddress(origin: string, base: string): string {
  return `${origin}${base.endsWith('/') ? base : `${base}/`}`;
}

/** The address as printed under the QR code: without "https://" and the last "/". */
export function shortAddress(address: string): string {
  return address.replace(/^https?:\/\//, '').replace(/\/$/, '');
}
