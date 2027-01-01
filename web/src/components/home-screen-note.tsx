/** Only iPhone and iPad have this property. It is false while the app sits in a browser tab. */
const isAppleTab = (): boolean => (navigator as Navigator & { readonly standalone?: boolean }).standalone === false;

/**
 * On iPhone and iPad, an app on the home screen starts with an empty store of
 * its own, and a tab can lose its store after a week without a visit. Saying so
 * only helps before there is something to lose.
 */
export function HomeScreenNote({ className }: { readonly className: string }) {
  return isAppleTab() ? (
    <p className={className}>
      <b>Tambahkan dulu ke Layar Utama</b> lewat menu Bagikan, lalu mulai dari sana. Catatan dan rekaman di browser tidak ikut
      pindah.
    </p>
  ) : null;
}
