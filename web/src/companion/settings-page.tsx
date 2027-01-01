import { useNavigate } from "react-router";

import { routes } from "../app/routes.js";
import { ArabicText } from "../components/arabic-text.js";
import { useProgress } from "../components/progress-provider.js";
import { useDuaIndex } from "../components/use-dua-index.js";
import { usePage } from "../components/use-page.js";
import { childLabel } from "../content/progress.js";
import { useRecordedDua } from "../voice/use-recorded-dua.js";
import { clearRecordings } from "../voice/voice-store.js";
import { arabicSizes, BackToCompanion, Choices, ConfirmButton, PageHeading } from "./companion-parts.js";

const targets = [1, 2, 3, 5].map((value) => ({ value, label: `${value} latihan` }));

export function SettingsPage() {
  const { changeSettings, child, resetAll, settings, state } = useProgress();
  const index = useDuaIndex();
  const recorded = useRecordedDua();
  const navigate = useNavigate();
  const heading = usePage("Pengaturan");
  const sample = index.status === "ready" ? index.byExternalId.get("135") : undefined;
  const count = recorded?.size ?? 0;

  return (
    <article className="companion">
      <BackToCompanion />
      <PageHeading heading={heading} title="Pengaturan">
        {child && state.children.length > 1 && <p>Berlaku untuk <b>{childLabel(child, state.children)}</b>.</p>}
      </PageHeading>

      <section aria-labelledby="setting-target" className="companion-section">
        <h2 id="setting-target">Target harian</h2>
        <p>Setelah target tercapai, rumah berhenti mengajak. Target kecil lebih mudah dijaga.</p>
        <Choices label="Target latihan per hari" onChoose={(dailyTarget) => changeSettings({ dailyTarget })} options={targets} value={settings.dailyTarget} />
      </section>

      <section aria-labelledby="setting-size" className="companion-section">
        <h2 id="setting-size">Ukuran huruf Arab</h2>
        <p>Berlaku di latihan anak dan di halaman baca.</p>
        <Choices label="Ukuran huruf Arab" onChoose={(arabicSize) => changeSettings({ arabicSize })} options={arabicSizes} value={settings.arabicSize} />
        {sample && (
          <div className="companion-sample" data-arabic-size={settings.arabicSize}>
            <ArabicText text={sample.arabic} />
          </div>
        )}
      </section>

      <section aria-labelledby="setting-data" className="companion-section">
        <h2 id="setting-data">Data di perangkat ini</h2>
        <p>
          Nama, catatan hafalan, dan rekaman suara hanya ada di browser ini. Tidak ada akun, dan tidak ada yang dikirim ke internet.
          Kalau data browser dihapus, semuanya ikut hilang.
        </p>
        <p>
          Di iPhone dan iPad, tambahkan aplikasi ini ke Layar Utama lewat menu Bagikan sebelum mulai merekam. Aplikasi di Layar Utama
          menyimpan datanya sendiri, jadi catatan dan rekaman dari browser tidak ikut pindah. Kalau tetap dipakai di browser, datanya
          bisa terhapus setelah tujuh hari tidak dibuka.
        </p>
        <div className="companion-actions">
          {count > 0 && (
            <ConfirmButton
              confirmLabel="Hapus rekaman"
              onConfirm={() => void clearRecordings().catch(() => undefined)}
              question={`${count} rekaman suara dihapus dari perangkat ini. Ini tidak bisa dibatalkan.`}
              title="Hapus semua rekaman suara?"
            >
              Hapus semua rekaman suara
            </ConfirmButton>
          )}
          <ConfirmButton
            confirmLabel="Hapus semua catatan"
            onConfirm={() => {
              resetAll();
              void navigate(routes.home);
            }}
            question="Semua anak, catatan hafalan, dan pengaturan di perangkat ini dihapus. Rekaman suara tidak ikut terhapus. Ini tidak bisa dibatalkan."
            title="Mulai dari awal?"
          >
            Hapus semua catatan anak
          </ConfirmButton>
        </div>
      </section>

      <section aria-labelledby="setting-about" className="companion-section">
        <h2 id="setting-about">Tentang huruf</h2>
        <p>
          Aplikasi ini memakai huruf Andika dan Scheherazade New dari SIL, serta Fredoka. Ketiganya bebas dipakai dengan{" "}
          <a href="/lisensi-huruf.txt">SIL Open Font License</a>.
        </p>
      </section>
    </article>
  );
}
