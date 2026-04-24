'use client'
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, Loader, AlertCircle, Download } from 'lucide-react';

interface Paper {
  year: string;
  subject: string;
  link: string;
}

interface SemesterGroup {
  name: string;
  papers: Paper[];
}

interface ScrapedData {
  title: string;
  summary: string;
  semesterGroups: SemesterGroup[];
}

interface Programme {
  title: string;
  link: string;
}

export default function IGNOUProgrammeSearch() {

  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Programme | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scrapedData, setScrapedData] = useState<ScrapedData | null>(null);
  const [error, setError] = useState("");
  const [highlightIdx, setHighlightIdx] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ✅ Fetch JSON
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/programmes.json');
        const json = await res.json();
        setProgrammes(json.papers);
      } catch {
        setError("Failed to load programmes");
      }
    };

    fetchData();
  }, []);

  // ✅ Filter
  const filtered = query.length > 0
    ? programmes.filter(p =>
        p.title.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : [];

  // ✅ Select
  const handleSelect = (prog: Programme) => {
    setSelected(prog);
    setQuery(prog.title);
    setShowDropdown(false);
    setScrapedData(null);
    setError("");
    setHighlightIdx(-1);
  };

  // ✅ Search API
  const handleSearch = async () => {
    if (!selected) {
      setError("Please select a programme first.");
      return;
    }

    setLoading(true);
    setError("");
    setScrapedData(null);

    try {
      const response = await fetch("/api/prequetionpaper", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          programmeTitle: selected.title,
          programmeLink: selected.link
        })
      });

      const data = await response.json();

      if (data.success) {
        setScrapedData(data.data);
      } else {
        setError(data.error || "Failed to fetch data");
      }

    } catch (e) {
      console.error(e);
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown) return;

    if (e.key === "ArrowDown") {
      setHighlightIdx(i => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      setHighlightIdx(i => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && highlightIdx >= 0) {
      handleSelect(filtered[highlightIdx]);
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  // ✅ Outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 opacity-40 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
      </div>

      <div className="relative z-4 max-w-4xl mx-auto px-2 sm:px-6 lg:px-8 py-3 sm:py-16">
        {/* Header Section */}
        <div className="text-center mb-3 sm:mb-6">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-400/30 rounded-full px-4 py-2 mb-3">
            <span className="text-xs tracking-widest text-blue-300 uppercase font-medium">
              📚 IGNOU Portal
            </span>
          </div>

          <h1 className="text-1xl sm:text-4xl lg:text-5xl font-bold text-white mb-1 tracking-tight">
            Previous Year
            <span className="block bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent italic mt-2">
              Question Papers
            </span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg">
            Access past exam papers from {programmes.length}+ programmes
          </p>
        </div>

        {/* Search Section */}
        <div ref={dropdownRef} className="relative mb-8 sm:mb-12">
          <div className={`flex items-center gap-2 bg-slate-800/50 border rounded-2xl px-4 py-3 sm:py-4 transition-all duration-300 ${
            showDropdown || selected 
              ? 'border-blue-400/60 shadow-lg shadow-blue-500/20 ring-2 ring-blue-500/20' 
              : 'border-slate-700 hover:border-slate-600'
          }`}>
            <Search className="w-5 h-5 text-blue-400/60 flex-shrink-0" />

            <input
              ref={inputRef}
              type="text"
              placeholder="Search programme (e.g., MBA, BCA)..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(e.target.value.length > 0);
              }}
              onFocus={() => query.length > 0 && setShowDropdown(true)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent text-white placeholder-slate-500 outline-none text-sm sm:text-base"
            />

            {selected && (
              <button
                onClick={() => {
                  setSelected(null);
                  setQuery("");
                  setScrapedData(null);
                  setError("");
                }}
                className="text-slate-400 hover:text-white transition-colors text-lg"
              >
                ✕
              </button>
            )}
          </div>

          {/* Dropdown Menu */}
          {showDropdown && filtered.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800/95 backdrop-blur border border-slate-700 rounded-xl shadow-2xl z-50 max-h-80 overflow-y-auto">
              {filtered.map((prog, idx) => (
                <button
                  key={prog.title}
                  onClick={() => handleSelect(prog)}
                  className={`w-full text-left px-4 py-3 transition-colors text-sm sm:text-base ${
                    idx === highlightIdx
                      ? 'bg-blue-600/40 text-white'
                      : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                  } border-b border-slate-700 last:border-0`}
                >
                  <div className="font-medium">{prog.title}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search Button */}
        <button
          onClick={handleSearch}
          disabled={loading || !selected}
          className={`w-full py-1 sm:py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center gap-2 ${
            loading || !selected
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:shadow-lg hover:shadow-blue-500/40 active:scale-95'
          }`}
        >
          {loading && <Loader className="w-5 h-5 animate-spin" />}
          {loading ? 'Fetching Data...' : 'Get Question Papers'}
        </button>

        {/* Error Alert */}
        {error && (
          <div className="mt-6 bg-red-500/15 border border-red-500/40 rounded-xl p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-300 text-sm sm:text-base">{error}</p>
          </div>
        )}

        {/* Results Section */}
        {scrapedData && (
          <div className="mt-10 sm:mt-16 space-y-6 animate-in fade-in-50">
            {/* Programme Summary Card */}
            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/40 border border-slate-700 rounded-2xl p-6 sm:p-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                {scrapedData.title}
              </h2>
              <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                {scrapedData.summary}
              </p>
            </div>

            <div className="grid gap-6">
              {scrapedData.semesterGroups.length > 0 ? (
                scrapedData.semesterGroups.map((group, groupIdx) => (
                  <div
                    key={groupIdx}
                    className="bg-slate-800/50 border border-slate-700 rounded-3xl p-6 shadow-lg shadow-slate-950/20"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                      <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-blue-300 font-semibold">
                          {group.name}
                        </p>
                        <h3 className="mt-2 text-xl sm:text-2xl font-semibold text-white">
                          {group.papers.length} paper{group.papers.length === 1 ? "" : "s"}
                        </h3>
                      </div>
                      <span className="inline-flex items-center rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs text-blue-200">
                        {group.papers.length} available
                      </span>
                    </div>

                    <div className="space-y-3">
                      {group.papers.map((paper, idx) => (
                        <a
                          key={idx}
                          href={paper.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block rounded-3xl border border-slate-700 bg-slate-900/70 p-4 transition hover:border-blue-400/60 hover:bg-slate-900"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-white font-semibold text-sm sm:text-base truncate">
                                {paper.subject || "Question Paper"}
                              </p>
                              <p className="text-slate-400 text-xs sm:text-sm mt-1">
                                {paper.year ? `Year: ${paper.year}` : "Year information unavailable"}
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-2 text-blue-200 text-xs font-medium">
                              <Download className="w-4 h-4" />
                              Open Paper
                            </span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl border border-slate-700 bg-slate-900/70 p-8 text-center text-slate-400">
                  No semester-wise papers were found for this programme.
                </div>
              )}
            </div>

            <p className="text-center text-slate-400 text-xs sm:text-sm">
              Showing {scrapedData.semesterGroups.reduce((sum, group) => sum + group.papers.length, 0)} papers across {scrapedData.semesterGroups.length} groups.
            </p>
          </div>
        )}

        {/* Empty State */}
        {!scrapedData && !loading && !error && selected && (
          <div className="mt-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-500/10 border border-blue-400/30 mb-4">
              <Search className="w-8 h-8 text-blue-400" />
            </div>
            <p className="text-slate-400 text-sm">
              Click &quot;Get Question Papers&quot; to fetch available exam papers
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
