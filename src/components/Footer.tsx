"use client";

import { ArrowUp, Code2, ShieldCheck } from "lucide-react";
import { Brand } from "./Chrome";
import { scrollToSection } from "@/lib/store";

export function Footer() {
  return (
    <footer className="footer" aria-label="Footer">
      <div className="arus-container">
        <div className="footer-top">
          <div className="footer-brand">
            <Brand />
            <p>
              Feed pendek yang menghormati waktumu. Dibuat sebagai studi desain &amp; rekayasa ulang — bukan produk resmi
              TikTok atau ByteDance.
            </p>
            <div className="footer-badges">
              <span>
                <ShieldCheck size={14} aria-hidden="true" /> Tanpa iklan &amp; pelacak
              </span>
              <span>Data preferensi di browser ini</span>
            </div>
          </div>
          <div className="footer-cols">
            <div>
              <strong>Jelajahi</strong>
              <button type="button" onClick={() => scrollToSection("tonton")}>Ruang Tonton</button>
              <button type="button" onClick={() => scrollToSection("cara-kerja")}>Cara Kerja</button>
              <button type="button" onClick={() => scrollToSection("tantangan")}>Tantangan</button>
              <button type="button" onClick={() => scrollToSection("jelajah")}>Jelajah</button>
            </div>
            <div>
              <strong>Untuk Kreator</strong>
              <button type="button" onClick={() => scrollToSection("kreator")}>Direktori Kreator</button>
              <button type="button" onClick={() => scrollToSection("pertumbuhan")}>Pertumbuhan</button>
              <button type="button" onClick={() => scrollToSection("pertumbuhan")}>Kalkulator Kreator</button>
              <button type="button" onClick={() => scrollToSection("undang")}>Undang Teman</button>
            </div>
            <div>
              <strong>Proyek</strong>
              <a href="https://github.com/bryandaniel1304/tiktok-recreate" target="_blank" rel="noreferrer noopener">
                <Code2 size={14} aria-hidden="true" /> Kode sumber
              </a>
              <a href="#top" onClick={(event) => { event.preventDefault(); scrollToSection("top"); }}>
                Kembali ke atas
              </a>
              <span className="footer-static">Edisi 01 · Desember 2026</span>
              <span className="footer-static">Jakarta, Indonesia</span>
            </div>
          </div>
        </div>

        <div className="footer-disclaimer">
          <strong>Disclaimer:</strong> ARUS adalah proyek demo pendidikan untuk mempelajari pola interaksi feed video
          pendek. Tidak berafiliasi dengan, disponsori, atau didukung oleh TikTok maupun ByteDance. Tidak menggunakan API,
          data, atau akun TikTok. Tidak ada backend, akun, iklan, atau transaksi uang di demo ini; angka hadiah, peserta,
          penghasilan, dan metrik lain adalah simulasi konsep. Video demo berasal dari stok berlisensi bebas dan klip
          turunan yang dibuat lokal — lihat kredit di repositori.
        </div>

        <div className="footer-bottom">
          <span>© 2026 ARUS / TikTok Recreate — demo edukasi.</span>
          <button type="button" onClick={() => scrollToSection("top")}>
            <ArrowUp size={15} aria-hidden="true" /> Ke atas
          </button>
        </div>
      </div>
    </footer>
  );
}
