import sql from "@/app/api/utils/sql";

export async function GET() {
  try {
    const presets = await sql`SELECT * FROM presets ORDER BY created_at DESC`;
    return Response.json(presets);
  } catch (error) {
    console.error("GET /api/presets/list error:", error);
    return Response.json({ error: "Failed to fetch presets" }, { status: 500 });
  }
}
