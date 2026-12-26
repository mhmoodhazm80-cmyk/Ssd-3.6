import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  title?: string;
  language?: string;
  maxHeightClass?: string;
  onDownload?: () => void;
  downloadLabel?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  title,
  language,
  maxHeightClass = 'max-h-[460px]',
  onDownload,
  downloadLabel = 'تحميل الملف',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-slate-900 dark:bg-[#0B0F14] overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-slate-800 dark:border-[#21262D] bg-slate-900/95 dark:bg-[#11161D]">
        <div className="flex items-center gap-2 text-xs text-slate-400 truncate min-w-0">
          {title && <span className="font-mono text-slate-200 truncate">{title}</span>}
          {title && language && <span aria-hidden="true">·</span>}
          {language && <span className="uppercase tracking-wider">{language}</span>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ</span>
              </>
            )}
          </button>
        </div>
      </div>
      <pre
        className={`code-ltr p-4 text-[12.5px] leading-relaxed text-slate-100 overflow-auto whitespace-pre ${maxHeightClass}`}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
};
