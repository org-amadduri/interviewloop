const USE_STUB = !process.env.DEEPGRAM_API_KEY;

if (USE_STUB) {
  console.warn('[deepgram] DEEPGRAM_API_KEY not set — using stub transcript');
}

export async function transcribeAudio(
  // audioBuffer is request-scoped, never written to disk.
  audioBuffer: Buffer,
  mimeType: string,
): Promise<string> {
  if (USE_STUB) {
    return 'This is a stub transcript. Add your DEEPGRAM_API_KEY to enable real transcription.';
  }

  const response = await fetch('https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true', {
    method: 'POST',
    headers: {
      Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`,
      'Content-Type': mimeType,
    },
    // audioBuffer is request-scoped, never written to disk.
    body: audioBuffer,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Deepgram error ${response.status}: ${text}`);
  }

  const data = (await response.json()) as {
    results: { channels: { alternatives: { transcript: string }[] }[] };
  };

  return data.results.channels[0]?.alternatives[0]?.transcript ?? '';
}
