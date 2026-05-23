'use client';

import type { CSSProperties } from 'react';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    BookOpen,
    Briefcase,
    CheckCircle2,
    ChevronRight,
    Clock3,
    FileText,
    Gift,
    RefreshCw,
    Search,
    Sparkles,
    Star,
    Tag,
    Timer,
    Zap,
} from 'lucide-react';

interface DbMaterialItem {
    id: string;
    title: string;
    material_type: string;
    description: string | null;
    programme: string | null;
    course_code: string | null;
    price_paise: number;
    file_url: string;
    seller_name: string | null;
    thumbnail_url?: string | null;
    preview_url?: string | null;
    view_count?: number;
    download_count?: number;
    likes_count?: number;
    rating?: number;
    review_count?: number;
}

interface Programme {
    title: string;
    link: string;
}

function extractProgrammeCode(title: string): string {
    const match = title.match(/\(([^)]+)\)/);
    return match ? match[1] : title;
}

function getTypeIcon(type: string) {
    if (type === 'notes') return <FileText className="h-4 w-4" />;
    if (type === 'assignment') return <Briefcase className="h-4 w-4" />;
    return <BookOpen className="h-4 w-4" />;
}

function getTypeBadgeClass(type: string) {
    switch (type) {
        case 'notes':
            return 'bg-sky-100 text-sky-700';
        case 'assignment':
            return 'bg-fuchsia-100 text-fuchsia-700';
        case 'book':
            return 'bg-emerald-100 text-emerald-700';
        default:
            return 'bg-amber-100 text-amber-700';
    }
}

function getCardClass(type: string) {
    switch (type) {
        case 'notes':
            return 'border-sky-200 bg-gradient-to-r from-sky-50 to-white';
        case 'book':
            return 'border-emerald-200 bg-gradient-to-r from-emerald-50 to-white';
        case 'assignment':
            return 'border-fuchsia-200 bg-gradient-to-r from-fuchsia-50 to-white';
        default:
            return 'border-slate-200';
    }
}

function getIconColorClass(type: string) {
    switch (type) {
        case 'notes':
            return 'text-sky-600';
        case 'book':
            return 'text-emerald-600';
        case 'assignment':
            return 'text-fuchsia-600';
        default:
            return 'text-amber-600';
    }
}

function formatPrice(pricePaise: number) {
    return pricePaise === 0 ? 'Free' : `Rs. ${pricePaise / 100}`;
}

export default function ResourceSuggestion() {
    const [programme, setProgramme] = useState<string | null>(null);
    const [programmeCode, setProgrammeCode] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [displayedResources, setDisplayedResources] = useState<DbMaterialItem[]>([]);
    const [allResources, setAllResources] = useState<DbMaterialItem[]>([]);
    const [itemsToShow, setItemsToShow] = useState(4);
    const [filteredProgrammes, setFilteredProgrammes] = useState<Programme[]>([]);
    const [programmesList, setProgrammesList] = useState<Programme[]>([]);
    const [loading, setLoading] = useState(false);
    const [offerSeconds, setOfferSeconds] = useState(8 * 60);

    useEffect(() => {
        const savedProgramme = localStorage.getItem('userProgramme');
        const savedProgrammeCode = localStorage.getItem('userProgrammeCode');

        if (savedProgramme) {
            setProgramme(savedProgramme);
            setProgrammeCode(savedProgrammeCode || extractProgrammeCode(savedProgramme));
        } else {
            setShowModal(true);
        }
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('/programmes.json');
                const json = await res.json();
                setProgrammesList(json.papers);
            } catch {
                console.error('Failed to load programmes data');
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        if (!programmeCode) return;

        const fetchMaterials = async () => {
            setLoading(true);
            try {
                const res = await fetch(
                  `/api/materials?programme=${encodeURIComponent(programmeCode)}&status=approved&sort=popular&recommended=true&limit=20&light=true`
                );
                const json = await res.json();
                const items: DbMaterialItem[] = json.materials || [];
                setAllResources(items);
                setDisplayedResources(items.slice(0, itemsToShow));
            } catch {
                setAllResources([]);
                setDisplayedResources([]);
            } finally {
                setLoading(false);
            }
        };

        fetchMaterials();
    }, [programmeCode, itemsToShow]);

    useEffect(() => {
        setDisplayedResources(allResources.slice(0, itemsToShow));
    }, [itemsToShow, allResources]);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setOfferSeconds((current) => (current > 0 ? current - 1 : 8 * 60));
        }, 1000);

        return () => window.clearInterval(timer);
    }, []);

    const [detailedResources, setDetailedResources] = useState<Record<string, DbMaterialItem>>({});

    useEffect(() => {
        if (!programmeCode || allResources.length === 0) return;

        let cancelled = false;

        const loadDetailsSequentially = async () => {
            for (const item of allResources) {
                if (cancelled) return;
                try {
                    const res = await fetch(`/api/materials?ids=${encodeURIComponent(item.id)}&status=approved`);
                    const json = await res.json();
                    const detail: DbMaterialItem | undefined = json.materials?.[0];
                    if (detail && !cancelled) {
                        setDetailedResources((current) => ({ ...current, [item.id]: detail }));
                    }
                } catch {
                    // ignore individual material failures
                }
            }
        };

        loadDetailsSequentially();
        return () => { cancelled = true; };
    }, [programmeCode, allResources]);

    const handleSelectProgramme = (prog: Programme) => {
        const code = extractProgrammeCode(prog.title);
        localStorage.setItem('userProgramme', prog.title);
        localStorage.setItem('userProgrammeCode', code);
        setProgramme(prog.title);
        setProgrammeCode(code);
        setItemsToShow(4);
        setShowModal(false);
    };

    const handleSearch = (value: string) => {
        setSearchTerm(value);
        const filtered = programmesList
            .filter((p) => p.title.toLowerCase().includes(value.toLowerCase()))
            .slice(0, 8);
        setFilteredProgrammes(filtered);
    };

    const handleChangeProgramme = () => {
        setSearchTerm('');
        setFilteredProgrammes([]);
        setShowModal(true);
    };

    const assignments = allResources.filter((r) => r.material_type === 'assignment');
    const notesCount = allResources.filter((r) => r.material_type === 'notes').length;
    const booksCount = allResources.filter((r) => r.material_type === 'book').length;
    const paidResources = allResources.filter((r) => r.price_paise > 0);
    const freeResources = allResources.filter((r) => r.price_paise === 0);
    const lowestPrice = paidResources.length
        ? Math.min(...paidResources.map((resource) => resource.price_paise / 100))
        : 0;

    const timerDisplay = useMemo(() => {
        const minutes = Math.floor(offerSeconds / 60).toString().padStart(2, '0');
        const seconds = (offerSeconds % 60).toString().padStart(2, '0');
        return `${minutes}:${seconds}`;
    }, [offerSeconds]);

    const promoCards = [
        {
            title: 'Notes',
            subtitle: `${notesCount || displayedResources.length || 12}+ curated`,
            badge: '20% off',
            icon: FileText,
            href: '/notes',
            className: 'left-3 top-28 bg-white md:left-8 md:top-28',
            iconClass: 'bg-sky-100 text-sky-700',
            rotate: '-4deg',
            offsetX: '0',
            animationDelay: '0s',
        },
        {
            title: 'Assignment',
            subtitle: `${assignments.length || 8}+ ready`,
            badge: 'Best deal',
            icon: Briefcase,
            href: programmeCode ? `/assignments/${programmeCode.toLowerCase()}` : '/assignments',
            className: 'right-3 top-32 bg-white md:right-10 md:top-28',
            iconClass: 'bg-fuchsia-100 text-fuchsia-700',
            rotate: '3deg',
            offsetX: '0',
            animationDelay: '0.7s',
        },
        {
            title: 'Books',
            subtitle: `${booksCount || 6}+ resources`,
            badge: freeResources.length ? 'Free picks' : 'Hot',
            icon: BookOpen,
            href: '/study-materials',
            className: 'left-1/2 top-52 bg-white md:top-52',
            iconClass: 'bg-emerald-100 text-emerald-700',
            rotate: '1deg',
            offsetX: '-50%',
            animationDelay: '1.2s',
        },
    ];

    const quickStats = [
        { label: 'Matched resources', value: allResources.length || 'New', icon: Sparkles },
        { label: 'Free picks', value: freeResources.length || 'Soon', icon: Gift },
        { label: 'Starting price', value: lowestPrice ? `Rs. ${lowestPrice}` : 'Free', icon: Tag },
    ];

    const displayedResourceDetails = displayedResources.map((resource) => detailedResources[resource.id] ?? resource);

    return (
        <section className="relative overflow-hidden bg-[#f7fbff] px-2 py-4">
            <style jsx>{`
                @keyframes resourceFloat {
                    0%, 100% {
                        transform: translateX(var(--card-x)) translateY(0) rotate(var(--card-rotate));
                    }
                    50% {
                        transform: translateX(var(--card-x)) translateY(-12px) rotate(var(--card-rotate));
                    }
                }

                @keyframes timerPulse {
                    0%, 100% {
                        box-shadow: 0 0 0 0 rgba(251, 191, 36, 0.36);
                    }
                    50% {
                        box-shadow: 0 0 0 10px rgba(251, 191, 36, 0);
                    }
                }

                @keyframes lineTravel {
                    0% {
                        transform: translateX(-100%);
                    }
                    100% {
                        transform: translateX(100%);
                    }
                }
            `}</style>

            <div className="absolute inset-0 opacity-70 [background-image:radial-gradient(#bfdbfe_1px,transparent_1px)] [background-size:20px_20px]" />

            <div className="container relative mx-auto">
                <div className="grid gap-3 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
                    
                    <div className="relative overflow-hidden rounded-xl border border-sky-200 bg-sky-100 p-2.5 shadow-lg shadow-sky-100/70 md:min-h-[390px]">
                        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.46)_1px,transparent_1px),linear-gradient(rgba(255,255,255,.46)_1px,transparent_1px)] bg-[size:22px_22px]" />
                        <div className="absolute inset-x-8 top-5 h-px overflow-hidden bg-sky-300">
                            <div className="h-full w-1/2 bg-white/90" style={{ animation: 'lineTravel 4s linear infinite' }} />
                        </div>

                        <div className="relative z-10 flex items-center justify-between">
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-2.5 py-1.5 text-xs font-black text-slate-900 shadow-md">
                                <Timer className="h-3.5 w-3.5 text-rose-600" />
                                {timerDisplay}
                            </div>
                            <div
                                className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-2.5 py-1.5 text-[11px] font-black text-amber-950 shadow-md"
                                style={{ animation: 'timerPulse 2s ease-in-out infinite' }}
                            >
                                <Clock3 className="h-3.5 w-3.5" />
                                Limited offer
                            </div>
                        </div>

                        <div className="absolute left-1/2 top-16 z-10 -translate-x-1/2 rounded-lg border border-white/70 bg-white/90 px-5 py-1.5 text-lg font-black leading-tight text-slate-900 shadow-md">
                            Study Deals
                        </div>

                        <div className="relative z-20 mt-14 grid grid-cols-3 items-start gap-1.5 md:hidden">
                            {promoCards.map((card) => (
                                <Link
                                    href={card.href}
                                    key={`mobile-${card.title}`}
                                    className="group relative min-h-[96px] self-start rounded-lg border border-slate-200 bg-white p-2 shadow-md shadow-sky-900/10 transition hover:-translate-y-0.5"
                                >
                                    <span className="absolute -right-1 -top-1 rounded-full border border-slate-200 bg-white px-1 py-0.5 text-[8px] font-black text-rose-600 shadow-sm">
                                        {card.badge}
                                    </span>
                                    <div className={`mb-1 inline-flex h-6 w-6 items-center justify-center rounded-md ${card.iconClass}`}>
                                        <card.icon className="h-3 w-3" />
                                    </div>
                                    <h3 className="break-words text-[12px] font-black leading-tight text-slate-900">{card.title}</h3>
                                    <p className="mt-0.5 text-[9px] font-semibold leading-tight text-slate-500">{card.subtitle}</p>
                                    <div className="mt-1 flex items-center justify-between text-[9px] font-bold text-sky-700">
                                        Open
                                        <ArrowRight className="h-2.5 w-2.5 transition group-hover:translate-x-0.5" />
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {promoCards.map((card) => (
                            <Link
                                href={card.href}
                                key={card.title}
                                className={`group absolute z-20 hidden w-[44%] max-w-[190px] rounded-xl border border-slate-200 p-2.5 shadow-xl shadow-sky-900/10 transition hover:-translate-y-1 hover:rotate-0 hover:border-sky-300 md:block ${card.className}`}
                                style={{
                                    '--card-rotate': card.rotate,
                                    '--card-x': card.offsetX,
                                    animation: `resourceFloat 5.8s ease-in-out ${card.animationDelay} infinite`,
                                } as CSSProperties}
                            >
                                <span className="absolute -right-2 -top-2 rounded-full border border-slate-200 bg-white px-2 py-1 text-[10px] font-black text-rose-600 shadow-md">
                                    {card.badge}
                                </span>
                                <div className={`mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg ${card.iconClass}`}>
                                    <card.icon className="h-4 w-4" />
                                </div>
                                <h3 className="text-base font-black text-slate-900 md:text-lg">{card.title}</h3>
                                <p className="mt-0.5 text-[11px] font-semibold text-slate-500">{card.subtitle}</p>
                                <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-sky-700">
                                    Open now
                                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                                </div>
                            </Link>
                        ))}

                        <div className="relative z-10 mt-2 rounded-lg border border-white/70 bg-white/80 p-2 shadow-md backdrop-blur md:absolute md:bottom-3 md:left-3 md:right-3 md:mt-0">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-100 text-rose-700">
                                        <Star className="h-3.5 w-3.5 fill-rose-500" />
                                    </div>
                                    <div>
                                        <div className="text-xs font-black text-slate-900">Recommended combo</div>
                                        <div className="text-[10px] leading-4 text-slate-500">Notes + assignment support</div>
                                    </div>
                                </div>
                                <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-black text-emerald-700">
                                    Save time
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="relative overflow-hidden rounded-xl border border-sky-100 bg-white p-3 shadow-lg shadow-sky-100/70">
                        <div className="absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-amber-100/70" />
                        <div className="relative">
                            <div className="mb-2 flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-800">
                                    <Sparkles className="h-3 w-3" />
                                    For you
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                                    <Zap className="h-3 w-3" />
                                    Student deal live
                                </span>
                            </div>

                            <h2 className="max-w-xl text-xl font-black leading-tight text-slate-950 md:text-3xl">
                                Your IGNOU study pack is ready to grab
                            </h2>
                            <p className="mt-2 max-w-xl text-xs leading-5 text-slate-600">
                                Personalized notes, assignments, and books for{' '}
                                <span className="font-bold text-sky-700">{programme || 'your programme'}</span>
                                {programmeCode && programme !== programmeCode && (
                                    <span className="ml-1 text-slate-400">({programmeCode})</span>
                                )}
                                . Pick faster, compare cleaner, and continue studying with less searching.
                            </p>

                            <div className="mt-3 grid grid-cols-3 gap-1.5">
                                {quickStats.map((stat) => (
                                    <div
                                        key={stat.label}
                                        className="rounded-lg border border-slate-100 bg-slate-50 p-2 text-center shadow-sm"
                                    >
                                        <stat.icon className="mx-auto mb-0.5 h-3.5 w-3.5 text-sky-700" />
                                        <div className="text-xs font-black text-slate-950">{stat.value}</div>
                                        <div className="mt-0.5 text-[10px] font-medium text-slate-500">{stat.label}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                                <Link href={programmeCode ? `/assignments/${programmeCode.toLowerCase()}` : '/assignments'}>
                                    <button className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 text-xs font-bold text-white shadow-md shadow-slate-300 transition hover:-translate-y-0.5 hover:bg-sky-700">
                                        View offers
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </button>
                                </Link>
                                <button
                                    onClick={handleChangeProgramme}
                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:-translate-y-0.5 hover:border-sky-300 hover:text-sky-700"
                                    title="Change programme"
                                >
                                    <RefreshCw className="h-3.5 w-3.5" />
                                    Change programme
                                </button>
                            </div>

                            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600">
                                {['Expert checked', 'Instant access', 'Mobile friendly'].map((item) => (
                                    <span key={item} className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 ring-1 ring-slate-200">
                                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {loading && (
                <div className="container relative mx-auto mt-5">
                    <div className="flex justify-center rounded-2xl bg-white py-8 shadow-sm">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                    </div>
                </div>
            )}

            {!loading && displayedResources.length === 0 && programme && (
                <div className="container relative mx-auto mt-5 rounded-2xl border border-dashed border-slate-300 bg-white py-8 text-center text-sm text-slate-500 shadow-sm">
                    <BookOpen className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                    No materials found for <span className="font-semibold">{programmeCode}</span> yet.
                    <br />
                    <Link href="/materials" className="mt-1 inline-block text-xs text-blue-600 hover:underline">
                        Be the first to upload!
                    </Link>
                </div>
            )}

            {!loading && displayedResources.length > 0 && (
                <div className="container relative mx-auto mt-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                            <h3 className="text-lg font-black text-slate-950">Handpicked resources</h3>
                            <p className="text-xs text-slate-500">Fresh picks based on your selected programme.</p>
                        </div>
                        <div className="hidden items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600 shadow-sm md:flex">
                            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                            {programmeCode || 'IGNOU'}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {displayedResourceDetails.map((resource) => (
                            <div
                                key={resource.id}
                                className={`group cursor-pointer rounded-2xl border bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${getCardClass(resource.material_type)}`}
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 transition group-hover:scale-105">
                                        <span className={`${getIconColorClass(resource.material_type)}`}>
                                            {getTypeIcon(resource.material_type)}
                                        </span>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="mb-1 flex items-start justify-between gap-2">
                                            <h3 className="truncate text-xs font-semibold text-slate-900">{resource.title}</h3>
                                            <span className={`ml-1 flex-shrink-0 rounded-full px-1.5 py-0.5 text-xs font-medium ${getTypeBadgeClass(resource.material_type)}`}>
                                                {resource.material_type}
                                            </span>
                                        </div>
                                        {resource.description && (
                                            <p className="mb-1 line-clamp-2 text-xs text-slate-600">{resource.description}</p>
                                        )}
                                        <div className="flex flex-wrap items-center gap-2">
                                            {resource.course_code && (
                                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                                                    {resource.course_code}
                                                </span>
                                            )}
                                            <span className="text-xs font-semibold text-blue-600">
                                                {formatPrice(resource.price_paise)}
                                            </span>
                                        </div>
                                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                                            <span className="inline-flex items-center gap-1">
                                                <Star className="h-3.5 w-3.5 text-amber-500" />
                                                {(resource.rating ?? 0).toFixed(1)}
                                                <span className="text-slate-400">({resource.review_count ?? 0})</span>
                                            </span>
                                            <span>{(resource.download_count ?? 0).toLocaleString()} downloads</span>
                                            <span>{(resource.likes_count ?? 0).toLocaleString()} likes</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {itemsToShow < allResources.length && (
                        <div className="mb-6 mt-5 flex justify-center">
                            <button
                                onClick={() => setItemsToShow((prev) => prev + 4)}
                                className="flex items-center gap-2 rounded-xl border-2 border-blue-600 px-6 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                            >
                                Load more <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                </div>
            )}

            {assignments.length > 0 && (
                <div className="container relative mx-auto mb-6 mt-2">
                    <h2 className="mb-3 text-lg font-bold text-slate-900">
                        Assignments for {programmeCode}
                    </h2>
                    <div className="space-y-2">
                        {assignments.slice(0, 3).map((resource) => (
                            <div
                                key={`trending-${resource.id}`}
                                className="flex cursor-pointer items-center space-x-3 rounded-2xl border border-fuchsia-200 bg-gradient-to-r from-fuchsia-50 to-rose-50 p-2 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-fuchsia-100">
                                    <Briefcase className="h-5 w-5 text-fuchsia-600" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="mb-0.5 flex items-start justify-between">
                                        <h3 className="truncate text-xs font-semibold text-slate-900">{resource.title}</h3>
                                        <span className="ml-1 flex-shrink-0 rounded-full bg-blue-100 px-1.5 py-0.5 text-xs font-medium text-blue-700">
                                            {formatPrice(resource.price_paise)}
                                        </span>
                                    </div>
                                    {resource.description && (
                                        <p className="mb-0.5 line-clamp-1 text-xs text-slate-600">{resource.description}</p>
                                    )}
                                    <div className="flex items-center space-x-1">
                                        {resource.course_code && (
                                            <span className="rounded bg-fuchsia-100 px-1.5 py-0.5 text-xs font-medium text-fuchsia-700">
                                                {resource.course_code}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-2xl">
                        <div className="mb-6 text-center">
                            <div className="mb-4 inline-block rounded-full bg-blue-100 p-3">
                                <BookOpen className="h-8 w-8 text-blue-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900">
                                Welcome to IGNOU Portal
                            </h2>
                            <p className="mt-2 text-slate-600">
                                Select your programme to get personalized resources
                            </p>
                        </div>

                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search programme..."
                                value={searchTerm}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div className="max-h-72 space-y-2 overflow-y-auto">
                            {filteredProgrammes.length > 0 ? (
                                filteredProgrammes.map((prog) => {
                                    const code = extractProgrammeCode(prog.title);
                                    return (
                                        <button
                                            key={prog.title}
                                            onClick={() => handleSelectProgramme(prog)}
                                            className="flex w-full items-center justify-between rounded-lg border border-slate-200 p-3 text-left font-medium text-slate-900 transition hover:border-blue-400 hover:bg-blue-50"
                                        >
                                            <span>{prog.title}</span>
                                            {code !== prog.title && (
                                                <span className="ml-2 flex-shrink-0 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-400">
                                                    {code}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })
                            ) : searchTerm.length > 0 ? (
                                <p className="py-4 text-center text-slate-500">
                                    No programmes found
                                </p>
                            ) : (
                                <p className="py-4 text-center text-sm text-slate-400">
                                    Type to search for your programme
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
