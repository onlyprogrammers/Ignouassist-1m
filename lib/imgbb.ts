export type ImgbbResponse = {
  success: boolean;
  status: number;
  data: any;
};

export async function uploadToImgbb({
  image,
  key,
  name,
  expiration,
}: {
  image: string; // base64 string, binary string, or image URL
  key?: string;
  name?: string;
  expiration?: number;
}): Promise<ImgbbResponse> {
  const apiKey = key ?? process.env.IMGBB_API_KEY;
  if (!apiKey) throw new Error('IMGBB API key is missing. Set IMGBB_API_KEY or pass `key`.');

  const params = new URLSearchParams();
  params.set('key', apiKey);
  if (typeof expiration === 'number') params.set('expiration', String(expiration));

  const url = `https://api.imgbb.com/1/upload?${params.toString()}`;

  const form = new FormData();
  form.append('image', image);
  if (name) form.append('name', name);

  const res = await fetch(url, { method: 'POST', body: form });
  const json = await res.json();
  return json as ImgbbResponse;
}
