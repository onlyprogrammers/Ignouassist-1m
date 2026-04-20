import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const searchurl = request.nextUrl.searchParams.get("url");
    
    // ✅ Check if provided
    if (!searchurl) {
      return NextResponse.json(
        { error: "searchurl is required" },
        { status: 400 }
      );
    }

    // ✅ Validate URL
    let url: URL;
    try {
      url = new URL(searchurl);
    } catch {
      return NextResponse.json(
        { error: "Invalid URL format" },
        { status: 400 }
      );
    }

    // ✅ Fetch safely
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Remote fetch failed with status ${response.status}` },
        { status: 502 }
      );
    }

    const html = await response.text();

    return NextResponse.json({ html });

  } catch (error) {
    console.error("Scraper API error:", error);

    return NextResponse.json(
      { error: "Failed to fetch data" },
      { status: 500 }
    );
  }
}