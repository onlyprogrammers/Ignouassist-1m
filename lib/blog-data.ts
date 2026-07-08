export type BlogPost = {
  slug: string
  title: string
  excerpt: string
  content: string
  category: string
  author: string
  authorRole: string
  publishedAt: string
  readTime: string
  coverImage: string
  tags: string[]
  relatedLinks?: { label: string; url: string; description: string }[]
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'how-to-write-ignou-assignments-2024',
    title: 'How to Write IGNOU Assignments That Score 80+ Marks in 2024',
    excerpt:
      'A step-by-step guide to writing high-scoring IGNOU assignments — from understanding question patterns to formatting your answers for maximum marks.',
    category: 'Assignments',
    author: 'Priya Sharma',
    authorRole: 'IGNOU Study Expert',
    publishedAt: '2024-11-15',
    readTime: '8 min read',
    coverImage:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
    tags: ['assignments', 'IGNOU tips', 'study guide', 'marks'],
    content: `
## Why Assignments Matter for IGNOU Students

IGNOU assignments carry **30% weightage** in your final term-end exam score. That means a well-written assignment can push you from a passing grade to a distinction. Yet most students treat them as an afterthought. In this guide, we break down exactly how to write assignments that score 80 marks and above.

## Understanding the Assignment Structure

Before you begin writing, read the assignment question carefully. IGNOU assignments are typically of two types:

- **Tutor Marked Assignments (TMA)** — Submitted to your study centre, graded by a tutor.
- **Computer Marked Assignments (CMA)** — Objective-type, submitted online.

For TMAs, **presentation and structure** matter as much as content.

## Step 1: Plan Before You Write

Start with a rough outline. Break the question into sub-points:

1. Introduction (What the question is about)
2. Body (Main arguments, examples, relevant theory)
3. Conclusion (Summary, personal viewpoint if asked)

Spend 15–20% of your writing time on planning — it prevents repetition and keeps your answer focused.

## Step 2: Use Your Study Material (BDP, IGNOU Books)

IGNOU tutors specifically look for content from the prescribed course materials. Quote definitions directly from your block books, then explain them in your own words. This signals that you have studied the course content seriously.

**Pro Tip:** Use sub-headings for long answers. It makes grading easier and signals a well-organised mind.

## Step 3: Formatting Rules That Boost Marks

- **Handwritten** assignments are preferred at most study centres. Write neatly with a blue or black pen.
- Leave a **1-inch margin** on all sides.
- Write your **enrolment number, course code, and assignment code** on the first page.
- Number every page.
- For practical subjects, draw neat diagrams with pencil and label them clearly.

## Step 4: Word Count and Length

A typical IGNOU assignment question expects **400–600 words per answer** for long-type questions. Avoid padding — quality over quantity. Tutors can tell when you are repeating points.

## Step 5: Common Mistakes to Avoid

- Copying verbatim from the internet (plagiarism can result in rejection).
- Leaving the last question unanswered.
- Submitting after the deadline — check ignou.ac.in for current submission dates.
- Using informal language or abbreviations.

## Submitting Your Assignment

Submit your completed assignment to your **Regional Centre or Study Centre** before the deadline. Keep a photocopy for yourself. You can track submission status on the IGNOU student portal.

## Final Thoughts

Writing a scoring IGNOU assignment is about consistency, structure, and using your course material wisely. Follow these steps for every subject and you will see a clear improvement in your overall marks. 

Looking for solved assignment samples for your programme? Browse our [marketplace](/materials) for expert-written assignments for BCA, BA, MA, MCA, and more.
`,
    relatedLinks: [
      { label: 'IGNOU Official Website', url: 'https://www.ignou.ac.in', description: 'Download assignment question papers from IGNOU student zone' },
      { label: 'IGNOU Student Portal', url: 'https://myignou.ac.in', description: 'Submit assignments and track your academic progress online' },
      { label: 'Browse Solved Assignments', url: '/assignments', description: 'Find ready-made assignments for your programme on IGNOU Study Guide' },
      { label: 'IGNOU Regional Centre Locator', url: 'https://www.ignou.ac.in/ignou/aboutignou/regional/detail', description: 'Find your nearest IGNOU regional centre for assignment submission' },
    ],
  },
  {
    slug: 'ignou-grade-card-check-online',
    title: 'How to Check Your IGNOU Grade Card Online — Complete 2024 Guide',
    excerpt:
      'Step-by-step instructions for checking your IGNOU grade card, understanding your results, and troubleshooting common issues like missing marks.',
    category: 'Grade Card',
    author: 'Rahul Verma',
    authorRole: 'IGNOU Student Advisor',
    publishedAt: '2024-10-22',
    readTime: '5 min read',
    coverImage:
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop&q=80',
    tags: ['grade card', 'results', 'IGNOU portal', 'marks'],
    content: `
## What is the IGNOU Grade Card?

The IGNOU Grade Card is your official academic transcript showing the marks obtained in each course across all semesters. It is essential for:

- **Re-registration** into the next year or semester.
- Applying for migration certificates.
- Verification by employers and higher education institutions.

## How to Check Your Grade Card Online

### Method 1: IGNOU Official Website

1. Go to **[ignou.ac.in](https://ignou.ac.in)** and click **"Student Zone"**.
2. Select **"Grade Card"** under the Results section.
3. Enter your **Enrolment Number** and **Programme Code**.
4. Click **Submit** and your grade card will be displayed.

### Method 2: IGNOU Study Guide Portal

You can also check your grade card quickly right here on **IGNOU Study Guide**. Visit our [Grade Card page](/gradecard), enter your enrolment number, and get an instant result view without navigating through the official portal.

## Understanding Your Grade Card

| Grade | Percentage | Meaning |
|-------|-----------|---------|
| A | 80–100% | Excellent |
| B | 60–79% | Good |
| C | 50–59% | Average |
| D | 40–49% | Pass |
| F | Below 40 | Fail |

**TMA + TEE = Final Grade.** TMA (assignments) contribute 30% and the Term-End Exam (TEE) contributes 70%.

## My Marks Are Missing — What Should I Do?

If your grade card shows incomplete or missing marks:

1. **Check the assignment submission status** at your study centre first.
2. Visit **ignou.ac.in → Student Services → Grade Card Status**.
3. If the issue persists after 60 days of the result declaration, submit a **Grade Card correction request** to your Regional Centre.

## Downloading Your Grade Card

Once the grade card is displayed online, use your browser's print function (Ctrl+P) and choose **Save as PDF** to download it. This serves as an unofficial transcript until the official one is issued.

## Important Dates

IGNOU declares results for:
- **June TEE** — usually in October/November.
- **December TEE** — usually in March/April.

Check the official IGNOU website for exact dates each session.
`,
    relatedLinks: [
      { label: 'IGNOU Grade Card Portal', url: 'https://gradecard.ignou.ac.in/gradecard/', description: 'Official IGNOU grade card check — enter enrolment number and programme' },
      { label: 'IGNOU Results Page', url: 'https://www.ignou.ac.in/ignou/studentzone/results/1', description: 'Official IGNOU student zone for results and academic records' },
      { label: 'Check Your Grade Card', url: '/gradecard', description: 'Quick grade card lookup on IGNOU Study Guide' },
      { label: 'IGNOU Term-End Exam Schedule', url: 'https://www.ignou.ac.in/ignou/studentzone/examform/1', description: 'Fill exam forms and check TEE schedules on the official portal' },
    ],
  },
  {
    slug: 'best-study-strategy-ignou-term-end-exam',
    title: 'The Best Study Strategy for IGNOU Term-End Exams (TEE) in 2024',
    excerpt:
      'A proven 60-day study plan for IGNOU Term-End Exams — how to cover the syllabus, practise past papers, and walk into your exam confident.',
    category: 'Exam Prep',
    author: 'Anita Kapoor',
    authorRole: 'IGNOU Topper & Mentor',
    publishedAt: '2024-09-10',
    readTime: '10 min read',
    coverImage:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80',
    tags: ['exam prep', 'TEE', 'study plan', 'strategy'],
    content: `
## Why IGNOU Exams Are Different

IGNOU is a distance education university, which means you are mostly self-studying. The Term-End Exam (TEE) can feel overwhelming without a classroom structure. But with the right strategy, you can score well — even if you start preparing just 60 days before the exam.

## The 60-Day Study Plan

### Days 1–20: Cover the Syllabus

Go through **each block** of your course material in order. Do not try to memorise — focus on **understanding key concepts**. For each block:

- Read the "Introduction" and "Summary" sections carefully.
- Highlight definitions and important terms.
- Write a one-page summary of each unit.

**Goal:** Finish at least 80% of the syllabus by day 20.

### Days 21–40: Practice with Previous Year Papers

IGNOU follows **predictable question patterns**. Most questions are repeated with minor variations. Collect at least 5 years of previous question papers for your course (available on our [previous papers page](/ignou-previous-year-question-papers)).

For each paper:
- Identify the **most repeated topics**.
- Write model answers for those topics (400–600 words each).
- Time yourself — 3 hours, just like the real exam.

### Days 41–55: Revision and Gap Filling

- Revisit units where you scored poorly in practice.
- Create **flashcards** for definitions and theorems.
- Revise your model answers.

### Days 56–60: Final Sprint

- Read only summaries and headings.
- Revise your model answers one last time.
- Get 8 hours of sleep each night — your brain consolidates memory during sleep.

## Exam Day Tips

1. **Read the question paper for 5 minutes** before writing. Mark which questions you will attempt.
2. Attempt **compulsory questions first** then move to optional ones.
3. Write clear sub-headings in long answers.
4. Leave 10 minutes at the end to review your paper.

## Resources That Will Help You

- **Solved Assignments:** Understanding how questions are answered in assignments gives you a template for exam answers.
- **Study Notes:** Condensed notes save time during revision. Browse our [notes section](/notes).
- **Previous Question Papers:** The single best predictor of what will appear in your exam. Find them on our [previous papers page](/ignou-previous-year-question-papers).

## The Bottom Line

Consistency beats cramming. Even 2 hours of focused study every day will get you through your IGNOU exams comfortably. Stick to the plan, use previous papers, and you will score marks that surprise even yourself.
`,
    relatedLinks: [
      { label: 'IGNOU Exam Form Portal', url: 'https://www.ignou.ac.in/ignou/studentzone/examform/1', description: 'Fill your term-end exam form before the deadline' },
      { label: 'IGNOU Previous Year Papers', url: 'https://www.ignou.ac.in/ignou/studentzone/results/1', description: 'Access previous year question papers from IGNOU student zone' },
      { label: 'Study Notes on IGNOU Study Guide', url: '/notes', description: 'Download notes for all IGNOU programmes to prepare for TEE' },
      { label: 'IGNOU e-Gyankosh Library', url: 'https://egyankosh.ac.in', description: 'Free access to IGNOU learning materials and e-content' },
    ],
  },
  {
    slug: 'ignou-bca-complete-guide-2024',
    title: 'IGNOU BCA Complete Guide 2024 — Courses, Assignments & Career Scope',
    excerpt:
      'Everything you need to know about the IGNOU BCA programme — syllabus breakdown, semester-wise courses, assignment tips, and career opportunities after graduation.',
    category: 'Programme Guide',
    author: 'Vikram Singh',
    authorRole: 'BCA Graduate & Tech Writer',
    publishedAt: '2024-08-05',
    readTime: '12 min read',
    coverImage:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
    tags: ['BCA', 'IGNOU programme', 'computer science', 'career'],
    content: `
## What is the IGNOU BCA Programme?

The **Bachelor of Computer Applications (BCA)** from IGNOU is a 3-year undergraduate programme covering core computer science topics — programming, databases, networking, software engineering, and mathematics. It is ideal for working professionals and students who cannot attend full-time college.

**Programme Code:** BCA / BCA_NEW (revised curriculum)  
**Duration:** Minimum 3 years, Maximum 6 years  
**Medium:** English  
**Eligibility:** 10+2 pass (any stream)

## Semester-Wise Course Breakdown

### Semester 1
- **BCS-011:** Computer Basics & PC Software
- **MTE-01:** Calculus
- **BCS-012:** Basic Mathematics
- **BCSL-013:** Computer Basics & PC Software Lab

### Semester 2
- **BCS-021:** Introduction to Database Management Systems
- **MTE-08:** Differential Equations
- **BCS-022:** Object Oriented Technologies & Java Programming
- **BCSL-021:** Database Management Systems Lab

### Semester 3
- **BCS-031:** Programming in C++
- **BCS-032:** Networking
- **BCS-033:** Advanced Discrete Mathematics
- **BCSL-032:** C++ & Data Structures Lab

### Semester 4
- **BCS-040:** Statistical Techniques
- **BCS-041:** Fundamentals of Computer Networks
- **BCS-042:** Introduction to Algorithm Design
- **BCSL-042:** Network Lab

### Semester 5
- **BCS-051:** Introduction to Software Engineering
- **BCS-052:** Network Programming & Administration
- **MCSL-016:** Internet Concepts Lab
- **BCSL-054:** Network Programming Lab

### Semester 6
- **BCS-062:** E-Commerce
- **BCSP-064:** BCA Project

## Assignment Tips Specific to BCA

BCA has both **theory assignments (TMA)** and **lab records (BCSL)**. For lab courses:

- Submit printed or handwritten lab programs.
- Include sample input/output screenshots.
- Write a brief conclusion for each program.

For theory courses, follow the standard assignment format. Our [BCA assignments marketplace](/assignments/bca) has solved and formatted TMAs for all semesters.

## Career Opportunities After IGNOU BCA

Graduates can pursue:

1. **MCA from IGNOU** (the natural progression).
2. Lateral entry into **B.Tech Computer Science** (at many private universities).
3. Entry-level roles in software development, QA testing, data entry, network administration, or IT support.
4. Government job preparation (SSC, UPSC, state PSCs — BCA is equivalent to B.Sc. for eligibility purposes).

## Is IGNOU BCA Valuable?

Yes — if you pair it with practical skills. IGNOU BCA gives you the theoretical foundation; your projects, certifications (AWS, Java, Python), and portfolio do the rest. Many IGNOU BCA graduates work in reputed IT companies today.

## Getting Started

If you are enrolled in BCA, browse our semester-wise [assignments](/assignments/bca) and [notes](/notes/bca) to stay ahead of your coursework.
`,
    relatedLinks: [
      { label: 'IGNOU BCA Assignments', url: '/assignments/bca', description: 'Semester-wise BCA assignments on IGNOU Study Guide' },
      { label: 'IGNOU BCA Notes', url: '/notes/bca', description: 'Study notes for all BCA semesters' },
      { label: 'IGNOU BCA Programme Page', url: 'https://www.ignou.ac.in/ignou/aboutignou/school/socis/programmes/detail/165/1', description: 'Official BCA programme details from IGNOU' },
      { label: 'IGNOU Student Portal', url: 'https://myignou.ac.in', description: 'Manage your IGNOU BCA enrolment, assignments, and exam forms' },
    ],
  },
  {
    slug: 'ignou-re-registration-guide',
    title: 'IGNOU Re-Registration 2024 — How to Apply, Dates & Common Mistakes',
    excerpt:
      'Complete step-by-step guide to IGNOU re-registration for the next year or semester — including important dates, fee payment, and how to avoid rejection.',
    category: 'Admission & Registration',
    author: 'Meera Nair',
    authorRole: 'IGNOU Admission Consultant',
    publishedAt: '2024-07-20',
    readTime: '7 min read',
    coverImage:
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
    tags: ['re-registration', 'IGNOU admission', 'fee payment', 'portal'],
    content: `
## What is IGNOU Re-Registration?

Re-registration is the process of enrolling for the **next year or semester** of your ongoing IGNOU programme. Unlike a regular college where you are automatically promoted, IGNOU requires you to re-register each year/semester to continue your studies.

**Missing re-registration = missing out on assignments and exams for that session.**

## Re-Registration Dates 2024

| Session | Re-Registration Window |
|---------|----------------------|
| July 2024 (next academic year) | January 1 – April 30, 2024 |
| January 2025 | July 1 – October 31, 2024 |

Always verify the exact dates at **[onlinerr.ignou.ac.in](https://onlinerr.ignou.ac.in)** as IGNOU may extend deadlines.

## Step-by-Step Re-Registration Process

### Step 1: Visit the Online Re-Registration Portal
Go to **onlinerr.ignou.ac.in** and login with your:
- Enrolment Number
- Registered Mobile Number / Email (OTP-based login)

### Step 2: Select Your Courses

The portal will show you the courses available for your next year/semester. Select courses as per your programme's structure. If you are unsure which courses to select, refer to your **programme guide (prospectus)** or contact your study centre.

### Step 3: Pay the Fee

Re-registration fees can be paid via:
- **Credit/Debit Card**
- **Net Banking**
- **UPI (Google Pay, PhonePe, etc.)**

Keep the payment receipt — you will need it if there is a dispute.

### Step 4: Confirm and Download

After payment, download the re-registration confirmation slip. This is your proof of registration for that session.

## What Happens If You Miss the Deadline?

IGNOU usually opens a **late submission window** with a penalty fee. If you miss that too, you will have to wait for the next session — delaying your graduation by 6 months to 1 year.

## Common Re-Registration Mistakes to Avoid

1. **Selecting wrong course codes** — Double-check against your programme guide.
2. **Using an expired payment method** — Keep your cards updated.
3. **Not checking eligibility** — Some programmes require you to clear Year 1 before registering for Year 2.
4. **Ignoring portal errors** — If payment deducts but confirmation does not show, wait 24 hours or contact the IGNOU helpline at 011-29572513.

## After Re-Registration

Once registered:
- Your new assignment question papers will be available in your **Regional Centre** or via IGNOU's student portal.
- You will be eligible to appear in the next **Term-End Exam (TEE)**.

Stay ahead by checking our [latest assignments](/assignments) for your newly registered courses!
`,
    relatedLinks: [
      { label: 'IGNOU Re-Registration Portal', url: 'https://onlinerr.ignou.ac.in', description: 'Official IGNOU online re-registration system for the next year/semester' },
      { label: 'IGNOU Online Admission', url: 'https://onlineadmission.ignou.ac.in', description: 'Fresh admission and re-registration portal for all IGNOU programmes' },
      { label: 'IGNOU Student Support', url: 'https://www.ignou.ac.in/ignou/studentzone/1', description: 'Student zone with fee payment, forms, and academic resources' },
      { label: 'Browse IGNOU Programmes', url: '/assignments', description: 'Explore assignments for all IGNOU programmes on IGNOU Study Guide' },
    ],
  },
]

export function getPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug)
}

export function getRelatedPosts(current: BlogPost, count = 3): BlogPost[] {
  return blogPosts
    .filter((p) => p.slug !== current.slug)
    .filter(
      (p) =>
        p.category === current.category ||
        p.tags.some((t) => current.tags.includes(t))
    )
    .slice(0, count)
}
