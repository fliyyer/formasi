export async function onRequestGet(): Promise<Response> {
  try {
    const upstreamResponse = await fetch(
      "https://api-rekrutmen.bkn.go.id/portal/api/spf",
      {
        headers: {
          Accept: "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        },
      }
    );

    if (!upstreamResponse.ok) {
      return new Response(
        JSON.stringify({
          error: true,
          message: `Upstream BKN returned HTTP ${upstreamResponse.status}`,
        }),
        {
          status: upstreamResponse.status,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    const body = await upstreamResponse.text();

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=300, s-maxage=900",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Edge proxy failed";
    return new Response(JSON.stringify({ error: true, message }), {
      status: 502,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }
}
