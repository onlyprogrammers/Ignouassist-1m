import { NextResponse, NextRequest } from "next/server"
import * as cheerio from "cheerio"
export async function GET() {
  try {
    const url = "http://localhost:3000/api/scrapurl?url=https://www.ignouassignmentguru.com/download-previous-year-question-papers/";

    const response = await fetch(url)
    const html = await response.text();

    const $ = cheerio.load(html);
    const papers: { title: string, link: string }[] = [];
    $("table tbody td").each((index, element) => {
      const title = $(element).find("a").eq(0).text().trim();
      const link = $(element).find("a").eq(0).attr("href");
      if (title && link) {
        papers.push({ title, link });
      }
    });
    return NextResponse.json({ "papers" : papers });
  } catch (error) {
    console.error("Previous Question Paper API error:", error)
    return NextResponse.json(
      { error: "Failed to fetch previous question papers" },
      { status: 500 }
    )
  }
}



interface Paper {
  year: string;
  subject: string;
  link: string;
}

interface ScrapedData {
  title: string;
  papers: Paper[];
  summary: string;
}

// Mock data for different programmes
const mockData: Record<string, ScrapedData> = {
  "xx1": {
    title: "Bachelor of Arts (General) - CBCS",
    summary: "Bachelor of Arts General is a three-year undergraduate degree programme covering humanities and social sciences subjects.",
    papers: [
      { year: "2023", subject: "English (MES-001)", link: "https://example.com/bag-english-2023.pdf" },
      { year: "2023", subject: "Hindi (MES-002)", link: "https://example.com/bag-hindi-2023.pdf" },
      { year: "2023", subject: "History (MES-003)", link: "https://example.com/bag-history-2023.pdf" },
      { year: "2023", subject: "Political Science (MES-004)", link: "https://example.com/bag-ps-2023.pdf" },
      { year: "2022", subject: "English (MES-001)", link: "https://example.com/bag-english-2022.pdf" },
      { year: "2022", subject: "Hindi (MES-002)", link: "https://example.com/bag-hindi-2022.pdf" },
      { year: "2022", subject: "History (MES-003)", link: "https://example.com/bag-history-2022.pdf" },
      { year: "2022", subject: "Political Science (MES-004)", link: "https://example.com/bag-ps-2022.pdf" },
    ]
  },
  
};

export async function POST(request: NextRequest) {
  
  try {
    const body = await request.json();
    const { programmeTitle, programmeLink } = body;

    if (!programmeTitle) {
      return NextResponse.json(
        { success: false, error: "Programme title is required" },
        { status: 400 }
      );
    }

    console.log(`[v0] Fetching data for programme: ${programmeTitle}`);

    // Try to get mock data based on programme title
    const key = Object.keys(mockData).find(k => 
      programmeTitle.toUpperCase().includes(k.toUpperCase()) || 
      k.toUpperCase().includes(programmeTitle.toUpperCase())
    );

    if (key && mockData[key]) {
      console.log(`[v0] Found mock data for ${key}`);
      return NextResponse.json({
        success: true,
        data: mockData[key]
      });
    }

    // Default response with generic data
    const defaultData: ScrapedData = {
      title: programmeTitle,
      summary: `Question papers for ${programmeTitle} programme. These are previous year examination papers that help students prepare for their final assessments.`,
      papers: [
        { year: "2023", subject: `${programmeTitle} - Paper 1`, link: programmeLink },
        { year: "2023", subject: `${programmeTitle} - Paper 2`, link: programmeLink },
        { year: "2022", subject: `${programmeTitle} - Paper 1`, link: programmeLink },
        { year: "2022", subject: `${programmeTitle} - Paper 2`, link: programmeLink },
        { year: "2021", subject: `${programmeTitle} - Paper 1`, link: programmeLink },
      ]
    };

    console.log(`[v0] Returning default data for ${programmeTitle}`);
    return NextResponse.json({
      success: true,
      data: defaultData
    });
  } catch (error) {
    console.error("[v0] Error in scrape API:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process request" },
      { status: 500 }
    );
  }
}
