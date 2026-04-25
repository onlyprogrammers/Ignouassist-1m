import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    // Decode the base64 encoded link from the slug
    const encodedLink = params.slug;
    const link = Buffer.from(encodedLink, 'base64').toString('utf-8');

    // Validate that it's a URL
    const url = new URL(link);

    // Redirect to the PDF link
    return NextResponse.redirect(url.toString(), { status: 302 });
  } catch (error) {
    console.error("Invalid slug or link:", error);
    return NextResponse.json({ error: "Invalid download link" }, { status: 400 });
  }
}