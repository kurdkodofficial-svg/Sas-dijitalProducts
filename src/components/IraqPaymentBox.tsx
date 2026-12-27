import React, { useState } from 'react';
import {
  Wallet,
  CreditCard,
  Smartphone,
  Copy,
  Check,
  ShieldCheck,
  Send,
  FileCheck2,
} from 'lucide-react';
import { DigitalProduct, Language, LocalPaymentConfig } from '../types';

interface IraqPaymentBoxProps {
  product: DigitalProduct;
  language: Language;
  payment: LocalPaymentConfig;
}

type PaymentMethod = 'FIB' | 'FastPay' | 'QiCard';

const METHOD_META: Record<
  PaymentMethod,
  {
    nameKu: string;
    nameAr: string;
    nameEn: string;
    accentBorder: string;
    accentBg: string;
    accentText: string;
    dotColor: string;
    hintKu: string;
    hintAr: string;
    hintEn: string;
  }
> = {
  FIB: {
    nameKu: 'بانکی یەکەمی عێراقی (FIB)',
    nameAr: 'المصرف العراقي الأول (FIB)',
    nameEn: 'First Iraqi Bank (FIB)',
    accentBorder: 'border-emerald-500/60',
    accentBg: 'bg-emerald-500/15',
    accentText: 'text-emerald-300',
    dotColor: 'bg-emerald-400',
    hintKu: 'لەناو ئەپی FIB، بڕۆ بۆ Transfer ← Send to Phone Number و بڕی دیاریکراو بنێرە.',
    hintAr: 'من تطبيق FIB، افتح Transfer ← Send to Phone Number وأرسل المبلغ المحدد.',
    hintEn: 'Inside the FIB app, go to Transfer → Send to Phone Number and transfer the exact amount.',
  },
  FastPay: {
    nameKu: 'فاست پەی (FastPay)',
    nameAr: 'فاست باي (FastPay)',
    nameEn: 'FastPay Wallet',
    accentBorder: 'border-rose-500/60',
    accentBg: 'bg-rose-500/15',
    accentText: 'text-rose-300',
    dotColor: 'bg-rose-400',
    hintKu: 'لەناو ئەپی FastPay، بڕۆ بۆ Send Money و پارەکە بنێرە بۆ ئەم ژمارە مۆبایلە.',
    hintAr: 'من تطبيق FastPay، افتح Send Money وأرسل المبلغ إلى رقم الهاتف التالي.',
    hintEn: 'Inside FastPay, open Send Money and transfer to the recipient phone number below.',
  },
  QiCard: {
    nameKu: 'کی کارد / سوپەر کی (QiCard)',
    nameAr: 'كي كارد / سوبر كي (QiCard)',
    nameEn: 'QiCard / SuperQi',
    accentBorder: 'border-amber-500/60',
    accentBg: 'bg-amber-500/15',
    accentText: 'text-amber-300',
    dotColor: 'bg-amber-400',
    hintKu: 'لە ڕێگەی ئەپی Qi Services یان SuperQi بڕی دیاریکراو بنێرە بۆ ئەژماری بەستراو بەم ژمارەیە.',
    hintAr: 'عبر تطبيق Qi Services أو SuperQi أرسل المبلغ إلى الحساب المرتبط بهذا الرقم.',
    hintEn: 'Use Qi Services or SuperQi to transfer to the account linked to the phone number below.',
  },
};

export const IraqPaymentBox: React.FC<IraqPaymentBoxProps> = ({
  product,
  language,
  payment,
}) => {
  const isKu = language === 'ku';
  const isAr = language === 'ar';

  const methods: PaymentMethod[] =
    payment.methods.length > 0 ? payment.methods : ['FIB', 'FastPay', 'QiCard'];

  const [activeMethod, setActiveMethod] = useState<PaymentMethod>(methods[0]);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [contactInfo, setContactInfo] = useState('');

  const meta = METHOD_META[activeMethod];
  const productTitle = isAr
    ? product.titleAr || product.titleKu || product.titleEn
    : isKu
    ? product.titleKu || product.titleEn
    : product.titleEn || product.titleKu;

  const formattedIQD = payment.priceIQD.toLocaleString('en-US');

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(payment.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const receiptText = isKu
    ? `داواکاری پشتڕاستکردنەوەی پارەدان - Shaduman-DijitalProducts\nبەرهەم: ${productTitle}\nبڕی پارە: $${product.price.toFixed(2)} (${formattedIQD} IQD)\nڕێگای پارەدان: ${meta.nameKu}\nبۆ ژمارە: ${payment.phone}\nناوی نێرەر: ${customerName || '-'}\nژمارەی مامەڵە (Reference ID): ${referenceId || '-'}\nئیمەیڵ / واتساپ / تلگرام بۆ ناردنی فایل: ${contactInfo || '-'}`
    : isAr
    ? `طلب تأكيد الدفع - Shaduman-DijitalProducts\nالمنتج: ${productTitle}\nالمبلغ: $${product.price.toFixed(2)} (${formattedIQD} IQD)\nطريقة الدفع: ${meta.nameAr}\nإلى الرقم: ${payment.phone}\nاسم المرسل: ${customerName || '-'}\nرقم العملية (Reference ID): ${referenceId || '-'}\nالتواصل لإرسال الملف: ${contactInfo || '-'}`
    : `Payment Confirmation Request - Shaduman-DijitalProducts\nProduct: ${productTitle}\nAmount: $${product.price.toFixed(2)} (${formattedIQD} IQD)\nMethod: ${meta.nameEn}\nRecipient: ${payment.phone}\nSender Name: ${customerName || '-'}\nTransaction Ref ID: ${referenceId || '-'}\nDelivery Contact: ${contactInfo || '-'}`;

  const handleCopyReceipt = () => {
    navigator.clipboard.writeText(receiptText);
    setCopiedReceipt(true);
    setTimeout(() => setCopiedReceipt(false), 2500);
  };

  const whatsappDigits = (payment.whatsappPhone || payment.phone).replace(/[^\d]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(receiptText)}`;

  return (
    <div
      id="iraq-payment-section"
      className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/30 border border-emerald-500/35 space-y-5"
    >
      {/* Header & Price */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-white">
              {isKu
                ? 'کڕین و پارەدانی ناوخۆیی (FIB • FastPay • کی کارد)'
                : isAr
                ? 'الشراء والدفع المحلي (FIB • FastPay • كي كارد)'
                : 'Local Iraq Payment (FIB • FastPay • QiCard)'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isKu
                ? 'بە ئاسانی لە کوردستان و عێراقەوە پارەکە بنێرە و دوای پشتڕاستکردنەوە، بەرنامەی .exe وەربگرە.'
                : isAr
                ? 'حوّل المبلغ بسهولة من كوردستان والعراق وستصلك النسخة التنفيذية (.exe) بعد تأكيد التحويل.'
                : 'Transfer easily from Kurdistan & Iraq. The compiled .exe is delivered after manual confirmation.'}
            </p>
          </div>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-slate-950 border border-emerald-500/40 text-center shrink-0 self-start sm:self-auto">
          <div className="text-lg font-black text-emerald-400 font-mono" dir="ltr">
            ${product.price.toFixed(2)}
          </div>
          <div className="text-xs font-bold text-slate-200 font-mono" dir="ltr">
            {formattedIQD} IQD
          </div>
        </div>
      </div>

      {/* Method Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {methods.map((method) => {
          const item = METHOD_META[method];
          const isActive = activeMethod === method;
          const label = isKu ? item.nameKu : isAr ? item.nameAr : item.nameEn;

          return (
            <button
              key={method}
              type="button"
              onClick={() => setActiveMethod(method)}
              className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? `${item.accentBg} ${item.accentBorder} ${item.accentText} shadow-md`
                  : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {method === 'FIB' && <Smartphone className="w-4 h-4 shrink-0" />}
              {method === 'FastPay' && <Wallet className="w-4 h-4 shrink-0" />}
              {method === 'QiCard' && <CreditCard className="w-4 h-4 shrink-0" />}
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Method Recipient Card */}
      <div className={`p-4 rounded-xl bg-slate-950/90 border ${meta.accentBorder} space-y-3`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <span className={`w-2 h-2 rounded-full ${meta.dotColor}`} />
              <span>
                {isKu ? 'ژمارەی ئەژماری وەرگر:' : isAr ? 'رقم الحساب المستلم:' : 'Recipient Account Phone:'}
              </span>
            </div>
            <div
              className="text-xl sm:text-2xl font-black text-white font-mono tracking-wide select-all"
              dir="ltr"
            >
              {payment.phone}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyPhone}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            {copiedPhone ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">
                  {isKu ? 'کۆپیکرا!' : isAr ? 'تم النسخ!' : 'Copied!'}
                </span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>{isKu ? 'کۆپیکردنی ژمارە' : isAr ? 'نسخ الرقم' : 'Copy Number'}</span>
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed border-t border-slate-800/80 pt-2.5">
          {isKu ? meta.hintKu : isAr ? meta.hintAr : meta.hintEn}
        </p>
      </div>

      {/* Confirmation Receipt Builder */}
      <div className="space-y-3 p-4 rounded-xl bg-slate-950/60 border border-slate-800/90">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <FileCheck2 className="w-4 h-4 text-cyan-400" />
          <span>
            {isKu
              ? 'دوای ناردنی پارە، ئەم زانیارییانە پڕبکەرەوە بۆ وەرگرتنی ئەپەکە:'
              : isAr
              ? 'بعد التحويل، أدخل بيانات الإيصال لتأكيد الطلب واستلام التطبيق:'
              : 'After transferring, prepare your receipt message to receive your download:'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder={isKu ? 'ناوی نێرەر' : isAr ? 'اسم المرسل' : 'Sender Name'}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <input
            type="text"
            value={referenceId}
            onChange={(e) => setReferenceId(e.target.value)}
            placeholder={isKu ? 'ژمارەی مامەڵە (Ref ID)' : isAr ? 'رقم العملية (Ref ID)' : 'Reference / Tx ID'}
            dir="ltr"
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <input
            type="text"
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            placeholder={isKu ? 'ئیمەیڵ / واتساپ / تلگرام' : isAr ? 'إيميل / واتساب / تيليجرام' : 'Email / WhatsApp / Telegram'}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all"
          >
            <Send className="w-4 h-4" />
            <span>
              {isKu
                ? 'ناردنی پسوولە بە واتساپ'
                : isAr
                ? 'إرسال تأكيد الدفع عبر واتساب'
                : 'Send Receipt via WhatsApp'}
            </span>
          </a>

          <button
            type="button"
            onClick={handleCopyReceipt}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            {copiedReceipt ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">
                  {isKu ? 'دەقی پسوولە کۆپیکرا' : isAr ? 'تم نسخ الإيصال' : 'Receipt Copied'}
                </span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>{isKu ? 'کۆپیکردنی دەقی پسوولە' : isAr ? 'نسخ نص الإيصال' : 'Copy Receipt Text'}</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-start gap-2 text-[11px] text-slate-400 pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            {isKu
              ? 'پشتڕاستکردنەوەی پارەدان بە دەستی ئەنجام دەدرێت. دوای بینینی حەواڵەکە، بەستەری داگرتنی فایلی .exeـی پارێزراو دەنێردرێت.'
              : isAr
              ? 'يتم التحقق من التحويل يدوياً، وبعد التأكد يتم إرسال رابط تحميل ملف .exe الآمن مباشرة.'
              : 'Payments are verified manually. Once confirmed, the secure compiled .exe download link is sent to your contact.'}
          </span>
        </div>
      </div>
    </div>
  );
};
