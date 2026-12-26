import React, { useMemo, useState } from 'react';
import {
  Download,
  FileCode2,
  FolderGit2,
  Layers,
  Loader2,
  Search,
  Shield,
  Database,
} from 'lucide-react';
import {
  buildGitHubRepositoryFiles,
  downloadGitHubRepoZip,
  RepoFile,
} from '../utils/githubRepoBuilder';
import {
  REPAIR_SCRIPTS_54,
  SCRIPT_STAGE_LABELS,
  ScriptStage,
} from '../data/repairScripts54';
import {
  buildMatrixCatalog,
  MATRIX_CATEGORY_LABELS,
  MATRIX_FAMILIES,
  MatrixCategory,
  MatrixFamilyId,
  TOTAL_MATRIX_SCRIPTS,
} from '../data/scriptMatrix1000';
import { TOTAL_EXTRA_SCRIPTS } from '../data/usbFlashMatrix5000';
import { CodeBlock } from './CodeBlock';

const LOGO_URL = '/assets/aistudio/IMG-20261225-WA0036_a47cbc6c.jpg';

const STAGE_KEYS: Array<'all' | ScriptStage> = [
  'all',
  'diag',
  'partition',
  'rewrite',
  'hardware',
  'stabilize',
  'qc',
];

export const GitHubBundleView: React.FC = () => {
  const repoFiles = useMemo(() => buildGitHubRepositoryFiles(), []);
  const [tab, setTab] = useState<'files' | 'matrix' | 'scripts'>('matrix');
  const [selectedPath, setSelectedPath] = useState<string>(repoFiles[0].path);
  const [fileSearch, setFileSearch] = useState('');
  const [scriptStage, setScriptStage] = useState<'all' | ScriptStage>('all');
  const [scriptSearch, setScriptSearch] = useState('');
  const [matrixFamily, setMatrixFamily] = useState<MatrixFamilyId | 'all'>('chinese_econ');
  const [matrixCat, setMatrixCat] = useState<MatrixCategory | 'all'>('all');
  const [matrixSearch, setMatrixSearch] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const filteredFiles = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    if (!q) return repoFiles;
    return repoFiles.filter(
      (f) => f.path.toLowerCase().includes(q) || f.description.toLowerCase().includes(q),
    );
  }, [repoFiles, fileSearch]);

  const activeFile: RepoFile | null =
    filteredFiles.find((f) => f.path === selectedPath) || filteredFiles[0] || null;

  const filteredScripts = useMemo(() => {
    const q = scriptSearch.trim().toLowerCase();
    return REPAIR_SCRIPTS_54.filter((s) => {
      if (scriptStage !== 'all' && s.stage !== scriptStage) return false;
      if (!q) return true;
      return (
        s.filename.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.whenTriggered.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q)
      );
    });
  }, [scriptStage, scriptSearch]);

  const matrixItems = useMemo(() => {
    const list = buildMatrixCatalog(matrixFamily, matrixCat);
    const q = matrixSearch.trim().toLowerCase();
    if (!q) return list.slice(0, 40);
    return list
      .filter(
        (m) =>
          m.filename.toLowerCase().includes(q) ||
          m.title.toLowerCase().includes(q) ||
          m.content.toLowerCase().includes(q),
      )
      .slice(0, 40);
  }, [matrixFamily, matrixCat, matrixSearch]);

  const totalMatchesCount = useMemo(() => {
    const list = buildMatrixCatalog(matrixFamily, matrixCat);
    const q = matrixSearch.trim().toLowerCase();
    if (!q) return list.length;
    return list.filter(
      (m) =>
        m.filename.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.content.toLowerCase().includes(q),
    ).length;
  }, [matrixFamily, matrixCat, matrixSearch]);

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadGitHubRepoZip();
    } finally {
      window.setTimeout(() => setDownloading(false), 600);
    }
  };

  const downloadSingleFile = (filename: string, content: string) => {
    const cleanName = filename.split('/').pop() || filename;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = cleanName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const totalScriptsAll = REPAIR_SCRIPTS_54.length + TOTAL_MATRIX_SCRIPTS + TOTAL_EXTRA_SCRIPTS;

  return (
    <div className="space-y-6 animate-genius-fade-up">
      {/* Hero */}
      <div className="rounded-xl border border-red-900/40 dark:border-red-900/50 bg-white dark:bg-[#121216] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-16 h-16 rounded-xl overflow-hidden border border-red-600/60 bg-[#09090B] shrink-0 flex items-center justify-center shadow-lg shadow-red-950/40">
            {!logoFailed ? (
              <img
                src={LOGO_URL}
                alt="شعار جينس v3"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Shield className="w-8 h-8 text-red-500" />
            )}
          </div>
          <div className="space-y-1.5 min-w-0">
            <div className="text-xs text-red-600 dark:text-red-400 font-medium">
              الإصدار 3.7 أسود × أحمر · شاشة كاملة 12 تبويباً · عربي/English · فلاشات USB · ON/Safe ROM & .bin · شجرة التعلّم · 13,054 سكربت
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              مشروع GitHub v3.7 ({totalScriptsAll.toLocaleString('en-US')} سكربت + .exe + .deb)
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
              يضم <span className="tabular font-semibold text-red-500">{totalScriptsAll.toLocaleString('en-US')}</span> سكربتاً جاهزاً
              (80 عائلة × 100 + 50 عائلة جديدة × 100 + 54 أساسي): تطابق 100% بين <strong>Windows (.exe)</strong> و <strong>Linux (.deb)</strong> بشاشة كاملة،
              يشمل <strong>مختبر الفلاشات</strong>، <strong>سحب .bin و Full ROM (ON→Safe)</strong>، <strong>إعادة الكتابة الكاملة وإزالة 4GB</strong>،
              <strong>شجرة التعلّم التفاعلية</strong>، و<strong>قاعدة التحليل بالخلفية</strong>.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloading}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer animate-genius-glow"
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>{downloading ? `جاري تجميع ${totalScriptsAll} سكربت...` : 'تحميل ZIP كامل (v3.7)'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#101620] rounded-lg border border-slate-200 dark:border-[#1E293B] w-fit">
        <button
          type="button"
          onClick={() => setTab('matrix')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'matrix'
              ? 'bg-white dark:bg-[#0A0E14] text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>مصفوفة {TOTAL_MATRIX_SCRIPTS} سكربت لكل هارد</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('scripts')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'scripts'
              ? 'bg-white dark:bg-[#0A0E14] text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>السكربتات الأساسية (54)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('files')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'files'
              ? 'bg-white dark:bg-[#0A0E14] text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <FolderGit2 className="w-3.5 h-3.5" />
          <span>ملفات الكود و CI ({repoFiles.length})</span>
        </button>
      </div>

      {/* MATRIX TAB: 1,080 Vendor/Media Scripts */}
      {tab === 'matrix' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={matrixFamily}
              onChange={(e) => setMatrixFamily(e.target.value as MatrixFamilyId | 'all')}
              className="rounded-lg border border-slate-300 dark:border-[#30363D] bg-white dark:bg-[#101620] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="all">كل الماركات والأنواع ({MATRIX_FAMILIES.length} عائلة)</option>
              {MATRIX_FAMILIES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label} (100 سكربت)
                </option>
              ))}
            </select>

            <select
              value={matrixCat}
              onChange={(e) => setMatrixCat(e.target.value as MatrixCategory | 'all')}
              className="rounded-lg border border-slate-300 dark:border-[#30363D] bg-white dark:bg-[#101620] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="all">كل التخصصات (تشخيص، PASS، 4TB، استرجاع...)</option>
              {(Object.keys(MATRIX_CATEGORY_LABELS) as MatrixCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {MATRIX_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={matrixSearch}
                onChange={(e) => setMatrixSearch(e.target.value)}
                placeholder="ابحث (مثال: pass، 4tb، ddrescue، genius)..."
                className="w-full pr-9 pl-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#30363D] bg-white dark:bg-[#101620]"
              />
            </div>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 tabular">
            النتائج المطابقة: <strong>{totalMatchesCount}</strong> من أصل {TOTAL_MATRIX_SCRIPTS} سكربت (يعرض أول {matrixItems.length} للسرعة — والكل يُحمّل بالكامل داخل ملف ZIP).
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {matrixItems.map((m) => (
              <article
                key={m.relPath}
                className="rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular">
                    #{m.index} · {m.familyLabel} · {m.os === 'windows' ? 'Windows' : 'Linux'}
                  </span>
                  <span>{MATRIX_CATEGORY_LABELS[m.category]}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {m.title}
                </h3>
                <CodeBlock
                  code={m.content}
                  title={m.filename}
                  language={m.os === 'windows' ? (m.filename.endsWith('.ps1') ? 'powershell' : 'cmd') : 'bash'}
                  maxHeightClass="max-h-40"
                  onDownload={() => downloadSingleFile(m.filename, m.content)}
                  downloadLabel="تحميل"
                />
              </article>
            ))}
          </div>
        </div>
      )}

      {/* CORE FILES TAB */}
      {tab === 'files' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <aside className="lg:col-span-4 rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] overflow-hidden">
            <div className="p-3 border-b border-slate-200 dark:border-[#1E293B]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={fileSearch}
                  onChange={(e) => setFileSearch(e.target.value)}
                  placeholder="بحث داخل ملفات الكود..."
                  className="w-full pr-8 pl-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14]"
                />
              </div>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-[#1E293B] max-h-[600px] overflow-y-auto">
              {filteredFiles.map((f) => {
                const active = activeFile?.path === f.path;
                return (
                  <button
                    key={f.path}
                    type="button"
                    onClick={() => setSelectedPath(f.path)}
                    className={`w-full text-right px-3.5 py-2.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-50/80 dark:bg-[#131D2E]'
                        : 'hover:bg-slate-50 dark:hover:bg-[#161F2E]'
                    }`}
                  >
                    <FileCode2
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active ? 'text-blue-500' : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="code-ltr text-xs font-medium truncate text-slate-800 dark:text-slate-200">
                        {f.path}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {f.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="lg:col-span-8 space-y-3">
            {activeFile && (
              <>
                <div className="rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] px-4 py-3">
                  <div className="code-ltr text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {activeFile.path}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {activeFile.description}
                  </p>
                </div>
                <CodeBlock
                  code={activeFile.content}
                  title={activeFile.path}
                  language={activeFile.language}
                  maxHeightClass="max-h-[560px]"
                  onDownload={() => downloadSingleFile(activeFile.path, activeFile.content)}
                  downloadLabel="تحميل الملف"
                />
              </>
            )}
          </section>
        </div>
      )}

      {/* 54 CORE SCRIPTS TAB */}
      {tab === 'scripts' && (
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-[#101620] rounded-lg border border-slate-200 dark:border-[#1E293B]">
              {STAGE_KEYS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setScriptStage(st)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    scriptStage === st
                      ? 'bg-white dark:bg-[#0A0E14] text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {st === 'all' ? 'الكل (54)' : SCRIPT_STAGE_LABELS[st]}
                </button>
              ))}
            </div>
            <div className="relative w-full lg:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={scriptSearch}
                onChange={(e) => setScriptSearch(e.target.value)}
                placeholder="بحث..."
                className="w-full pr-8 pl-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-[#30363D] bg-white dark:bg-[#101620]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filteredScripts.map((script) => (
              <article
                key={script.id}
                className="rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] p-4 space-y-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular">
                      {script.id} · {script.os === 'windows' ? 'Windows' : 'Linux'}
                    </span>
                    <span>{SCRIPT_STAGE_LABELS[script.stage]}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {script.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {script.whenTriggered}
                  </p>
                </div>
                <CodeBlock
                  code={script.content}
                  title={script.filename}
                  language={script.os === 'windows' ? (script.filename.endsWith('.ps1') ? 'powershell' : 'cmd') : 'bash'}
                  maxHeightClass="max-h-44"
                  onDownload={() => downloadSingleFile(script.filename, script.content + '\n')}
                  downloadLabel="تحميل"
                />
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
