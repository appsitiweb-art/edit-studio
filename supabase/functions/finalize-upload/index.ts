import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const publishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
    const authHeader = req.headers.get("Authorization") ?? "";

    const authClient = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser();

    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const { durationMs, height, sessionId, sizeBytes, thumbPath, width } = (await req.json()) as {
      durationMs: number | null;
      height: number | null;
      sessionId: string;
      sizeBytes: number;
      thumbPath: string | null;
      width: number | null;
    };

    const { data: session, error: sessionError } = await admin
      .from("upload_sessions")
      .select("id, asset_id, project_id, storage_path")
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .single();

    if (sessionError || !session?.asset_id) {
      return new Response(JSON.stringify({ error: "Upload session not found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 404,
      });
    }

    const { data: job, error: jobError } = await admin
      .from("jobs")
      .insert({
        asset_id: session.asset_id,
        input_json: {
          assetId: session.asset_id,
          mode: "generate-proxy",
          originalPath: session.storage_path,
          requestedBy: user.id,
        },
        project_id: session.project_id,
        progress: 0,
        status: "queued",
        type: "proxy",
        user_id: user.id,
      })
      .select("id")
      .single();

    if (jobError || !job) throw jobError ?? new Error("Proxy job non creato");

    const { error: assetError } = await admin
      .from("assets")
      .update({
        duration_ms: durationMs,
        height,
        size_bytes: sizeBytes,
        status: "processing",
        thumb_path: thumbPath,
        width,
      })
      .eq("id", session.asset_id)
      .eq("user_id", user.id);

    if (assetError) throw assetError;

    const { error: sessionUpdateError } = await admin
      .from("upload_sessions")
      .update({
        completed_at: new Date().toISOString(),
        status: "finalized",
      })
      .eq("id", session.id)
      .eq("user_id", user.id);

    if (sessionUpdateError) throw sessionUpdateError;

    return new Response(JSON.stringify({ jobId: job.id, status: "queued" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
