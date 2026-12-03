'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Eye, FileText, Loader2, Search, Ticket, X } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { trackServiceTicket } from '@/lib/api';
import { TicketInfo } from '@/types';

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
}

const STEPS = [
  { step: 1, title: 'Diagnosa', desc: 'Pemeriksaan PCB & ukur komponen' },
  { step: 2, title: 'Pengerjaan / Part', desc: 'Penggantian komponen & kalibrasi' },
  { step: 3, title: 'Selesai & Uji Beban', desc: 'Unit siap diambil di workshop' },
  { step: 4, title: 'Lunas & Garansi', desc: 'Serah terima & garansi 14 hari' }
];

export default function TicketTrackerSection() {
  const [ticketInput, setTicketInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [ticketData, setTicketData] = useState<TicketInfo | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const handleDownloadInvoicePdf = (ticket: TicketInfo) => {
    const inv = ticket.invoice;
    if (!inv) return;

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    let y = 20;

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('ARBINDO TEKNIK', 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Spesialis Perbaikan Mesin Las Inverter, Modul Inverter & SMPS', 20, y + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('INVOICE SERVIS', 190, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`No: ${inv.id}`, 190, y + 6, { align: 'right' });
    doc.text(`Status: ${inv.payment_status.toUpperCase()}`, 190, y + 11, { align: 'right' });

    y += 18;
    doc.setDrawColor(200);
    doc.line(20, y, 190, y);
    y += 8;

    // Metadata
    doc.setFontSize(10);
    doc.text(`Nomor Tiket : ${ticket.id}`, 20, y);
    doc.text(`Tanggal Terbit : ${inv.created_at}`, 120, y);
    y += 6;
    doc.text(`Model Unit  : ${ticket.device_model}`, 20, y);
    doc.text(`Metode Bayar   : ${inv.payment_method}`, 120, y);
    y += 10;

    // Table Header
    doc.setFillColor(241, 245, 249);
    doc.rect(20, y, 170, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.text('Deskripsi / Komponen', 23, y + 5.5);
    doc.text('Qty', 120, y + 5.5, { align: 'right' });
    doc.text('Harga', 152, y + 5.5, { align: 'right' });
    doc.text('Subtotal', 187, y + 5.5, { align: 'right' });
    y += 12;

    doc.setFont('helvetica', 'normal');
    if (inv.items.length > 0) {
      inv.items.forEach((item) => {
        if (y > 265) {
          doc.addPage();
          y = 20;
        }
        doc.text(item.name.slice(0, 48), 23, y);
        doc.text(String(item.qty), 120, y, { align: 'right' });
        doc.text(formatRupiah(item.unit_price), 152, y, { align: 'right' });
        doc.text(formatRupiah(item.subtotal), 187, y, { align: 'right' });
        y += 7;
      });
    }

    // Biaya Jasa
    doc.text('Biaya Jasa Servis & Kalibrasi', 23, y);
    doc.text('1', 120, y, { align: 'right' });
    doc.text(formatRupiah(inv.service_fee), 152, y, { align: 'right' });
    doc.text(formatRupiah(inv.service_fee), 187, y, { align: 'right' });
    y += 8;

    doc.line(20, y, 190, y);
    y += 8;

    // Total
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('TOTAL TAGIHAN', 120, y);
    doc.text(formatRupiah(inv.total_amount), 187, y, { align: 'right' });
    y += 14;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.text('Terima kasih telah mempercayakan perbaikan perangkat Anda kepada Arbindo Teknik.', 20, y);

    doc.save(`Invoice-${inv.id}.pdf`);
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;

    setLoading(true);
    setErrorMsg('');
    setTicketData(null);

    const res = await trackServiceTicket(ticketInput);
    setLoading(false);

    if (res.success && res.ticket) {
      setTicketData(res.ticket);
    } else {
      setErrorMsg(res.message || 'Tiket tidak ditemukan.');
    }
  };

  return (
    <section id="cek-tiket" className="py-20 border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-blue-200 dark:border-blue-900/80 bg-gradient-to-br from-blue-50/80 via-white to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30 p-6 sm:p-10 shadow-sm">
          <div className="text-center max-w-xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-400 font-mono text-xs font-semibold">
              <Ticket className="w-3.5 h-3.5" />
              <span>LIVE WORKSHOP TRACKER</span>
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Cek Status Perbaikan Unit Anda
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Masukkan nomor tiket yang tertera pada tanda terima servis (contoh: <span className="font-mono font-semibold">TKT-48291</span>) untuk melihat progres pengerjaan secara langsung.
            </p>
          </div>

          {/* Form Pencarian */}
          <form onSubmit={handleTrack} className="mt-7 max-w-lg mx-auto flex flex-col sm:flex-row gap-3">
            <input
              id="ticket-number"
              type="text"
              aria-label="Nomor tiket servis"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value.toUpperCase())}
              placeholder="Contoh: TKT-48291"
              className="flex-1 px-4 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm transition shadow-xs"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{loading ? 'Mencari...' : 'Cek Progres'}</span>
            </button>
          </form>

          {/* Pesan Loading */}
          {loading && (
            <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
              Menghubungkan ke server workshop, mohon tunggu beberapa detik...
            </p>
          )}

          {/* Pesan Error */}
          {errorMsg && (
            <div className="mt-6 max-w-lg mx-auto p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 flex items-center gap-3 text-rose-700 dark:text-rose-300 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Hasil Pelacakan */}
          {ticketData && (
            <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Nomor Tiket: <strong className="text-blue-600 dark:text-blue-400">{ticketData.id}</strong> • Masuk: {ticketData.created_at}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {ticketData.device_model}
                  </h3>
                </div>
                <span className="self-start sm:self-center px-3 py-1 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {ticketData.status}
                </span>
              </div>

              {/* 4-Step Visual Progress */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {STEPS.map((s) => {
                  const isCompleted = ticketData.step >= s.step;
                  const isCurrent = ticketData.step === s.step;
                  return (
                    <div
                      key={s.step}
                      className={`p-3.5 rounded-xl border transition ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                          : isCompleted
                          ? 'border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/40 dark:bg-emerald-950/20'
                          : 'border-slate-200 dark:border-slate-800 opacity-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                          0{s.step}
                        </span>
                        {isCompleted && (
                          <CheckCircle2
                            className={`w-4 h-4 ${isCurrent ? 'text-blue-600' : 'text-emerald-500'}`}
                          />
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{s.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {s.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white">Keterangan:</strong> {ticketData.note}
              </p>

              {/* Kartu Status Invoice (Jika sudah diterbitkan) */}
              {ticketData.invoice && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                            {ticketData.invoice.id}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              ticketData.invoice.payment_status.toLowerCase() === 'lunas'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                            }`}
                          >
                            {ticketData.invoice.payment_status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          Terbit: {ticketData.invoice.created_at} • Metode: {ticketData.invoice.payment_method}
                        </p>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                        Total Tagihan
                      </p>
                      <p className="text-lg font-extrabold text-slate-900 dark:text-white font-mono">
                        {formatRupiah(ticketData.invoice.total_amount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setShowInvoiceModal(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview Invoice</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadInvoicePdf(ticketData)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh PDF</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Modal Preview Invoice */}
          {showInvoiceModal && ticketData?.invoice && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setShowInvoiceModal(false)}
            >
              <div
                className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      Preview Invoice {ticketData.invoice.id}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tiket {ticketData.id} • {ticketData.device_model}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Tutup preview invoice"
                    onClick={() => setShowInvoiceModal(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto text-sm">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl">
                    <span>Tanggal: <strong>{ticketData.invoice.created_at}</strong></span>
                    <span>Metode: <strong>{ticketData.invoice.payment_method}</strong></span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold ${
                        ticketData.invoice.payment_status.toLowerCase() === 'lunas'
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {ticketData.invoice.payment_status}
                    </span>
                  </div>

                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    <table className="w-full text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400">
                        <tr>
                          <th className="text-left px-3 py-2.5 font-semibold">Item / Jasa</th>
                          <th className="text-right px-3 py-2.5 font-semibold">Qty</th>
                          <th className="text-right px-3 py-2.5 font-semibold">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {ticketData.invoice.items.map((item, idx) => (
                          <tr key={`${item.name}-${idx}`}>
                            <td className="px-3 py-2.5 text-slate-800 dark:text-slate-200">{item.name}</td>
                            <td className="px-3 py-2.5 text-right text-slate-600 dark:text-slate-400">{item.qty}</td>
                            <td className="px-3 py-2.5 text-right font-mono text-slate-900 dark:text-white">
                              {formatRupiah(item.subtotal)}
                            </td>
                          </tr>
                        ))}
                        <tr>
                          <td className="px-3 py-2.5 text-slate-800 dark:text-slate-200">
                            Biaya Jasa Servis & Kalibrasi
                          </td>
                          <td className="px-3 py-2.5 text-right text-slate-600 dark:text-slate-400">1</td>
                          <td className="px-3 py-2.5 text-right font-mono text-slate-900 dark:text-white">
                            {formatRupiah(ticketData.invoice.service_fee)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span className="font-bold text-slate-700 dark:text-slate-200">Total Tagihan</span>
                    <span className="text-lg font-extrabold font-mono text-blue-600 dark:text-blue-400">
                      {formatRupiah(ticketData.invoice.total_amount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
                  <button
                    type="button"
                    onClick={() => setShowInvoiceModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadInvoicePdf(ticketData)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh PDF</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
