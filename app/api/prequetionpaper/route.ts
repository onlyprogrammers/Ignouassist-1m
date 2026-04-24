import { NextResponse, NextRequest } from "next/server";
import * as cheerio from "cheerio";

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

function normalizeText(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function buildPaperFromLink($: cheerio.CheerioAPI, element: any, baseUrl: string): Paper | null {
  const href = $(element).attr("href")?.trim();
  const rawText = normalizeText($(element).text());
  if (!href || href.startsWith("#") || !rawText) return null;

  let link = href;
  try {
    link = new URL(href, baseUrl).toString();
  } catch {
    // keep original href when URL resolution fails
  }

  if (!link || link.startsWith("#")) return null;

  const yearMatch = rawText.match(/(19|20)\d{2}/);
  const year = yearMatch ? yearMatch[0] : "";
  let subject = rawText;

  if (year) {
    subject = rawText.replace(year, "").replace(/[-–—]/g, " ").replace(/\s+/g, " ").trim();
  }

  if (!subject) subject = rawText;

  return {
    year,
    subject,
    link,
  };
}

function groupSemesterPapers($: cheerio.CheerioAPI, baseUrl: string): SemesterGroup[] {
  const groups: SemesterGroup[] = [];
  const headingSelectors = "h2, h3, h4, h5";

  $(headingSelectors).each((_, heading) => {
    const headingText = normalizeText($(heading).text());
    if (!headingText) return;

    const normalized = headingText.toLowerCase();
    if (/previous year question papers|previous year question paper|ignou|download|important|office|click here/.test(normalized)) {
      return;
    }

    const papers: Paper[] = [];
    let next = $(heading).next();

    while (next.length) {
      if (next.is(headingSelectors)) break;

      next.find("a[href]").each((_, anchor) => {
        const paper = buildPaperFromLink($, anchor, baseUrl);
        if (paper) papers.push(paper);
      });

      if (next.is("table")) {
        next.find("tbody tr").each((_, row) => {
          const anchor = $(row).find("a[href]").first();
          const paper = buildPaperFromLink($, anchor, baseUrl);
          if (paper) papers.push(paper);
        });
      }

      next = next.next();
    }

    if (papers.length > 0) {
      groups.push({
        name: headingText,
        papers: papers.filter((paper, index, self) =>
          index === self.findIndex((item) => item.link === paper.link && item.subject === paper.subject)
        ),
      });
    }
  });

  if (groups.length > 0) {
    return groups;
  }

  const fallbackPapers: Paper[] = [];
  $("a[href]").each((_, anchor) => {
    const paper = buildPaperFromLink($, anchor, baseUrl);
    if (paper) fallbackPapers.push(paper);
  });

  if (fallbackPapers.length > 0) {
    return [{ name: "Previous Question Papers", papers: fallbackPapers }];
  }

  return [];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { programmeTitle, programmeLink } = body;

    if (!programmeTitle || !programmeLink) {
      return NextResponse.json(
        { success: false, error: "programmeTitle and programmeLink are required" },
        { status: 400 }
      );
    }

    const targetUrl = programmeLink;
    const fetchUrl = new URL("/api/scrapurl", request.url);
    fetchUrl.searchParams.set("url", targetUrl);

    const response = await fetch(fetchUrl.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: `Remote fetch failed with status ${response.status}` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const html = typeof data.html === "string" ? data.html : "";

    if (!html) {
      return NextResponse.json(
        { success: false, error: "Unable to retrieve page HTML" },
        { status: 502 }
      );
    }

    const $ = cheerio.load(html);
    const title = normalizeText($("h1").first().text()) || normalizeText($("title").text()) || programmeTitle;
    const summary = normalizeText($("meta[name='description']").attr("content") || $("p").first().text()) || `Previous question papers for ${programmeTitle}.`;

    const semesterGroups = groupSemesterPapers($, targetUrl);

    return NextResponse.json({
      success: true,
      data: {
        title,
        summary,
        semesterGroups,
      } as ScrapedData,
    });
  } catch (error) {
    console.error("Previous Question Paper API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch previous question papers" },
      { status: 500 }
    );
  }
}
