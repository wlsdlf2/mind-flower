import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Mail,
  Check,
  Plus,
  Trash2,
  Edit3,
  Info,
  ChevronRight,
  PlusCircle,
  Flower2,
  Loader2,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface LocalLetter {
  id: string;
  recipient: string;
  message: string;
}

interface PhotoItem {
  file?: File;       // only for newly added photos
  url: string;       // preview URL (object URL for new, Supabase URL for existing)
  memoryId?: string; // Supabase memory.id for existing photos
}

const STEPS = [
  { id: 1, label: '사진 업로드', icon: Camera },
  { id: 2, label: '편지 작성', icon: Edit3 },
  { id: 3, label: '미리보기', icon: Check },
];

export default function CreateGift() {
  const navigate = useNavigate();
  const { id: editGiftId } = useParams<{ id: string }>();
  const isEditMode = Boolean(editGiftId);

  const [currentStep, setCurrentStep] = useState(1);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [letters, setLetters] = useState<LocalLetter[]>([]);
  const [activeLetterId, setActiveLetterId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deletedMemoryIds, setDeletedMemoryIds] = useState<string[]>([]);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      photos.forEach(p => {
        if (p.file) URL.revokeObjectURL(p.url);
      });
    };
  }, []);

  // Load existing gift data for edit mode
  useEffect(() => {
    if (!isEditMode || !editGiftId || !supabase) return;

    setLoadingEdit(true);
    const load = async () => {
      try {
        const [memoriesRes, lettersRes] = await Promise.all([
          supabase!.from('memories').select('*').eq('gift_id', editGiftId).order('created_at'),
          supabase!.from('letters').select('*').eq('gift_id', editGiftId).order('created_at'),
        ]);

        if (memoriesRes.data) {
          setPhotos(memoriesRes.data.map(m => ({
            url: m.image_url,
            memoryId: m.id,
          })));
        }

        if (lettersRes.data && lettersRes.data.length > 0) {
          const loaded = lettersRes.data.map(l => ({
            id: l.id,
            recipient: l.recipient,
            message: l.message,
          }));
          setLetters(loaded);
          setActiveLetterId(loaded[0].id);
        }
      } catch (err) {
        console.error('편집 데이터 로드 오류:', err);
      } finally {
        setLoadingEdit(false);
      }
    };

    load();
  }, [editGiftId, isEditMode]);

  const handlePhotoAdd = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const remaining = 4 - photos.length;
    const toAdd = files.slice(0, remaining);
    const newPhotos = toAdd.map((file: File) => ({ file, url: URL.createObjectURL(file as Blob) }));
    setPhotos(prev => [...prev, ...newPhotos]);
    e.target.value = '';
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => {
      const photo = prev[index];
      if (photo.file) URL.revokeObjectURL(photo.url);
      if (photo.memoryId) {
        setDeletedMemoryIds(ids => [...ids, photo.memoryId!]);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const addLetter = () => {
    if (letters.length >= 5) return;
    const newLetter: LocalLetter = {
      id: Date.now().toString(),
      recipient: '',
      message: '',
    };
    setLetters(prev => [...prev, newLetter]);
    setActiveLetterId(newLetter.id);
  };

  const updateLetter = (id: string, field: keyof Omit<LocalLetter, 'id'>, value: string) => {
    setLetters(prev => prev.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  const deleteLetter = (id: string) => {
    setLetters(prev => {
      const remaining = prev.filter(l => l.id !== id);
      if (activeLetterId === id) {
        setActiveLetterId(remaining.length > 0 ? remaining[0].id : null);
      }
      return remaining;
    });
  };

  const activeLetter = letters.find(l => l.id === activeLetterId) ?? null;

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    if (!supabase) {
      setSaveError('.env에 Supabase 설정이 필요합니다.');
      return;
    }
    setSaving(true);
    setSaveError(null);

    try {
      const title = letters[0]?.recipient || '소중한 분께';
      const short_message = letters[0]?.message.slice(0, 50) || '';

      let giftId: string;

      if (isEditMode && editGiftId) {
        // Update existing gift
        const { error: updateError } = await supabase
          .from('gifts')
          .update({ title, short_message })
          .eq('id', editGiftId);
        if (updateError) throw updateError;
        giftId = editGiftId;

        // Delete removed memories from storage and DB
        for (const memoryId of deletedMemoryIds) {
          const { data: memory } = await supabase
            .from('memories')
            .select('image_url')
            .eq('id', memoryId)
            .single();

          if (memory?.image_url) {
            const bucketPath = memory.image_url.split('/storage/v1/object/public/gift-photos/')[1];
            if (bucketPath) {
              await supabase.storage.from('gift-photos').remove([bucketPath]);
            }
          }
          await supabase.from('memories').delete().eq('id', memoryId);
        }

        // Delete all existing letters and re-insert
        await supabase.from('letters').delete().eq('gift_id', giftId);
      } else {
        // Create new gift
        const { data: gift, error: giftError } = await supabase
          .from('gifts')
          .insert({ title, short_message, status: 'completed', cover_image: '' })
          .select()
          .single();
        if (giftError) throw giftError;
        giftId = gift.id;
      }

      // Upload only newly added photos
      const newPhotos = photos.filter(p => p.file);
      if (newPhotos.length > 0) {
        const uploadedUrls: string[] = [];

        for (const photo of newPhotos) {
          const ext = photo.file!.name.split('.').pop();
          const filename = `${giftId}/${Date.now()}.${ext}`;
          const { error: uploadError } = await supabase.storage
            .from('gift-photos')
            .upload(filename, photo.file!);
          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('gift-photos')
            .getPublicUrl(filename);
          uploadedUrls.push(publicUrl);
        }

        const { error: memoriesError } = await supabase
          .from('memories')
          .insert(uploadedUrls.map(url => ({ gift_id: giftId, image_url: url, caption: '' })));
        if (memoriesError) throw memoriesError;
      }

      if (letters.length > 0) {
        const { error: lettersError } = await supabase
          .from('letters')
          .insert(letters.map(l => ({ gift_id: giftId, recipient: l.recipient, message: l.message })));
        if (lettersError) throw lettersError;
      }

      navigate(`/gift/${giftId}`);
    } catch (err: unknown) {
      console.error('저장 오류:', err);
      const msg = err instanceof Error
        ? err.message
        : (err as { message?: string })?.message ?? JSON.stringify(err);
      setSaveError(`오류: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  if (loadingEdit) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-on-surface-variant">
        <Loader2 size={40} className="animate-spin text-primary" />
        <p className="font-bold text-sm tracking-widest uppercase">선물 정보를 불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Page Title for Edit Mode */}
      {isEditMode && (
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 bg-primary/10 text-primary px-5 py-2 rounded-full font-bold text-sm border border-primary/20">
            <Edit3 size={16} />
            선물 수정 중
          </span>
        </div>
      )}

      {/* Progress Indicator */}
      <div className="flex justify-center items-center gap-4 md:gap-16 mb-20 overflow-x-auto py-4 hide-scrollbar">
        {STEPS.map((step, idx) => (
          <div key={step.id} className="flex items-center gap-4">
            <div className={`flex items-center gap-3 ${currentStep >= step.id ? 'text-primary' : 'text-on-surface-variant opacity-40'}`}>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                currentStep >= step.id ? 'bg-primary text-on-primary shadow-lg ring-4 ring-primary-fixed' : 'bg-surface-container-highest'
              }`}>
                <step.icon size={24} />
              </div>
              <span className="font-bold text-sm tracking-widest uppercase hidden sm:block">
                {step.id}단계: {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`h-px w-8 md:w-16 transition-colors duration-500 ${currentStep > step.id ? 'bg-primary' : 'bg-outline-variant'}`} />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column */}
        <div className="lg:col-span-6 flex flex-col gap-12">
          {/* Photo Upload */}
          <section className="bg-white rounded-[2.5rem] p-8 md:p-12 kawaii-shadow border border-outline-variant/10">
            <div className="mb-10">
              <h2 className="font-display text-3xl font-extrabold text-primary mb-2">추억을 담아보세요</h2>
              <p className="text-on-surface-variant text-lg">부모님과 함께한 소중한 순간이 담긴 사진을 최대 4장까지 선택할 수 있습니다.</p>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-10">
              {photos.map((photo, i) => (
                <div key={i} className="aspect-square rounded-3xl overflow-hidden relative group kawaii-shadow border border-outline-variant/20">
                  <img src={photo.url} className="w-full h-full object-cover" alt={`Memory ${i+1}`} />
                  <button
                    onClick={() => removePhoto(i)}
                    className="absolute top-4 right-4 bg-on-surface/50 text-white p-2 rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all hover:bg-error/80"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}

              {photos.length < 4 && (
                <button
                  onClick={handlePhotoAdd}
                  className="aspect-square bg-surface-container-low rounded-3xl border-4 border-dashed border-outline-variant flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-surface-container hover:border-primary transition-all group"
                >
                  <div className="bg-white p-4 rounded-full text-primary group-hover:scale-110 transition-transform shadow-sm">
                    <Plus size={32} />
                  </div>
                  <span className="font-bold text-sm text-on-surface-variant group-hover:text-primary tracking-widest uppercase">사진 추가</span>
                </button>
              )}

              {Array.from({ length: Math.max(0, 4 - photos.length - (photos.length < 4 ? 1 : 0)) }).map((_, i) => (
                <div key={i} className="aspect-square bg-surface-container-low/50 rounded-3xl border-4 border-dashed border-outline-variant/30 flex items-center justify-center">
                  <Camera size={32} className="text-outline-variant/50" />
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 text-on-surface-variant bg-surface-container-high/30 p-5 rounded-2xl border border-outline-variant/10">
              <Info size={18} className="mt-1 flex-shrink-0" />
              <p className="text-sm leading-relaxed">고품질 JPG 또는 PNG 파일(최대 5MB) 사용을 권장합니다. 사진은 나중에 바구니 곳곳에 배치됩니다.</p>
            </div>
          </section>

          {/* Letter List */}
          <section className="bg-white rounded-[2.5rem] p-8 md:p-12 kawaii-shadow border border-outline-variant/10">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-2xl font-extrabold text-primary">작성 중인 편지들</h2>
                <span className="bg-primary-fixed text-on-primary-fixed font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-widest">
                  {letters.length} / 5
                </span>
              </div>
              <button
                onClick={addLetter}
                disabled={letters.length >= 5}
                className="flex items-center gap-2 text-primary font-bold hover:underline group disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <PlusCircle size={20} className="group-hover:rotate-90 transition-transform" />
                <span>편지 추가</span>
              </button>
            </div>

            {letters.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-on-surface-variant">
                <Mail size={40} className="mb-4 opacity-30" />
                <p className="font-bold text-sm">아직 작성된 편지가 없어요</p>
                <p className="text-xs mt-1 opacity-70">위의 '편지 추가' 버튼으로 첫 편지를 써보세요.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[320px] overflow-y-auto pr-4 custom-scrollbar">
                {letters.map((letter) => {
                  const isActive = letter.id === activeLetterId;
                  return (
                    <div
                      key={letter.id}
                      onClick={() => setActiveLetterId(letter.id)}
                      className={`group p-5 rounded-3xl flex justify-between items-center cursor-pointer transition-all border-2 ${
                        isActive
                        ? 'bg-primary/5 border-primary shadow-sm'
                        : 'bg-surface-container-low border-transparent hover:bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center gap-5 min-w-0">
                        <div className={`w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center ${
                          isActive ? 'bg-primary text-on-primary' : 'bg-surface-container-highest text-on-surface-variant'
                        }`}>
                          <Mail size={20} className={isActive ? '' : 'opacity-50'} />
                        </div>
                        <div className="flex flex-col gap-1 min-w-0">
                          <p className="font-bold text-on-surface truncate">
                            {letter.recipient || '받는 분 미입력'}
                          </p>
                          <p className="text-xs text-on-surface-variant truncate">
                            {letter.message || '내용을 입력해주세요'}
                          </p>
                        </div>
                      </div>
                      {isActive ? (
                        <Edit3 size={18} className="text-primary flex-shrink-0" />
                      ) : (
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteLetter(letter.id); }}
                          className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-error transition-all flex-shrink-0"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Editor */}
        <div className="lg:col-span-6 sticky top-32">
          <section className="bg-white rounded-[2.5rem] p-8 md:p-12 kawaii-shadow border-4 border-primary-fixed relative overflow-hidden">
            {activeLetter === null ? (
              <div className="flex flex-col items-center justify-center py-20 text-center text-on-surface-variant">
                <Flower2 size={56} className="mb-6 text-primary/20" />
                <p className="font-display text-xl font-bold text-on-surface mb-2">편지를 추가해보세요</p>
                <p className="text-sm opacity-70 leading-relaxed">왼쪽의 '편지 추가' 버튼을 눌러<br />소중한 마음을 전해보세요.</p>
                <button
                  onClick={addLetter}
                  className="mt-8 flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-full font-bold text-sm hover:scale-105 active:scale-95 transition-transform kawaii-shadow"
                >
                  <PlusCircle size={18} />
                  첫 편지 쓰기
                </button>
              </div>
            ) : (
              <>
                <div className="mb-10">
                  <h2 className="font-display text-3xl font-extrabold text-primary mb-2">진심 어린 마음</h2>
                  <p className="text-on-surface-variant text-lg">
                    {letters.findIndex(l => l.id === activeLetterId) + 1}번째 편지 작성 중
                  </p>
                </div>

                <div className="space-y-8">
                  <div className="flex flex-col gap-3">
                    <label className="font-bold text-xs text-on-surface-variant uppercase tracking-widest px-2">받는 분 (예: 엄마에게)</label>
                    <input
                      className="w-full bg-surface-container-low border-none rounded-2xl py-4 px-6 focus:ring-4 focus:ring-primary/10 focus:bg-white transition-all text-on-surface font-medium placeholder:text-outline/50"
                      placeholder="예: 사랑하는 어머니께,"
                      value={activeLetter.recipient}
                      onChange={(e) => updateLetter(activeLetter.id, 'recipient', e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex justify-between items-center px-2">
                      <label className="font-bold text-xs text-on-surface-variant uppercase tracking-widest">전하고 싶은 말</label>
                      <span className="text-[10px] font-bold text-on-surface-variant">{activeLetter.message.length} / 500</span>
                    </div>
                    <textarea
                      className="w-full bg-surface-container-low border-none rounded-3xl py-6 px-6 focus:ring-4 focus:ring-primary/10 focus:bg-white transition-all text-on-surface font-medium placeholder:text-outline/50 min-h-[240px] resize-none leading-relaxed"
                      placeholder="평소 전하지 못했던 감사의 마음이나 소중한 기억을 적어보세요."
                      value={activeLetter.message}
                      maxLength={500}
                      onChange={(e) => updateLetter(activeLetter.id, 'message', e.target.value)}
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {['#감사합니다', '#사랑해요', '#보답할게요', '#건강하세요'].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => {
                          const newMessage = activeLetter.message
                            ? `${activeLetter.message} ${tag}`
                            : tag;
                          if (newMessage.length <= 500) {
                            updateLetter(activeLetter.id, 'message', newMessage);
                          }
                        }}
                        className="bg-surface-container-high px-4 py-2 rounded-full font-bold text-[10px] text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container transition-colors cursor-pointer uppercase tracking-tight"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-4 pt-4">
                    <button
                      onClick={handleNext}
                      disabled={saving}
                      className="w-full bg-primary text-on-primary py-5 rounded-full font-bold text-lg kawaii-shadow hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
                    >
                      {saving ? (
                        <>
                          <Loader2 size={24} className="animate-spin" />
                          저장 중...
                        </>
                      ) : (
                        <>
                          {currentStep === 3 ? (isEditMode ? '수정 완료' : '완성하기') : '다음으로 넘어가기'}
                          <ChevronRight size={24} />
                        </>
                      )}
                    </button>

                    {saveError && (
                      <p className="text-center text-sm text-error font-medium">{saveError}</p>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <button className="bg-secondary-container text-on-secondary-container py-4 rounded-full font-bold text-sm tracking-widest hover:opacity-90 transition-opacity">
                        임시 저장
                      </button>
                      <button
                        onClick={() => navigate(isEditMode && editGiftId ? `/gift/${editGiftId}` : '/')}
                        className="bg-surface-container-high text-on-surface-variant py-4 rounded-full font-bold text-sm tracking-widest hover:bg-surface-container-highest transition-colors"
                      >
                        {isEditMode ? '수정 취소' : '작성 취소'}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            <Flower2 size={120} className="absolute -bottom-8 -left-8 text-primary/5" />
          </section>
        </div>
      </div>
    </div>
  );
}
