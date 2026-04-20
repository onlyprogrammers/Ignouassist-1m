import Link from "next/link";
import { ArrowRight, GraduationCap, Star } from "lucide-react";


export default function Footer() {
    return (
        <footer className="relative bg-gray-900 text-white py-16 px-4">
            <div className="container mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    <div className="col-span-2 md:col-span-1">
                        <div className="flex items-center space-x-3 mb-6">
                            <GraduationCap className="h-8 w-8 text-blue-400" />
                            <span className="text-2xl font-bold">Ignou Study Guide</span>
                        </div>
                        <p className="text-gray-400 mb-6 leading-relaxed">
                            Your trusted partner for IGNOU academic success. We provide quality study materials, expert guidance,
                            and comprehensive support to help you achieve your educational goals.
                        </p>
                        <div className="flex space-x-4">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                            ))}
                            <span className="text-gray-400 ml-2">4.8/5 (2,500+ reviews)</span>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-6 text-lg">Quick Links</h4>
                        <ul className="space-y-3 text-gray-400">
                            {["Assignments", "Study Notes", "Synopsis Help", "Grade Cards", "Exam Updates"].map((item) => (
                                <li key={item}>
                                    <Link href="#" className="hover:text-white transition-colors flex items-center space-x-2">
                                        <ArrowRight className="h-4 w-4" />
                                        <span>{item}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-6 text-lg">Support</h4>
                        <ul className="space-y-3 text-gray-400">
                            {["Help Center", "Contact Us", "FAQ", "Live Chat", "WhatsApp Support"].map((item) => (
                                <li key={item}>
                                    <Link href="#" className="hover:text-white transition-colors flex items-center space-x-2">
                                        <ArrowRight className="h-4 w-4" />
                                        <span>{item}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-6 text-lg">Contact Info</h4>
                        <div className="space-y-4 text-gray-400">
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                                    <span className="text-sm">📞</span>
                                </div>
                                <span>+91 9876543210</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                                    <span className="text-sm">📧</span>
                                </div>
                                <span>support@ignouHub.com</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                                    <span className="text-sm">📍</span>
                                </div>
                                <span>New Delhi, India</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
                    <p>&copy; 2024 Ignou Study Guide. All rights reserved. Made with ❤️ for IGNOU students.</p>
                </div>
            </div>
        </footer>
    );
}