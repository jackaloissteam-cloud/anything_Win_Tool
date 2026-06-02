import sql from "@/app/api/utils/sql";

export async function DELETE() {
  try {
    await sql`DELETE FROM generations`;
    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/generations/clear error:", error);
    return Response.json({ error: "Failed to clear history" }, { status: 500 });
  }
}
