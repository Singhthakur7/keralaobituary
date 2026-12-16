import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Trash2, Volume2, Sparkles, BookOpen, Send, Leaf, ImagePlus } from 'lucide-react';
import { Language, ObituaryRecord } from '../types/portal';
import { usePortal } from '../context/PortalContext';
import { uploadToCloudinary } from '../utils/cloudinary';
import {
  CondolenceRelationship,
  CondolenceTone,
  RELATIONSHIPS,
  TONES,
  getCuratedCondolence,
} from '../data/condolenceTemplates';

interface CondolenceAndTributesProps {
  obituary: ObituaryRecord;
}

export const CondolenceAndTributes: React.FC<CondolenceAndTributesProps> = ({ obituary }) => {
  const { language, t, addTribute } = usePortal();

  // AI Condolence Assistant state
  const [assistLang, setAssistLang] = useState<Language>(language);
  const [relationship, setRelationship] = useState<CondolenceRelationship>('close_friend');
  const [tone, setTone] = useState<CondolenceTone>('solemn_formal');
  const [draftText, setDraftText] = useState('');
  const [draftSource, setDraftSource] = useState<'gemini' | 'template' | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Written Tribute form state
  const [authorName, setAuthorName] = useState('');
  const [authorLocation, setAuthorLocation] = useState('');
  const [tributeRel, setTributeRel] = useState('Well-wisher');
  const [message, setMessage] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  // Browser MediaRecorder Voice-Note Tribute state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [voiceAuthor, setVoiceAuthor] = useState('');
  const [voiceLocation, setVoiceLocation] = useState('');
  const [voiceUploading, setVoiceUploading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  // Photo / Video Tribute attachment state (Cloudinary)
  const [tributeMediaUrl, setTributeMediaUrl] = useState<string | null>(null);
  const [tributeMediaType, setTributeMediaType] = useState<'image' | 'video' | null>(null);
  const [mediaUploadPct, setMediaUploadPct] = useState<number | null>(null);
  const [mediaUploadError, setMediaUploadError] = useState<string | null>(null);

  useEffect(() => {
    setAssistLang(language);
  }, [language]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handleUseTemplate = () => {
    setAiError(null);
    const curated = getCuratedCondolence({
      deceasedName: obituary.fullName,
      houseName: obituary.houseName,
      faith: obituary.faith,
      language: assistLang,
      relationship,
      tone,
    });
    setDraftText(curated);
    setDraftSource('template');
  };

  const handleGenerateAi = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const relLabel = RELATIONSHIPS.find((r) => r.id === relationship)?.en || 'Well-wisher';
      const toneLabel = TONES.find((tn) => tn.id === tone)?.en || 'Solemn & Formal';
      const res = await fetch('/api/condolence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deceasedName: obituary.fullName,
          houseName: obituary.houseName,
          faith: obituary.faith,
          language: assistLang,
          relationship: relLabel,
          tone: toneLabel,
          senderName: authorName.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(
          data.error ||
            'Gemini AI is currently unavailable. Click "Use Curated Offline Template" below for an instant respectful draft.'
        );
        return;
      }
      setDraftText(data.message);
      setDraftSource('gemini');
    } catch {
      setAiError(
        'Could not connect to the AI service. Please select "Use Curated Offline Template" below.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleTributeMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaUploadError(null);
    setMediaUploadPct(5);
    try {
      const res = await uploadToCloudinary(file, (pct) => setMediaUploadPct(pct));
      setTributeMediaUrl(res.secure_url);
      setTributeMediaType(res.resource_type === 'video' ? 'video' : 'image');
      setMediaUploadPct(null);
    } catch (err) {
      setMediaUploadPct(null);
      setMediaUploadError(err instanceof Error ? err.message : 'Media upload failed.');
    }
  };

  const handlePublishWritten = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !message.trim()) return;
    addTribute(obituary.id, {
      authorName: authorName.trim(),
      authorLocation: authorLocation.trim() || 'Kerala',
      relationship: tributeRel.trim() || 'Well-wisher',
      message: message.trim(),
      type: tributeMediaUrl ? 'media' : 'written',
      mediaUrl: tributeMediaUrl || undefined,
      mediaType: tributeMediaType || undefined,
    });
    setAuthorName('');
    setAuthorLocation('');
    setMessage('');
    setTributeMediaUrl(null);
    setTributeMediaType(null);
    setSubmittedNotice('Your condolence tribute has been published to the memorial wall.');
    setTimeout(() => setSubmittedNotice(null), 4000);
  };

  const startVoiceRecording = async () => {
    setAudioError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      setAudioError('Audio recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        setAudioBlob(blob);
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setAudioDataUrl(reader.result);
          }
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      setAudioDataUrl(null);
      setAudioBlob(null);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setAudioError('Microphone access was denied or unavailable. Please enable microphone permission to record a voice tribute.');
    }
  };

  const stopVoiceRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handlePublishVoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioDataUrl || !voiceAuthor.trim()) return;
    setVoiceUploading(true);
    let cloudAudioUrl = audioDataUrl;
    if (audioBlob) {
      try {
        const res = await uploadToCloudinary(audioBlob, undefined, `voice-tribute-${Date.now()}.webm`);
        cloudAudioUrl = res.secure_url;
      } catch {
        // Keep data URL fallback if offline
      }
    }
    addTribute(obituary.id, {
      authorName: voiceAuthor.trim(),
      authorLocation: voiceLocation.trim() || 'Kerala',
      relationship: 'Voice Tribute',
      message: `Recorded a ${recordSeconds}s voice-note condolence for the family.`,
      type: 'audio',
      audioDataUrl: cloudAudioUrl,
      audioDurationSec: recordSeconds,
    });
    setVoiceUploading(false);
    setAudioDataUrl(null);
    setAudioBlob(null);
    setVoiceAuthor('');
    setVoiceLocation('');
    setRecordSeconds(0);
    setSubmittedNotice('Your voice-note tribute has been added to the memorial wall.');
    setTimeout(() => setSubmittedNotice(null), 4000);
  };

  const visibleTributes = obituary.tributes.filter((tr) => tr.isApproved !== false);

  return (
    <div className="space-y-8">
      {/* AI Condolence Assistant */}
      <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8">
        <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">
          {t.profile.aiAssistantTitle}
        </h3>
        <p className="mt-1 text-sm text-slate-600">{t.profile.aiAssistantNote}</p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ai-lang" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.profile.messageLangLabel}
            </label>
            <select
              id="ai-lang"
              value={assistLang}
              onChange={(e) => setAssistLang(e.target.value as Language)}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
            >
              <option value="en">English</option>
              <option value="ml">മലയാളം (Malayalam)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>

          <div>
            <label htmlFor="ai-rel" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.profile.relationshipLabel}
            </label>
            <select
              id="ai-rel"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value as CondolenceRelationship)}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
            >
              {RELATIONSHIPS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r[language]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ai-tone" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.profile.toneLabel}
            </label>
            <select
              id="ai-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value as CondolenceTone)}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg"
            >
              {TONES.map((tn) => (
                <option key={tn.id} value={tn.id}>
                  {tn[language]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleGenerateAi}
            disabled={aiLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4 text-[#E5C88B]" />
            <span>{aiLoading ? t.profile.generatingAi : t.profile.generateWithAi}</span>
          </button>

          <button
            type="button"
            onClick={handleUseTemplate}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 hover:border-[#B0893E] rounded-lg transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#B0893E]" />
            <span>{t.profile.useCuratedTemplate}</span>
          </button>
        </div>

        {aiError && (
          <div className="mt-4 p-3.5 rounded-lg bg-[#FAF9F6] border border-[#B0893E]/50 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-3">
            <span>{aiError}</span>
            <button
              type="button"
              onClick={handleUseTemplate}
              className="font-semibold text-[#8E6D2F] underline cursor-pointer"
            >
              {t.profile.useCuratedTemplate}
            </button>
          </div>
        )}

        {draftText && (
          <div className="mt-5 p-4 rounded-lg bg-[#FAF9F6] border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {draftSource === 'gemini' ? 'Drafted with Gemini AI' : 'Curated Kerala Condolence Template'}
              </span>
            </div>
            <p className="text-sm text-[#1E293B] leading-relaxed">{draftText}</p>
            <button
              type="button"
              onClick={() => setMessage(draftText)}
              className="text-xs font-semibold text-[#8E6D2F] hover:text-[#1E293B] cursor-pointer"
            >
              {t.profile.useInTribute} →
            </button>
          </div>
        )}
      </section>

      {submittedNotice && (
        <div className="p-4 rounded-lg bg-white border border-[#15803D]/40 text-sm font-medium text-[#15803D]">
          {submittedNotice}
        </div>
      )}

      {/* Written + Voice Tribute Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Written Tribute */}
        <form
          onSubmit={handlePublishWritten}
          className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4"
        >
          <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">
            {t.profile.writeTributeTitle}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="tr-name" className="block text-xs font-semibold text-slate-600 mb-1">
                {t.profile.yourName} *
              </label>
              <input
                id="tr-name"
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
              />
            </div>
            <div>
              <label htmlFor="tr-loc" className="block text-xs font-semibold text-slate-600 mb-1">
                {t.profile.yourLocation}
              </label>
              <input
                id="tr-loc"
                type="text"
                value={authorLocation}
                onChange={(e) => setAuthorLocation(e.target.value)}
                placeholder="Kottayam / Dubai / UK"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tr-rel" className="block text-xs font-semibold text-slate-600 mb-1">
              {t.profile.relationshipLabel}
            </label>
            <input
              id="tr-rel"
              type="text"
              value={tributeRel}
              onChange={(e) => setTributeRel(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
            />
          </div>

          <div>
            <label htmlFor="tr-msg" className="block text-xs font-semibold text-slate-600 mb-1">
              {t.profile.yourMessage} *
            </label>
            <textarea
              id="tr-msg"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
            />
          </div>

          <div className="p-3 rounded-lg bg-[#FAF9F6] border border-slate-200/80 space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <ImagePlus className="w-4 h-4 text-[#B0893E]" />
              <span>Attach Memorial Photo or Short Condolence Video (Optional)</span>
            </label>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleTributeMediaUpload}
              className="block w-full text-xs text-slate-600 file:mr-3 file:py-1 file:px-2.5 file:rounded-md file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white"
            />
            {mediaUploadPct !== null && (
              <p className="text-[11px] font-semibold text-[#8E6D2F]">
                Uploading media: {mediaUploadPct}%
              </p>
            )}
            {mediaUploadError && <p className="text-[11px] text-red-700">{mediaUploadError}</p>}
            {tributeMediaUrl && (
              <div className="pt-1">
                {tributeMediaType === 'video' ? (
                  <video controls src={tributeMediaUrl} className="max-h-36 rounded-lg border border-slate-200" />
                ) : (
                  <img src={tributeMediaUrl} alt="Tribute attachment" className="max-h-32 rounded-lg border border-slate-200" />
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={mediaUploadPct !== null}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{t.profile.postTribute}</span>
          </button>
        </form>

        {/* Browser Voice-Note Tribute Recorder */}
        <form
          onSubmit={handlePublishVoice}
          className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-[#1E293B]">
              {t.profile.voiceTributeTitle}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Elderly relatives or NRI family members who prefer speaking in Malayalam, English, or Hindi can leave a quiet spoken tribute directly from their browser.
            </p>

            <div className="p-4 rounded-lg bg-[#FAF9F6] border border-slate-200/80 space-y-3">
              {!isRecording && !audioDataUrl && (
                <button
                  type="button"
                  onClick={startVoiceRecording}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#1E293B] bg-white border border-slate-300 hover:border-[#B0893E] rounded-lg transition-colors cursor-pointer"
                >
                  <Mic className="w-4 h-4 text-[#B0893E]" />
                  <span>{t.profile.startRecording}</span>
                </button>
              )}

              {isRecording && (
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-medium text-[#1E293B] tabular-nums">
                    {t.profile.recordingInProgress}{' '}
                    <span className="font-semibold text-[#B0893E]">
                      00:{String(recordSeconds).padStart(2, '0')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E293B] rounded-lg cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>{t.profile.stopRecording}</span>
                  </button>
                </div>
              )}

              {audioDataUrl && !isRecording && (
                <div className="space-y-2.5">
                  <audio controls src={audioDataUrl} className="w-full h-10" />
                  <button
                    type="button"
                    onClick={() => {
                      setAudioDataUrl(null);
                      setRecordSeconds(0);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#1E293B] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.profile.discardRecording}</span>
                  </button>
                </div>
              )}

              {audioError && <p className="text-xs text-red-700">{audioError}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="voice-name" className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.profile.yourName} *
                </label>
                <input
                  id="voice-name"
                  type="text"
                  required
                  value={voiceAuthor}
                  onChange={(e) => setVoiceAuthor(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
                />
              </div>
              <div>
                <label htmlFor="voice-loc" className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.profile.yourLocation}
                </label>
                <input
                  id="voice-loc"
                  type="text"
                  value={voiceLocation}
                  onChange={(e) => setVoiceLocation(e.target.value)}
                  placeholder="Changanassery / London"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-slate-200 rounded-lg focus:bg-white focus:border-[#B0893E]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!audioDataUrl || !voiceAuthor.trim() || voiceUploading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B0893E] hover:bg-[#8E6D2F] rounded-lg transition-colors cursor-pointer disabled:opacity-45"
          >
            <Volume2 className="w-4 h-4" />
            <span>{voiceUploading ? 'Uploading Audio...' : t.profile.saveVoiceTribute}</span>
          </button>
        </form>
      </div>

      {/* Memorial Tribute Wall */}
      <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E293B]">
            {t.profile.tributeWallTitle}
          </h3>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {visibleTributes.length} entries
          </span>
        </div>

        {visibleTributes.length === 0 ? (
          <p className="py-8 text-sm text-slate-500 text-center">
            Be the first to offer a written condolence or voice tribute for the family.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {visibleTributes.map((tr) => (
              <article key={tr.id} className="py-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-2 text-sm">
                    <span className="font-semibold text-[#1E293B]">{tr.authorName}</span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="text-slate-600">{tr.authorLocation}</span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="text-xs text-[#8E6D2F] font-medium">{tr.relationship}</span>
                  </div>
                  <time className="text-xs text-slate-400 tabular-nums">
                    {new Date(tr.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </time>
                </div>

                {tr.type === 'green_memorial' && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                    <Leaf className="w-3.5 h-3.5" />
                    <span>
                      {tr.greenMemorialType === 'tree' ? 'Memorial Sapling Dedicated' : 'Annadanam Meal Sponsored'}
                      {tr.certificateId ? ` · Cert. ${tr.certificateId}` : ''}
                    </span>
                  </div>
                )}

                <p className="text-sm text-slate-700 leading-relaxed">{tr.message}</p>

                {tr.type === 'audio' && tr.audioDataUrl && (
                  <div className="pt-1 max-w-md">
                    <audio controls src={tr.audioDataUrl} className="w-full h-10" />
                  </div>
                )}

                {tr.mediaUrl && tr.type !== 'audio' && (
                  <div className="pt-2 max-w-md">
                    {tr.mediaType === 'video' ? (
                      <video controls src={tr.mediaUrl} className="w-full max-h-64 rounded-lg border border-slate-200" />
                    ) : (
                      <img src={tr.mediaUrl} alt={`Tribute by ${tr.authorName}`} className="max-h-64 rounded-lg border border-slate-200 object-cover" />
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
