"use client"

import { useState, use } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { ChevronDown, ChevronRight, GraduationCap, BookOpen, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function ProgramPage({ params }: { params: { program: string } }) {
  const [activeSemester, setActiveSemester] = useState<string | null>(null)
  const router = useRouter()

  // Extract program name from slug
  const programSlug = use(params)
  const programName = programSlug.program.toUpperCase()

  const programData = {
    BCA: {
      name: "Bachelor of Computer Applications",
      type: "semester",
      semesters: [
        {
          id: "first",
          name: "1st Semester",
          subjects: [
            { code: "BCS011", name: "Computer Basics and PC Software" },
            { code: "BCS012", name: "Mathematics" },
            { code: "ECO01", name: "Business Organization" },
            { code: "ECO02", name: "Accountancy-1" },
            { code: "ENG01", name: "English" },
          ],
        },
        {
          id: "second",
          name: "2nd Semester",
          subjects: [
            { code: "BCS021", name: "C Language Programming" },
            { code: "BCS022", name: "Assembly Language Programming" },
            { code: "BCS023", name: "Introduction to Database Management Systems" },
            { code: "ECO03", name: "Management Theory" },
            { code: "MTE01", name: "Calculus" },
          ],
        },
        {
          id: "third",
          name: "3rd Semester",
          subjects: [
            { code: "BCS031", name: "Programming in C++" },
            { code: "BCS032", name: "Object Oriented Programming using C++" },
            { code: "BCS040", name: "Statistical Techniques" },
            { code: "BCS041", name: "Fundamentals of Computer Networks" },
            { code: "BCS042", name: "Introduction to Algorithm Design" },
          ],
        },
        {
          id: "fourth",
          name: "4th Semester",
          subjects: [
            { code: "BCS051", name: "Introduction to Software Engineering" },
            { code: "BCS052", name: "Network Programming and Administration" },
            { code: "BCS053", name: "Web Programming" },
            { code: "BCS054", name: "Computer Oriented Numerical Techniques" },
            { code: "BCS055", name: "Business Communication" },
          ],
        },
      ],
    },
    BBA: {
      name: "Bachelor of Business Administration",
      type: "semester",
      semesters: [
        {
          id: "first",
          name: "1st Semester",
          subjects: [
            { code: "BBA101", name: "Principles of Management" },
            { code: "BBA102", name: "Business Mathematics" },
            { code: "BBA103", name: "Business Communication" },
            { code: "BBA104", name: "Financial Accounting" },
            { code: "BBA105", name: "Computer Applications in Business" },
          ],
        },
        {
          id: "second",
          name: "2nd Semester",
          subjects: [
            { code: "BBA201", name: "Organizational Behavior" },
            { code: "BBA202", name: "Business Statistics" },
            { code: "BBA203", name: "Marketing Management" },
            { code: "BBA204", name: "Cost Accounting" },
            { code: "BBA205", name: "Business Environment" },
          ],
        },
      ],
    },
    BA: {
      name: "Bachelor of Arts",
      type: "semester",
      semesters: [
        {
          id: "first",
          name: "1st Semester",
          subjects: [
            { code: "BEGC131", name: "Individual and Society" },
            { code: "BEGC132", name: "Language Through Literature" },
            { code: "BPSC101", name: "Introduction to Political Theory" },
            { code: "BHIC131", name: "History of India" },
            { code: "BSOC131", name: "Introduction to Sociology" },
          ],
        },
        {
          id: "second",
          name: "2nd Semester",
          subjects: [
            { code: "BEGC133", name: "History and Culture" },
            { code: "BEGC134", name: "Reading the Novel" },
            { code: "BPSC102", name: "Indian Government and Politics" },
            { code: "BHIC132", name: "History of India-II" },
            { code: "BSOC132", name: "Indian Society" },
          ],
        },
      ],
    },
    BCOM: {
      name: "Bachelor of Commerce",
      type: "semester",
      semesters: [
        {
          id: "first",
          name: "1st Semester",
          subjects: [
            { code: "BCOS183", name: "Computer Application in Business" },
            { code: "BCOS184", name: "Business Mathematics" },
            { code: "BAFN183", name: "Fundamentals of Accounting" },
            { code: "BCOS185", name: "Business Communication" },
            { code: "BEVAE181", name: "Environmental Studies" },
          ],
        },
        {
          id: "second",
          name: "2nd Semester",
          subjects: [
            { code: "BCOS186", name: "Business Statistics" },
            { code: "BAFN184", name: "Corporate Accounting" },
            { code: "BCOS187", name: "Business Environment" },
            { code: "BCOS188", name: "Principles of Management" },
            { code: "BCOS189", name: "Marketing Management" },
          ],
        },
      ],
    },
    MCA: {
      name: "Master of Computer Applications",
      type: "semester",
      semesters: [
        {
          id: "first",
          name: "1st Semester",
          subjects: [
            { code: "MCS011", name: "Problem Solving and Programming" },
            { code: "MCS012", name: "Computer Organisation and Assembly Language Programming" },
            { code: "MCS013", name: "Discrete Mathematics" },
            { code: "MCS014", name: "Systems Analysis and Design" },
            { code: "MCS015", name: "Communication Skills" },
          ],
        },
        {
          id: "second",
          name: "2nd Semester",
          subjects: [
            { code: "MCS021", name: "Data and File Structures" },
            { code: "MCS022", name: "Operating System Concepts and Networking Management" },
            { code: "MCS023", name: "Introduction to Database Management Systems" },
            { code: "MCS024", name: "Object Oriented Technologies and Java Programming" },
            { code: "MCSL025", name: "Lab Course" },
          ],
        },
      ],
    },
  }

  const currentProgram = programData[programName as keyof typeof programData]

  const handleSubjectClick = (semesterId: string, subjectCode: string) => {
    // Create the new route format: /question-papers/program/semester-question-papers-subjectcode
    const semesterName =
      semesterId === "first"
        ? "first"
        : semesterId === "second"
          ? "second"
          : semesterId === "third"
            ? "third"
            : "fourth"
    const route = `/question-papers/${params.program}/${params.program}-${semesterName}-semester-question-papers-${subjectCode.toLowerCase()}`
    router.push(route)
  }

  if (!currentProgram) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SlidingNavbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Program Not Found</h1>
          <p className="text-gray-600 mb-6">The program you're looking for doesn't exist.</p>
          <Link href="/question-papers">
            <Button>Back to question-papers</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />

      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 lg:py-6">
          <div className="flex items-center gap-2 mb-3">
            <Link href="/question-papers" className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm">
              <ArrowLeft className="h-4 w-4" />
              Back to Programs
            </Link>
          </div>

          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-100 rounded-full">
              <GraduationCap className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl lg:text-3xl font-bold text-gray-900">{programName}</h1>
              <p className="text-sm lg:text-base text-gray-600">{currentProgram.name}</p>
            </div>
          </div>

          <p className="text-sm lg:text-lg text-gray-600">
            Select a semester to view available subjects and question-papers
          </p>
        </div>
      </div>

      {/* Semester Selection */}
      <div className="container mx-auto px-4 py-6 lg:py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h2 className="text-lg lg:text-xl font-semibold text-gray-900 mb-4">Choose Semester</h2>
          </div>

          <div className="space-y-3">
            {currentProgram.semesters.map((semester) => (
              <Card key={semester.id} className="overflow-hidden border-0 shadow-md">
                <CardContent className="p-0">
                  <Button
                    variant="ghost"
                    className="w-full h-12 lg:h-14 px-4 lg:px-6 justify-between text-left font-medium hover:bg-blue-50 rounded-none"
                    onClick={() => setActiveSemester(activeSemester === semester.id ? null : semester.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <BookOpen className="h-4 w-4 text-blue-600" />
                      </div>
                      <span className="text-base lg:text-lg text-gray-900">{semester.name}</span>
                    </div>
                    {activeSemester === semester.id ? (
                      <ChevronDown className="h-5 w-5 text-gray-500" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-gray-500" />
                    )}
                  </Button>

                  {activeSemester === semester.id && (
                    <div className="px-4 lg:px-6 pb-4 bg-gray-50">
                      <div className="pt-4 border-t border-gray-200">
                        <p className="text-sm text-gray-600 mb-3">Select a subject to view question-papers:</p>
                        <div className="grid grid-cols-1 gap-2">
                          {semester.subjects.map((subject) => (
                            <Button
                              key={subject.code}
                              variant="outline"
                              className="h-auto p-3 justify-start text-left hover:bg-white hover:border-blue-300 hover:text-blue-700 bg-white"
                              onClick={() => handleSubjectClick(semester.id, subject.code)}
                            >
                              <div>
                                <div className="font-medium text-sm">{subject.code}</div>
                                <div className="text-xs text-gray-500 mt-1">{subject.name}</div>
                              </div>
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="mt-12 bg-white rounded-xl shadow-lg p-6">
            <div className="text-center mb-6">
              <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-2">Program Statistics</h3>
            </div>

            <div className="grid grid-rows-2 lg:grid-cols-4 gap-4 text-center mobflex">
              <div>
                <div className="text-2xl lg:text-3xl font-bold text-blue-600 mb-1">
                  {currentProgram.semesters.length}
                </div>
                <div className="text-sm text-gray-600">Semesters</div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-bold text-green-600 mb-1">
                  {currentProgram.semesters.reduce((total, sem) => total + sem.subjects.length, 0)}
                </div>
                <div className="text-sm text-gray-600">Subjects</div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-bold text-purple-600 mb-1">4.8</div>
                <div className="text-sm text-gray-600">Rating</div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-bold text-orange-600 mb-1">25K+</div>
                <div className="text-sm text-gray-600">Students</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
