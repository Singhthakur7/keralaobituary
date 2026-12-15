import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Copy, Check } from 'lucide-react';
import { ObituaryRecord } from '../types/portal';
import { usePortal } from '../context/PortalContext';

interface QrMemorialPlaqueProps {
  obituary: ObituaryRecord;
}

export const QrMemorialPlaque: React.FC<QrMemorialPlaqueProps> = ({ obituary }) => {
  const { t } = usePortal();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const memorialUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/memorial/${obituary.slug}`
      : `/memorial/${obituary.slug}`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(memorialUrl, {
      width: 360,
      margin: 2,
      color: {
        dark: '#1E293B',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [memorialUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(memorialUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  };

  const handleDownloadPlaque = async () => {
    if (!qrDataUrl) return;
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1120;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Warm alabaster plaque surface
      ctx.fillStyle = '#FAF9F6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer slate & inner antique gold double borders
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 10;
      ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

      ctx.strokeStyle = '#B0893E';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);

      // Header text
      ctx.fillStyle = '#8E6D2F';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('IN LOVING MEMORY · PERMANENT DIGITAL MEMORIAL', canvas.width / 2, 130);

      // Decorative gold line
      ctx.strokeStyle = '#B0893E';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(310, 155);
      ctx.lineTo(590, 155);
      ctx.stroke();

      // Deceased Full Name
      ctx.fillStyle = '#1E293B';
      ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(obituary.fullName, canvas.width / 2, 232);

      // House Name (Veettu Peru)
      ctx.fillStyle = '#8E6D2F';
      ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(obituary.houseName, canvas.width / 2, 282);

      // Lifespan dates
      ctx.fillStyle = '#475569';
      ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${obituary.birthDate}  —  ${obituary.passingDate}`, canvas.width / 2, 330);

      // QR frame
      const qrBoxSize = 420;
      const qrX = (canvas.width - qrBoxSize) / 2;
      const qrY = 390;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(qrX, qrY, qrBoxSize, qrBoxSize);
      ctx.strokeStyle = '#D6CEBE';
      ctx.lineWidth = 2;
      ctx.strokeRect(qrX, qrY, qrBoxSize, qrBoxSize);

      const qrImg = new Image();
      await new Promise<void>((resolve, reject) => {
        qrImg.onload = () => resolve();
        qrImg.onerror = () => reject(new Error('QR image load failed'));
        qrImg.src = qrDataUrl;
      });
      ctx.drawImage(qrImg, qrX + 24, qrY + 24, qrBoxSize - 48, qrBoxSize - 48);

      // Footer instruction
      ctx.fillStyle = '#1E293B';
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Scan to Visit Memorial, Tributes & Biography', canvas.width / 2, 882);

      ctx.fillStyle = '#475569';
      ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `${obituary.institutionName} · ${obituary.taluk}, Kerala`,
        canvas.width / 2,
        930
      );

      ctx.fillStyle = '#8E6D2F';
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Kerala Obituary & Funeral Services Portal · Verified Memorial', canvas.width / 2, 1020);

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `qr-memorial-plaque-${obituary.slug}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8">
      <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">{t.profile.qrTitle}</h3>
      <p className="mt-1.5 text-sm text-slate-600">{t.profile.qrSubtitle}</p>

      <div className="mt-6 flex flex-col sm:flex-row items-center gap-6">
        {/* Live Plaque Preview */}
        <div className="bg-[#FAF9F6] border-2 border-[#1E293B] p-1.5 rounded-lg shrink-0">
          <div className="border border-[#B0893E] p-4 flex flex-col items-center text-center w-56">
            <span className="text-[10px] tracking-widest uppercase font-semibold text-[#8E6D2F]">
              In Memoriam
            </span>
            <p className="mt-1 font-serif text-base font-semibold text-[#1E293B] leading-tight">
              {obituary.fullName}
            </p>
            <p className="text-[11px] text-[#8E6D2F]">{obituary.houseName}</p>
            <div className="mt-3 bg-white p-2 border border-slate-200 rounded">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR Code linking to digital memorial of ${obituary.fullName}`}
                  className="w-32 h-32 block"
                />
              ) : (
                <div className="w-32 h-32 bg-slate-100" />
              )}
            </div>
            <p className="mt-2 text-[10px] text-slate-500">Scan for Digital Memorial</p>
          </div>
        </div>

        <div className="flex-1 space-y-4 w-full">
          <div className="p-3.5 bg-[#FAF9F6] border border-slate-200/80 rounded-lg">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Permanent Memorial URL
            </span>
            <p className="mt-1 text-xs font-mono text-[#1E293B] break-all">{memorialUrl}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadPlaque}
              disabled={!qrDataUrl || downloading}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{t.profile.downloadQrPlaque}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 hover:border-[#B0893E] rounded-lg transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#15803D]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? t.profile.linkCopied : t.profile.copyMemorialLink}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
