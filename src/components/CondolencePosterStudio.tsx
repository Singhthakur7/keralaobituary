import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { FaithTradition, ObituaryRecord } from '../types/portal';
import { usePortal } from '../context/PortalContext';
import { getDistrictName } from '../data/keralaLocations';

interface CondolencePosterStudioProps {
  obituary: ObituaryRecord;
}

type StudioFormat = 'poster' | 'status';

const FAITH_THEMES: Record<
  FaithTradition,
  {
    bgTop: string;
    bgBottom: string;
    border: string;
    accent: string;
    textMain: string;
    textMuted: string;
    headerPhrase: string;
    blessing: string;
  }
> = {
  christian: {
    bgTop: '#FAF9F6',
    bgBottom: '#EFE9DC',
    border: '#B0893E',
    accent: '#8E6D2F',
    textMain: '#1E293B',
    textMuted: '#475569',
    headerPhrase: 'IN LOVING MEMORY · REST IN ETERNAL PEACE',
    blessing: '“I am the resurrection and the life.” — John 11:25',
  },
  hindu: {
    bgTop: '#FBF8F1',
    bgBottom: '#F2E7D3',
    border: '#B0893E',
    accent: '#9A6B26',
    textMain: '#1E293B',
    textMuted: '#475569',
    headerPhrase: 'ആദരാഞ്ജലികൾ · OM SHANTI · SADGATI',
    blessing: 'May the departed soul attain eternal peace and moksha.',
  },
  muslim: {
    bgTop: '#F7F9F7',
    bgBottom: '#E8EFEA',
    border: '#7C8F7E',
    accent: '#15803D',
    textMain: '#1E293B',
    textMuted: '#475569',
    headerPhrase: 'INNA LILLAHI WA INNA ILAYHI RAJI’UN',
    blessing: 'May Almighty Allah grant Jannatul Firdaus and peace to the family.',
  },
  secular: {
    bgTop: '#FAF9F6',
    bgBottom: '#ECEAE4',
    border: '#64748B',
    accent: '#475569',
    textMain: '#1E293B',
    textMuted: '#475569',
    headerPhrase: 'REMEMBERING A CHERISHED LIFE',
    blessing: 'Forever remembered in gratitude, affection, and quiet dignity.',
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export const CondolencePosterStudio: React.FC<CondolencePosterStudioProps> = ({ obituary }) => {
  const { language, t } = usePortal();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [templateFaith, setTemplateFaith] = useState<FaithTradition>(obituary.faith);
  const [format, setFormat] = useState<StudioFormat>('poster');
  const [senderAttribution, setSenderAttribution] = useState(
    'With deepest sympathies — Well-wishers & Family'
  );
  const [customLine, setCustomLine] = useState('');

  const districtName = getDistrictName(obituary.district, language);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 900;
    const height = format === 'status' ? 1600 : 1125;
    canvas.width = width;
    canvas.height = height;

    const theme = FAITH_THEMES[templateFaith];

    const renderPoster = (portraitImg?: HTMLImageElement) => {
      // Soft gradient alabaster background
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, theme.bgTop);
      grad.addColorStop(1, theme.bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Archival double frame
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 4;
      ctx.strokeRect(36, 36, width - 72, height - 72);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(52, 52, width - 104, height - 104);

      const centerX = width / 2;
      const topOffset = format === 'status' ? 140 : 108;

      // Subtle faith emblem
      ctx.strokeStyle = theme.accent;
      ctx.fillStyle = theme.accent;
      ctx.lineWidth = 2.5;
      if (templateFaith === 'christian') {
        ctx.beginPath();
        ctx.moveTo(centerX, topOffset - 22);
        ctx.lineTo(centerX, topOffset + 22);
        ctx.moveTo(centerX - 15, topOffset - 6);
        ctx.lineTo(centerX + 15, topOffset - 6);
        ctx.stroke();
      } else if (templateFaith === 'hindu') {
        // Minimal serene flame / lamp motif
        ctx.beginPath();
        ctx.moveTo(centerX, topOffset - 20);
        ctx.quadraticCurveTo(centerX + 14, topOffset, centerX, topOffset + 14);
        ctx.quadraticCurveTo(centerX - 14, topOffset, centerX, topOffset - 20);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(centerX - 24, topOffset + 20);
        ctx.lineTo(centerX + 24, topOffset + 20);
        ctx.stroke();
      } else if (templateFaith === 'muslim') {
        ctx.beginPath();
        ctx.arc(centerX, topOffset, 18, 0.35 * Math.PI, 1.85 * Math.PI, false);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(centerX, topOffset, 12, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Header Phrase
      ctx.textAlign = 'center';
      ctx.fillStyle = theme.accent;
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(theme.headerPhrase, centerX, topOffset + 62);

      // Portrait Medallion
      const portraitW = format === 'status' ? 320 : 260;
      const portraitH = format === 'status' ? 410 : 330;
      const portraitX = centerX - portraitW / 2;
      const portraitY = topOffset + 98;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(portraitX - 8, portraitY - 8, portraitW + 16, portraitH + 16);
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(portraitX - 8, portraitY - 8, portraitW + 16, portraitH + 16);

      if (portraitImg) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(portraitX, portraitY, portraitW, portraitH);
        ctx.clip();
        const imgAspect = portraitImg.width / portraitImg.height;
        const boxAspect = portraitW / portraitH;
        let drawW = portraitW;
        let drawH = portraitH;
        let drawX = portraitX;
        let drawY = portraitY;
        if (imgAspect > boxAspect) {
          drawW = portraitH * imgAspect;
          drawX = portraitX - (drawW - portraitW) / 2;
        } else {
          drawH = portraitW / imgAspect;
          drawY = portraitY;
        }
        ctx.drawImage(portraitImg, drawX, drawY, drawW, drawH);
        ctx.restore();
      } else {
        ctx.fillStyle = '#F3EFE6';
        ctx.fillRect(portraitX, portraitY, portraitW, portraitH);
        ctx.fillStyle = '#1E293B';
        ctx.font = '600 72px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(obituary.portraitInitials, centerX, portraitY + portraitH / 2 + 24);
      }

      // Deceased Details
      const textStartY = portraitY + portraitH + (format === 'status' ? 84 : 66);
      ctx.fillStyle = theme.textMain;
      ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(obituary.fullName, centerX, textStartY);

      ctx.fillStyle = theme.accent;
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(obituary.houseName, centerX, textStartY + 46);

      ctx.fillStyle = theme.textMuted;
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `${obituary.birthDate}  —  ${obituary.passingDate}  ·  Age ${obituary.age}`,
        centerX,
        textStartY + 88
      );

      ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `${obituary.taluk}, ${districtName} · ${obituary.institutionName}`,
        centerX,
        textStartY + 124
      );

      // Divider rule
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(220, textStartY + 158);
      ctx.lineTo(width - 220, textStartY + 158);
      ctx.stroke();

      // Blessing / Custom Tribute Line
      ctx.fillStyle = theme.textMain;
      ctx.font = 'italic 27px "Cormorant Garamond", Georgia, serif';
      const blessingText = customLine.trim() || theme.blessing;
      const afterBlessingY = wrapCanvasText(
        ctx,
        blessingText,
        centerX,
        textStartY + 208,
        width - 180,
        36
      );

      // Rites Summary
      ctx.fillStyle = theme.textMuted;
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `Final Rites: ${obituary.finalRites.dateLabel}, ${obituary.finalRites.timeLabel}`,
        centerX,
        afterBlessingY + (format === 'status' ? 54 : 24)
      );
      ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        obituary.finalRites.venueName,
        centerX,
        afterBlessingY + (format === 'status' ? 86 : 54)
      );

      // Sender Attribution Footer Box
      const footerY = height - (format === 'status' ? 210 : 152);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(88, footerY, width - 176, 86);
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1;
      ctx.strokeRect(88, footerY, width - 176, 86);

      ctx.fillStyle = theme.textMain;
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        senderAttribution.trim() || 'With heartfelt condolences',
        centerX,
        footerY + 51
      );

      // Quiet archival signature
      ctx.fillStyle = theme.textMuted;
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'Kerala Obituary & Funeral Services Portal · Verified Memorial',
        centerX,
        height - 68
      );
    };

    if (obituary.photoUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => renderPoster(img);
      img.onerror = () => renderPoster(undefined);
      img.src = obituary.photoUrl;
    } else {
      renderPoster(undefined);
    }
  }, [obituary, templateFaith, format, senderAttribution, customLine, districtName]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `condolence-${format}-${templateFaith}-${obituary.slug}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8">
      <div className="pb-5 border-b border-slate-100">
        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
          {t.profile.posterStudioTitle}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">{t.profile.posterStudioSubtitle}</p>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <span className="block text-xs font-semibold text-slate-600 mb-2">
              {t.profile.templateFaith}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['christian', 'hindu', 'muslim', 'secular'] as FaithTradition[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTemplateFaith(f)}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    templateFaith === f
                      ? 'bg-[#1E293B] text-white border-[#1E293B]'
                      : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:border-[#B0893E]'
                  }`}
                >
                  {t.common.faithLabels[f]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-600 mb-2">
              Output Format
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormat('poster')}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  format === 'poster'
                    ? 'bg-[#B0893E] text-white border-[#B0893E]'
                    : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:border-[#B0893E]'
                }`}
              >
                {t.profile.formatPoster}
              </button>
              <button
                type="button"
                onClick={() => setFormat('status')}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  format === 'status'
                    ? 'bg-[#B0893E] text-white border-[#B0893E]'
                    : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:border-[#B0893E]'
                }`}
              >
                {t.profile.formatStatus}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="poster-sender" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.profile.senderAttributionLabel}
            </label>
            <input
              id="poster-sender"
              type="text"
              value={senderAttribution}
              onChange={(e) => setSenderAttribution(e.target.value)}
              placeholder={t.profile.senderPlaceholder}
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
            />
          </div>

          <div>
            <label htmlFor="poster-line" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.profile.customLineLabel}
            </label>
            <textarea
              id="poster-line"
              rows={2}
              value={customLine}
              onChange={(e) => setCustomLine(e.target.value)}
              placeholder={FAITH_THEMES[templateFaith].blessing}
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
            />
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.profile.downloadPoster}</span>
          </button>
        </div>

        {/* Live Canvas Preview */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[#FAF9F6] border border-slate-200/80 rounded-xl p-5 sm:p-6">
          <div
            className={`overflow-hidden rounded-lg shadow-sm border border-slate-200 ${
              format === 'status' ? 'max-w-[270px] status-gentle-motion' : 'max-w-[380px]'
            } w-full`}
          >
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>
          {format === 'status' && (
            <p className="mt-3 text-xs text-slate-500 text-center">
              WhatsApp Status (9:16) gentle motion preview active · Downloads as crisp high-resolution PNG
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
