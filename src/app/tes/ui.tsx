"use client";

import { useRouter } from "next/navigation";

export function TesActions(props: {
  batchId: string | null;
  bisaKerjakan: boolean;
  belumBuka: boolean;
  sudahTutup: boolean;
  selesaiMengerjakan: boolean;
  sudahMulai: boolean;
}) {
  const router = useRouter();
  const { bisaKerjakan, belumBuka, sudahTutup, selesaiMengerjakan, sudahMulai } = props;

  if (selesaiMengerjakan) {
    return (
      <div className="alert al-ok">
        <span>
          <span className="t">Asesmen sudah selesai</span>
          Jawaban Anda telah tersimpan. Hasil akan ditinjau dan dirilis oleh fasilitator.
          Terima kasih atas partisipasi Anda.
        </span>
      </div>
    );
  }
  if (belumBuka) {
    return <div className="alert al-info"><span>Sesi belum dibuka. Silakan kembali pada waktu yang dijadwalkan.</span></div>;
  }
  if (sudahTutup) {
    return <div className="alert al-warn"><span>Sesi telah ditutup. Hubungi fasilitator bila Anda belum sempat mengerjakan.</span></div>;
  }
  if (bisaKerjakan) {
    return (
      <button className="btn btn-accent lg" onClick={() => router.push("/tes/kerjakan")}>
        {sudahMulai ? "Lanjutkan asesmen" : "Mulai asesmen"}
      </button>
    );
  }
  return <div className="alert al-info"><span>Belum ada sesi aktif untuk Anda saat ini.</span></div>;
}
