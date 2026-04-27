'use client';

import { useState, useEffect, use } from 'react';
import { ChevronRight, Search, BookOpen, FileText, Briefcase } from 'lucide-react';


interface Resource {
    id: string;
    title: string;
    type: 'notes' | 'assignment' | 'books' | 'video';
    icon: React.ReactNode;
    description: string;
    image: string;
}

const PROGRAMMES = [
    'Bachelor of Computer Science',
    'Bachelor of Arts',
    'Master of Science',
    'Diploma in IT',
    'Certificate in Web Development',
];

const SAMPLE_RESOURCES: Resource[] = [
    {
        id: '1',
        title: 'Data Structures Notes',
        type: 'notes',
        icon: <FileText className="w-4 h-4" />,
        description: 'Comprehensive notes on DS with examples and diagrams',
        image: 'https://via.placeholder.com/100x100?text=DS',
    },
    {
        id: '2',
        title: 'Assignment 1',
        type: 'assignment',
        icon: <Briefcase className="w-4 h-4" />,
        description: 'Week 1 assignment with solutions and guidelines',
        image: 'https://via.placeholder.com/100x100?text=Assignment',
    },
    {
        id: '3',
        title: 'Introduction to Algorithms',
        type: 'books',
        icon: <BookOpen className="w-4 h-4" />,
        description: 'Reference book for algorithm studies',
        image: 'https://via.placeholder.com/100x100?text=Book',
    },
    {
        id: '4',
        title: 'Python Basics',
        type: 'notes',
        icon: <FileText className="w-4 h-4" />,
        description: 'Programming fundamentals with code examples',
        image: 'https://via.placeholder.com/100x100?text=Python',
    },
    {
        id: '5',
        title: 'Database Management',
        type: 'notes',
        icon: <FileText className="w-4 h-4" />,
        description: 'SQL and database concepts with practical examples',
        image: 'https://via.placeholder.com/100x100?text=DB',
    },
    {
        id: '6',
        title: 'Assignment 2',
        type: 'assignment',
        icon: <Briefcase className="w-4 h-4" />,
        description: 'Advanced topics assignment with detailed solutions',
        image: 'https://via.placeholder.com/100x100?text=Assignment2',
    },
    {
        id: '7',
        title: 'Web Development Guide',
        type: 'books',
        icon: <BookOpen className="w-4 h-4" />,
        description: 'HTML, CSS, JS basics for beginners',
        image: 'https://via.placeholder.com/100x100?text=Web',
    },
    {
        id: '8',
        title: 'Machine Learning Intro',
        type: 'notes',
        icon: <FileText className="w-4 h-4" />,
        description: 'ML fundamentals with algorithms overview',
        image: 'https://via.placeholder.com/100x100?text=ML',
    },
];

interface Programme {
    title: string;
    link: string;
}
export default function ResourceSuggestion() {
    const [programme, setProgramme] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [displayedResources, setDisplayedResources] = useState<Resource[]>([]);
    const [itemsToShow, setItemsToShow] = useState(3);
    const [filteredProgrammes, setFilteredProgrammes] = useState<Programme[]>([]);
    const [ProgrammesList, setProgrammesList] = useState<Programme[]>([]);

    useEffect(() => {
        const savedProgramme = localStorage.getItem('userProgramme');
        if (savedProgramme) {
            setProgramme(savedProgramme);
            setDisplayedResources(SAMPLE_RESOURCES.slice(0, 3));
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
        setDisplayedResources(SAMPLE_RESOURCES.slice(0, itemsToShow));
    }, [itemsToShow]);

    const handleSelectProgramme = (selected: string) => {
        localStorage.setItem('userProgramme', selected);
        setProgramme(selected);
        setShowModal(false);
    };

   const handleSearch = (value: string) => {
    setSearchTerm(value);

    const filtered: any = ProgrammesList
        .filter(p =>
            p.title.toLowerCase().includes(value.toLowerCase())
        )
        .slice(0, 5);

    setFilteredProgrammes(filtered);
};

    return (
        <div className="min-h-aut bg-gradient-to-br from-slate-50 to-slate-100 p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">For you</h1>
                    <p className="text-slate-600 mt-1 text-xs">
                        Personalized resources for {programme}
                    </p>
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-medium transition text-xs">
                    View all
                </button>
            </div>

            {/* Resources Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {displayedResources.map((resource) => (
                    <div
                        key={resource.id}
                        className={`bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-300 p-3 cursor-pointer border ${resource.type === 'books' ? 'border-green-200 bg-gradient-to-r from-green-50 to-white' :
                                resource.type === 'notes' ? 'border-blue-200 bg-gradient-to-r from-blue-50 to-white' :
                                    'border-slate-200'
                            }`}
                    >
                        <div className="flex items-center space-x-3">
                            <img
                                src={resource.image}
                                alt={resource.title}
                                className={`rounded-lg object-cover flex-shrink-0 ${resource.type === 'video' ? 'w-12 h-12 rounded-full' : 'w-14 h-14'
                                    }`}
                            />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between mb-1">
                                    <h3 className="font-semibold text-slate-900 text-xs truncate">{resource.title}</h3>
                                    <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full flex-shrink-0 ${resource.type === 'books' ? 'bg-green-100 text-green-700' :
                                            resource.type === 'notes' ? 'bg-blue-100 text-blue-700' :
                                                resource.type === 'assignment' ? 'bg-purple-100 text-purple-700' :
                                                    'bg-orange-100 text-orange-700'
                                        }`}>
                                        {resource.type}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-600 mb-1 line-clamp-2">{resource.description}</p>
                                <div className="flex items-center space-x-1">
                                    <div className={`${resource.type === 'books' ? 'text-green-600' :
                                            resource.type === 'notes' ? 'text-blue-600' :
                                                resource.type === 'assignment' ? 'text-purple-600' :
                                                    'text-orange-600'
                                        }`}>{resource.icon}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Load More Button */}
            {itemsToShow < SAMPLE_RESOURCES.length && (
                <div className="flex justify-center mb-6">
                    <button
                        onClick={() => setItemsToShow((prev) => prev + 3)}
                        className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-2 rounded-lg font-medium transition flex items-center gap-2 text-sm"
                    >
                        Load more <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Trending Assignments Section */}
            <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-900 mb-3">Trending Assignments</h2>
                <div className="space-y-2">
                    {SAMPLE_RESOURCES.filter(r => r.type === 'assignment').slice(0, 2).map((resource) => (
                        <div
                            key={`trending-${resource.id}`}
                            className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg shadow-sm hover:shadow-md transition p-2 cursor-pointer border border-purple-200 flex items-center space-x-3"
                        >
                            <img
                                src={resource.image}
                                alt={resource.title}
                                className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between mb-0.5">
                                    <h3 className="font-semibold text-slate-900 text-xs truncate">{resource.title}</h3>
                                    <span className="text-xs font-medium bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full ml-1 flex-shrink-0">
                                        Hot
                                    </span>
                                </div>
                                <p className="text-xs text-slate-600 mb-0.5 line-clamp-1">{resource.description}</p>
                                <div className="flex items-center space-x-1">
                                    <div className="text-purple-600">{resource.icon}</div>
                                    <span className="text-xs font-medium bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">
                                        {resource.type}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Programme Selection Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md p-4">
                        <div className="text-center mb-6">
                            <div className="inline-block p-3 bg-blue-100 rounded-full mb-4">
                                <BookOpen className="w-8 h-8 text-blue-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900">
                                Welcome to IGNOU Portal
                            </h2>
                            <p className="text-slate-600 mt-2">
                                Select your programme to get personalized resources
                            </p>
                        </div>

                        {/* Search Bar */}
                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search programme..."
                                value={searchTerm}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Programmes List */}
                        <div className="space-y-2 overflow-y-auto">
                            {filteredProgrammes.length > 0 ? (
                                filteredProgrammes.map((prog) => (
                                    <button
                                        key={prog.title}
                                        onClick={() => handleSelectProgramme(prog.title)}
                                        className="w-full text-left p-3 rounded-lg hover:bg-blue-50 border border-slate-200 hover:border-blue-400 transition text-slate-900 font-medium"
                                    >
                                        {prog.title}
                                    </button>
                                ))
                            ) : (
                                <p className="text-center text-slate-500 py-4">
                                    No programmes found
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}