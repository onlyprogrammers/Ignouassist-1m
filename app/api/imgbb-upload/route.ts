import { NextResponse } from 'next/server';
import { uploadToImgbb } from '../../../../lib/imgbb';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { image, name, expiration, key } = body;
    if (!image) return NextResponse.json({ error: 'image is required' }, { status: 400 });

    const result = await uploadToImgbb({ image, name, expiration, key });
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 });
  }
}
